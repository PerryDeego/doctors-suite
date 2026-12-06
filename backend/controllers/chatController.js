import conversationModel from "../models/conversationModel.js";
import messageModel from "../models/messageModel.js";
import doctorModel from "../models/doctorModel.js";
import userModel from "../models/userModel.js";

const getActor = async (role, id) => {
  if (role === "ai") return { id: "ai-assistant", role: "ai", name: "AI Assistant", image: "" };
  if (role === "doctor") {
    const d = await doctorModel.findById(id).select("name image speciality");
    if (!d) return null;
    return { id: String(d._id), role: "doctor", name: d.name, image: d.image || "", speciality: d.speciality };
  }
  if (role === "patient") {
    const u = await userModel.findById(id).select("name image email");
    if (!u) return null;
    return { id: String(u._id), role: "patient", name: u.name, image: u.image || "" };
  }
  return null;
};

const ensureParticipant = (conv, actorId) => conv.participantIds.map(String).includes(String(actorId));

const makeAiReply = (text, context = {}) => {
  const t = (text || "").toLowerCase();
  if (t.includes("receipt") || t.includes("payment")) {
    return "For payments: open My Appointments, choose a payment method (card, mobile money, bank transfer, cash, or insurance), then view/print your receipt. If a payment is marked pending, the clinic/admin can confirm it.";
  }
  if (t.includes("book") || t.includes("appointment")) {
    return "To book an appointment: go to Doctors, pick a specialist, choose an available date/time slot, and confirm. You can review or cancel it later from My Appointments.";
  }
  if (t.includes("cancel")) {
    return "You can cancel an upcoming appointment from My Appointments. Cancelled slots become available again for other patients.";
  }
  if (t.includes("profile")) {
    return "You can update your profile (name, phone, address, DOB, photo) from the My Profile page after logging in.";
  }
  if (t.includes("hello") || t.includes("hi")) {
    return `Hi${context.name ? ` ${context.name.split(" ")[0]}` : ""}! I can help with booking, payments/receipts, profile updates, and how to use Doctors Suite. What do you need help with?`;
  }
  return "I can help with booking appointments, choosing doctors, payment/receipt questions, and using your account. Please share a bit more detail and I’ll guide you.";
};

// Create or get a conversation
export const createConversation = async (req, res) => {
  try {
    const { type, participantId } = req.body; // for patient-doctor: doctorId; for doctor-doctor: doctorId; for ai: none
    const actor = await getActor(req.actorRole, req.actorId);
    if (!actor) return res.status(404).json({ success: false, message: "User not found." });

    if (type === "ai") {
      let conv = await conversationModel.findOne({ type: "ai", participantIds: actor.id });
      if (!conv) {
        conv = await conversationModel.create({
          type: "ai",
          participants: [
            { participantId: actor.id, role: actor.role, name: actor.name, image: actor.image || "" },
            { participantId: "ai-assistant", role: "ai", name: "AI Assistant", image: "" },
          ],
          participantIds: [actor.id, "ai-assistant"],
          lastMessage: "AI assistant ready.",
          lastMessageAt: Date.now(),
          createdBy: actor.id,
        });
        await messageModel.create({
          conversationId: conv._id,
          senderId: "ai-assistant",
          senderRole: "ai",
          senderName: "AI Assistant",
          text: "Hello! I'm the Doctors Suite assistant. I can help with booking, payments/receipts, and general app questions.",
          readBy: ["ai-assistant"],
        });
      }
      return res.status(200).json({ success: true, conversation: conv });
    }

    if (type === "patient-doctor") {
      let patient, doctor;
      if (req.actorRole === "patient") {
        patient = actor;
        doctor = await getActor("doctor", participantId);
        if (!doctor) return res.status(404).json({ success: false, message: "Doctor not found." });
      } else if (req.actorRole === "doctor") {
        doctor = actor;
        patient = await getActor("patient", participantId);
        if (!patient) return res.status(404).json({ success: false, message: "Patient not found." });
      } else {
        return res.status(403).json({ success: false, message: "Not authorized." });
      }
      let conv = await conversationModel.findOne({ type: "patient-doctor", participantIds: { $all: [patient.id, doctor.id] } });
      if (!conv) {
        conv = await conversationModel.create({
          type,
          participants: [
            { participantId: patient.id, role: "patient", name: patient.name, image: patient.image || "" },
            { participantId: doctor.id, role: "doctor", name: doctor.name, image: doctor.image || "" },
          ],
          participantIds: [patient.id, doctor.id],
          lastMessage: "",
          lastMessageAt: Date.now(),
          createdBy: actor.id,
        });
      }
      return res.status(200).json({ success: true, conversation: conv });
    }

    if (type === "doctor-doctor") {
      if (req.actorRole !== "doctor") return res.status(403).json({ success: false, message: "Only doctors can start a doctor-doctor chat." });
      if (String(participantId) === String(actor.id)) return res.status(400).json({ success: false, message: "You cannot chat with yourself." });
      const other = await getActor("doctor", participantId);
      if (!other) return res.status(404).json({ success: false, message: "Doctor not found." });
      let conv = await conversationModel.findOne({ type: "doctor-doctor", participantIds: { $all: [actor.id, other.id] } });
      if (!conv) {
        conv = await conversationModel.create({
          type,
          participants: [
            { participantId: actor.id, role: "doctor", name: actor.name, image: actor.image || "" },
            { participantId: other.id, role: "doctor", name: other.name, image: other.image || "" },
          ],
          participantIds: [actor.id, other.id],
          lastMessage: "",
          lastMessageAt: Date.now(),
          createdBy: actor.id,
        });
      }
      return res.status(200).json({ success: true, conversation: conv });
    }

    return res.status(400).json({ success: false, message: "Invalid conversation type." });
  } catch (error) {
    console.error("createConversation error:", error);
    return res.status(500).json({ success: false, message: "Unable to create conversation." });
  }
};

export const getConversations = async (req, res) => {
  try {
    const convs = await conversationModel.find({ participantIds: req.actorId }).sort({ updatedAt: -1 }).limit(100);
    return res.status(200).json({ success: true, conversations: convs });
  } catch (error) {
    console.error("getConversations error:", error);
    return res.status(500).json({ success: false, message: "Unable to load conversations." });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const conv = await conversationModel.findById(conversationId);
    if (!conv) return res.status(404).json({ success: false, message: "Conversation not found." });
    if (!ensureParticipant(conv, req.actorId)) return res.status(403).json({ success: false, message: "Not authorized." });

    const messages = await messageModel.find({ conversationId }).sort({ createdAt: 1 }).limit(500);
    return res.status(200).json({ success: true, messages, conversation: conv });
  } catch (error) {
    console.error("getMessages error:", error);
    return res.status(500).json({ success: false, message: "Unable to load messages." });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const text = String(req.body.text || "").trim();
    if (!text) return res.status(400).json({ success: false, message: "Message cannot be empty." });
    if (text.length > 2000) return res.status(400).json({ success: false, message: "Message is too long." });

    const conv = await conversationModel.findById(conversationId);
    if (!conv) return res.status(404).json({ success: false, message: "Conversation not found." });
    if (!ensureParticipant(conv, req.actorId)) return res.status(403).json({ success: false, message: "Not authorized." });

    const actor = await getActor(req.actorRole, req.actorId);
    const msg = await messageModel.create({
      conversationId,
      senderId: req.actorId,
      senderRole: req.actorRole,
      senderName: actor?.name || "",
      text,
      readBy: [req.actorId],
    });

    conv.lastMessage = text.slice(0, 120);
    conv.lastMessageAt = Date.now();
    await conv.save();

    let aiReply = null;
    if (conv.type === "ai") {
      const replyText = makeAiReply(text, { name: actor?.name });
      aiReply = await messageModel.create({
        conversationId,
        senderId: "ai-assistant",
        senderRole: "ai",
        senderName: "AI Assistant",
        text: replyText,
        readBy: ["ai-assistant"],
      });
      conv.lastMessage = replyText.slice(0, 120);
      conv.lastMessageAt = Date.now();
      await conv.save();
    }

    return res.status(201).json({ success: true, message: msg, aiReply, conversation: conv });
  } catch (error) {
    console.error("sendMessage error:", error);
    return res.status(500).json({ success: false, message: "Unable to send message." });
  }
};

// Helper middleware wrappers to set actor from existing auth middlewares
export const attachUserActor = (req, res, next) => { req.actorRole = "patient"; req.actorId = String(req.user.id); next(); };
export const attachDoctorActor = (req, res, next) => { req.actorRole = "doctor"; req.actorId = String(req.doctor.id); next(); };
