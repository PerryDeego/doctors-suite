import doctorModel from "../models/doctorModel.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import appointmentModel from "../models/appointmentModel.js";
import { v2 as cloudinary } from "cloudinary";

const changeAvailability = async (req, res) => {
  try {
    const { doctorId } = req.body;
    if (!doctorId) {
      return res.status(400).json({ success: false, message: "Doctor ID is required." });
    }

    const doctorData = await doctorModel.findById(doctorId);
    if (!doctorData) {
      return res.status(404).json({ success: false, message: "Doctor not found." });
    }

    await doctorModel.findByIdAndUpdate(doctorId, { available: !doctorData.available });
    return res.status(200).json({ success: true, message: "Availability updated." });
  } catch (error) {
    console.error("changeAvailability error:", error);
    return res.status(500).json({ success: false, message: "Unable to update availability." });
  }
};

const doctorsList = async (req, res) => {
  try {
    const doctors = await doctorModel.find({}).select("-password -email").sort({ createdAt: -1 });
    return res.status(200).json({ success: true, doctors });
  } catch (error) {
    console.error("doctorsList error:", error);
    return res.status(500).json({ success: false, message: "Unable to load doctors." });
  }
};



const doctorLogin = async (req, res) => {
  try {
    const email = req.body.email?.toLowerCase().trim();
    const password = req.body.password || "";
    if (!email || !password) return res.status(400).json({ success: false, message: "Email and password are required." });

    const doctor = await doctorModel.findOne({ email });
    if (!doctor) return res.status(401).json({ success: false, message: "Invalid credentials." });

    const isMatch = await bcrypt.compare(password, doctor.password);
    if (!isMatch) return res.status(401).json({ success: false, message: "Invalid credentials." });

    const token = jwt.sign({ id: doctor._id, role: "doctor" }, process.env.JWT_SECRET_KEY, { expiresIn: "7d" });
    const doc = doctor.toObject(); delete doc.password;
    return res.status(200).json({ success: true, message: "Login successful.", token, doctor: doc });
  } catch (error) {
    console.error("doctorLogin error:", error);
    return res.status(500).json({ success: false, message: "Unable to login." });
  }
};

const doctorProfile = async (req, res) => {
  try {
    const doctor = await doctorModel.findById(req.doctor.id).select("-password");
    if (!doctor) return res.status(404).json({ success: false, message: "Doctor not found." });
    return res.status(200).json({ success: true, doctor });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load profile." });
  }
};

const doctorAppointments = async (req, res) => {
  try {
    const appointments = await appointmentModel.find({ docId: req.doctor.id }).sort({ date: -1 });
    return res.status(200).json({ success: true, appointments });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load appointments." });
  }
};

const doctorCancelAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found." });
    if (String(appointment.docId) !== String(req.doctor.id)) return res.status(403).json({ success: false, message: "Not authorized." });
    await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true, status: "cancelled", isComplete: false });
    // release slot
    const { docId, slotDate, slotTime } = appointment;
    const doctor = await doctorModel.findById(docId);
    if (doctor?.slots_booked?.[slotDate]) {
      doctor.slots_booked[slotDate] = doctor.slots_booked[slotDate].filter((t) => t !== slotTime);
      await doctorModel.findByIdAndUpdate(docId, { slots_booked: doctor.slots_booked });
    }
    return res.status(200).json({ success: true, message: "Appointment cancelled." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to cancel appointment." });
  }
};

const doctorCompleteAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found." });
    if (String(appointment.docId) !== String(req.doctor.id)) return res.status(403).json({ success: false, message: "Not authorized." });
    if (appointment.cancelled) return res.status(400).json({ success: false, message: "Cancelled appointments cannot be completed." });
    await appointmentModel.findByIdAndUpdate(appointmentId, { isComplete: true, status: "completed", cancelled: false });
    return res.status(200).json({ success: true, message: "Appointment marked as completed." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to update appointment." });
  }
};

const doctorUpdateAppointment = async (req, res) => {
  try {
    const { appointmentId, status, visitNotes, prescription, followUpDate, insuranceVerified, meetingLink } = req.body;
    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found." });
    if (String(appointment.docId) !== String(req.doctor.id)) return res.status(403).json({ success: false, message: "Not authorized." });

    const update = {};
    const allowedStatuses = ["scheduled", "checked_in", "in_progress", "completed", "cancelled", "no_show"];
    if (status !== undefined) {
      if (!allowedStatuses.includes(status)) return res.status(400).json({ success: false, message: "Invalid status." });
      update.status = status;
      update.cancelled = status === "cancelled";
      update.isComplete = status === "completed";
      if (status === "cancelled") {
        // release slot
        const doctor = await doctorModel.findById(appointment.docId);
        if (doctor?.slots_booked?.[appointment.slotDate]) {
          doctor.slots_booked[appointment.slotDate] = doctor.slots_booked[appointment.slotDate].filter((t) => t !== appointment.slotTime);
          await doctorModel.findByIdAndUpdate(appointment.docId, { slots_booked: doctor.slots_booked });
        }
      }
    }
    if (visitNotes !== undefined) update.visitNotes = String(visitNotes).trim().slice(0, 4000);
    if (prescription !== undefined) update.prescription = String(prescription).trim().slice(0, 4000);
    if (followUpDate !== undefined) update.followUpDate = String(followUpDate).trim().slice(0, 40);
    if (insuranceVerified !== undefined) update.insuranceVerified = !!insuranceVerified;
    if (meetingLink !== undefined) update.meetingLink = String(meetingLink).trim().slice(0, 500);

    const updated = await appointmentModel.findByIdAndUpdate(appointmentId, update, { new: true });
    return res.status(200).json({ success: true, message: "Appointment updated.", appointment: updated });
  } catch (error) {
    console.error("doctorUpdateAppointment error:", error);
    return res.status(500).json({ success: false, message: "Unable to update appointment." });
  }
};

const doctorDashboard = async (req, res) => {
  try {
    const docId = req.doctor.id;
    const appointments = await appointmentModel.find({ docId });
    let earnings = 0;
    const patientIds = new Set();
    appointments.forEach((a) => {
      if ((a.payment || a.paymentStatus === 'paid') && !a.cancelled) earnings += a.amount || 0;
      if (a.userId) patientIds.add(String(a.userId));
    });
    const latestAppointments = await appointmentModel.find({ docId }).sort({ date: -1 }).limit(5);
    return res.status(200).json({
      success: true,
      dashData: {
        earnings,
        appointments: appointments.length,
        patients: patientIds.size,
        latestAppointments,
        completed: appointments.filter(a=>a.isComplete).length,
        cancelled: appointments.filter(a=>a.cancelled).length,
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load dashboard." });
  }
};

const updateDoctorProfile = async (req, res) => {
  try {
    const { fees, available, about, address } = req.body;
    const update = {};
    if (fees !== undefined && fees !== "") update.fees = Number(fees);
    if (available !== undefined) update.available = available === true || available === 'true';
    if (about !== undefined) update.about = String(about).trim();
    if (address !== undefined) {
      let addr = address;
      if (typeof addr === 'string') { try { addr = JSON.parse(addr); } catch { addr = undefined; } }
      if (addr) update.address = { line1: addr.line1||'', line2: addr.line2||'', city: addr.city||'', state: addr.state||'', zipcode: addr.zipcode||'' };
    }

    if (req.file) {
      const imageUpload = await cloudinary.uploader.upload(req.file.path, {
        resource_type: "image",
        folder: "doctors-suite/doctors",
      });
      update.image = imageUpload.secure_url;
    }

    const doctor = await doctorModel.findByIdAndUpdate(req.doctor.id, update, { new: true }).select('-password');
    return res.status(200).json({ success: true, message: 'Profile updated.', doctor });
  } catch (error) {
    console.error("updateDoctorProfile error:", error);
    return res.status(500).json({ success: false, message: 'Unable to update profile.' });
  }
};

export { changeAvailability, doctorsList, doctorLogin, doctorProfile, doctorAppointments, doctorCancelAppointment, doctorCompleteAppointment, doctorUpdateAppointment, doctorDashboard, updateDoctorProfile };
