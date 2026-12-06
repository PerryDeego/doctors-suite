import appointmentModel from "../models/appointmentModel.js";
import doctorModel from "../models/doctorModel.js";
import userModel from "../models/userModel.js";

const bookAppointment = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      docId, slotDate, slotTime,
      visitType = "new_consultation",
      consultationMode = "in_person",
      reason = "",
      symptoms = "",
      medicalHistory = "",
      medications = "",
      allergies = "",
      insuranceProvider = "",
      insurancePolicyNumber = "",
      consentToTreatment = false,
    } = req.body;

    if (!docId || !slotDate || !slotTime) {
      return res.status(400).json({ success: false, message: "Doctor, date and time are required." });
    }
    if (!["new_consultation", "follow_up", "telehealth"].includes(visitType)) {
      return res.status(400).json({ success: false, message: "Invalid visit type." });
    }
    if (!["in_person", "video"].includes(consultationMode)) {
      return res.status(400).json({ success: false, message: "Invalid consultation mode." });
    }
    if (consultationMode === "video" && visitType !== "telehealth") {
      // allow but normalize
    }

    const [docData, userData] = await Promise.all([
      doctorModel.findById(docId).select("-password"),
      userModel.findById(userId).select("-password"),
    ]);

    if (!docData) return res.status(404).json({ success: false, message: "Doctor not found." });
    if (!userData) return res.status(404).json({ success: false, message: "User not found." });
    if (docData.available === false) {
      return res.status(400).json({ success: false, message: "Doctor is not available right now." });
    }

    // Check slot availability atomically-ish
    const slotsBooked = docData.slots_booked || {};
    if (slotsBooked[slotDate]?.includes(slotTime)) {
      return res.status(409).json({ success: false, message: "This time slot is already booked." });
    }

    // reserve slot
    if (!slotsBooked[slotDate]) slotsBooked[slotDate] = [];
    slotsBooked[slotDate].push(slotTime);

    const appointment = await appointmentModel.create({
      userId,
      docId,
      slotDate,
      slotTime,
      userData: {
        _id: userData._id,
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        image: userData.image,
        address: userData.address,
        dob: userData.dob,
      },
      docData: {
        _id: docData._id,
        name: docData.name,
        image: docData.image,
        speciality: docData.speciality,
        degree: docData.degree,
        fees: docData.fees,
        address: docData.address,
      },
      amount: docData.fees,
      date: Date.now(),
      visitType,
      consultationMode: visitType === "telehealth" ? "video" : consultationMode,
      reason: String(reason || "").trim().slice(0, 500),
      symptoms: String(symptoms || "").trim().slice(0, 1000),
      medicalHistory: String(medicalHistory || "").trim().slice(0, 1000),
      medications: String(medications || "").trim().slice(0, 1000),
      allergies: String(allergies || "").trim().slice(0, 500),
      insuranceProvider: String(insuranceProvider || "").trim().slice(0, 120),
      insurancePolicyNumber: String(insurancePolicyNumber || "").trim().slice(0, 120),
      consentToTreatment: !!consentToTreatment,
      intakeCompleted: !!(String(reason||"").trim() || String(symptoms||"").trim() || String(medicalHistory||"").trim() || String(medications||"").trim() || String(allergies||"").trim()),
      status: "scheduled",
      meetingLink: visitType === "telehealth" ? `https://meet.jit.si/doctors-suite-${Date.now()}-${Math.random().toString(36).slice(2,8)}` : "",
    });

    await doctorModel.findByIdAndUpdate(docId, { slots_booked: slotsBooked });

    return res.status(201).json({ success: true, message: "Appointment booked successfully.", appointment });
  } catch (error) {
    // handle unique index conflict
    if (error?.code === 11000) {
      return res.status(409).json({ success: false, message: "This time slot was just booked. Please pick another." });
    }
    console.error("bookAppointment error:", error);
    return res.status(500).json({ success: false, message: "Unable to book appointment." });
  }
};

const listAppointments = async (req, res) => {
  try {
    const userId = req.user.id;
    const appointments = await appointmentModel.find({ userId }).sort({ date: -1 });
    return res.status(200).json({ success: true, appointments });
  } catch (error) {
    console.error("listAppointments error:", error);
    return res.status(500).json({ success: false, message: "Unable to load appointments." });
  }
};

const cancelAppointment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { appointmentId } = req.body;
    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found." });
    if (String(appointment.userId) !== String(userId)) {
      return res.status(403).json({ success: false, message: "Not authorized." });
    }
    if (appointment.cancelled) {
      return res.status(400).json({ success: false, message: "Appointment is already cancelled." });
    }

    await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true, status: "cancelled", isComplete: false });

    // release slot
    const { docId, slotDate, slotTime } = appointment;
    const doctor = await doctorModel.findById(docId);
    const slotsBooked = doctor?.slots_booked || {};
    if (slotsBooked[slotDate]) {
      slotsBooked[slotDate] = slotsBooked[slotDate].filter((t) => t !== slotTime);
      await doctorModel.findByIdAndUpdate(docId, { slots_booked: slotsBooked });
    }

    return res.status(200).json({ success: true, message: "Appointment cancelled." });
  } catch (error) {
    console.error("cancelAppointment error:", error);
    return res.status(500).json({ success: false, message: "Unable to cancel appointment." });
  }
};

const rescheduleAppointment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { appointmentId, slotDate, slotTime } = req.body;
    if (!appointmentId || !slotDate || !slotTime) {
      return res.status(400).json({ success: false, message: "Appointment, date and time are required." });
    }
    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found." });
    if (String(appointment.userId) !== String(userId)) return res.status(403).json({ success: false, message: "Not authorized." });
    if (appointment.cancelled || appointment.isComplete || ["cancelled","completed","no_show"].includes(appointment.status)) {
      return res.status(400).json({ success: false, message: "This appointment can no longer be rescheduled." });
    }

    const doctor = await doctorModel.findById(appointment.docId);
    if (!doctor) return res.status(404).json({ success: false, message: "Doctor not found." });
    if (doctor.available === false) return res.status(400).json({ success: false, message: "Doctor is not available right now." });

    const slotsBooked = doctor.slots_booked || {};
    // release old
    if (slotsBooked[appointment.slotDate]) {
      slotsBooked[appointment.slotDate] = slotsBooked[appointment.slotDate].filter((t) => t !== appointment.slotTime);
    }
    // check new
    if (slotsBooked[slotDate]?.includes(slotTime)) {
      return res.status(409).json({ success: false, message: "This time slot is already booked." });
    }
    if (!slotsBooked[slotDate]) slotsBooked[slotDate] = [];
    slotsBooked[slotDate].push(slotTime);

    await doctorModel.findByIdAndUpdate(appointment.docId, { slots_booked: slotsBooked });
    const updated = await appointmentModel.findByIdAndUpdate(appointmentId, { slotDate, slotTime, status: "scheduled", cancelled: false, isComplete: false }, { new: true });
    return res.status(200).json({ success: true, message: "Appointment rescheduled.", appointment: updated });
  } catch (error) {
    console.error("rescheduleAppointment error:", error);
    return res.status(500).json({ success: false, message: "Unable to reschedule appointment." });
  }
};

export { bookAppointment, listAppointments, cancelAppointment, rescheduleAppointment };
