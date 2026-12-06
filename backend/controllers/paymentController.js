import appointmentModel from "../models/appointmentModel.js";

const makeReceipt = () => {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
  const rand = Math.random().toString(36).slice(2,8).toUpperCase();
  return `RCPT-${ymd}-${rand}`;
};

const makeTxn = () => `TXN-${Date.now()}-${Math.random().toString(36).slice(2,7).toUpperCase()}`;
const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

const allowedMethods = ["cash", "card", "bank_transfer", "insurance", "mobile_money"];

const computeInsuranceSplit = (amount) => {
  const total = Number(amount) || 0;
  const insuranceAmount = round2(total * 0.8);
  const patientAmount = round2(total - insuranceAmount);
  return { coveragePercent: 80, insuranceAmount, patientAmount };
};

export const payAppointment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { appointmentId, paymentMethod } = req.body;
    if (!appointmentId) return res.status(400).json({ success: false, message: "Appointment ID is required." });
    if (!allowedMethods.includes(paymentMethod)) {
      return res.status(400).json({ success: false, message: "Invalid payment method." });
    }

    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found." });
    if (String(appointment.userId) !== String(userId)) return res.status(403).json({ success: false, message: "Not authorized." });
    if (appointment.cancelled) return res.status(400).json({ success: false, message: "Cancelled appointments cannot be paid." });
    if (appointment.payment || appointment.paymentStatus === "paid") {
      return res.status(200).json({ success: true, message: "Appointment is already paid.", appointment });
    }

    // Simulated payment confirmation (no external gateway configured).
    // card/mobile_money: paid in full now.
    // cash/bank_transfer: pending confirmation.
    // insurance: 80/20 split. Patient copay (20%) recorded as paid now; insurance (80%) pending confirmation.
    const isInsurance = paymentMethod === "insurance";
    const immediate = paymentMethod === "card" || paymentMethod === "mobile_money";
    const split = isInsurance ? computeInsuranceSplit(appointment.amount) : { coveragePercent: 0, insuranceAmount: 0, patientAmount: Number(appointment.amount) || 0 };

    const update = {
      paymentMethod,
      paymentStatus: immediate ? "paid" : "pending",
      payment: immediate,
      paidAt: (immediate || isInsurance) ? Date.now() : null,
      transactionId: (immediate || isInsurance) ? makeTxn() : "",
      receiptNumber: (immediate || isInsurance) ? makeReceipt() : "",
      currency: appointment.currency || "USD",
      coveragePercent: split.coveragePercent,
      insuranceAmount: split.insuranceAmount,
      patientAmount: split.patientAmount,
      copayPaid: isInsurance ? true : immediate,
    };

    const updated = await appointmentModel.findByIdAndUpdate(appointmentId, update, { new: true });
    const message = immediate
      ? "Payment recorded successfully."
      : isInsurance
        ? `Insurance split applied (80/20). Patient copay of ${updated.currency} ${split.patientAmount} recorded; insurance portion ${updated.currency} ${split.insuranceAmount} is pending confirmation.`
        : "Payment method saved. Awaiting confirmation.";
    return res.status(200).json({ success: true, message, appointment: updated });
  } catch (error) {
    console.error("payAppointment error:", error);
    return res.status(500).json({ success: false, message: "Unable to process payment." });
  }
};

export const getReceipt = async (req, res) => {
  try {
    const userId = req.user.id;
    const { appointmentId } = req.params;
    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found." });
    if (String(appointment.userId) !== String(userId)) return res.status(403).json({ success: false, message: "Not authorized." });

    const isInsurance = appointment.paymentMethod === "insurance" || (appointment.coveragePercent || 0) > 0;
    const split = isInsurance ? computeInsuranceSplit(appointment.amount) : null;
    const receipt = {
      receiptNumber: appointment.receiptNumber || `PENDING-${String(appointment._id).slice(-6).toUpperCase()}`,
      transactionId: appointment.transactionId || "",
      issuedAt: appointment.paidAt || appointment.updatedAt || appointment.date,
      paymentMethod: appointment.paymentMethod || "Not selected",
      paymentStatus: appointment.paymentStatus || (appointment.payment ? "paid" : "unpaid"),
      currency: appointment.currency || "USD",
      amount: appointment.amount,
      coveragePercent: appointment.coveragePercent || (split?.coveragePercent ?? 0),
      insuranceAmount: appointment.insuranceAmount || (split?.insuranceAmount ?? 0),
      patientAmount: appointment.patientAmount || (split?.patientAmount ?? (appointment.amount || 0)),
      copayPaid: !!appointment.copayPaid,
      appointment: {
        id: appointment._id,
        date: appointment.slotDate,
        time: appointment.slotTime,
        status: appointment.cancelled ? "Cancelled" : appointment.isComplete ? "Completed" : "Scheduled",
      },
      patient: {
        name: appointment.userData?.name,
        email: appointment.userData?.email,
        phone: appointment.userData?.phone || "",
      },
      doctor: {
        name: appointment.docData?.name,
        speciality: appointment.docData?.speciality,
        degree: appointment.docData?.degree,
      },
      clinic: { name: "Doctors Suite", email: "support@doctorsuites.com", phone: "+1 823-4565-13456" },
    };

    return res.status(200).json({ success: true, receipt });
  } catch (error) {
    console.error("getReceipt error:", error);
    return res.status(500).json({ success: false, message: "Unable to load receipt." });
  }
};

export const adminUpdatePayment = async (req, res) => {
  try {
    const { appointmentId, paymentMethod, paymentStatus, transactionId } = req.body;
    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found." });

    const update = {};
    if (paymentMethod) {
      if (!allowedMethods.includes(paymentMethod)) return res.status(400).json({ success: false, message: "Invalid payment method." });
      update.paymentMethod = paymentMethod;
      if (paymentMethod === "insurance") {
        const split = computeInsuranceSplit(appointment.amount);
        update.coveragePercent = split.coveragePercent;
        update.insuranceAmount = split.insuranceAmount;
        update.patientAmount = split.patientAmount;
      } else {
        update.coveragePercent = 0;
        update.insuranceAmount = 0;
        update.patientAmount = Number(appointment.amount) || 0;
        update.copayPaid = false;
      }
    }
    if (paymentStatus) {
      const allowed = ["unpaid", "pending", "paid", "refunded", "failed"];
      if (!allowed.includes(paymentStatus)) return res.status(400).json({ success: false, message: "Invalid payment status." });
      update.paymentStatus = paymentStatus;
      update.payment = paymentStatus === "paid";
      if (paymentStatus === "paid") {
        update.paidAt = appointment.paidAt || Date.now();
        update.receiptNumber = appointment.receiptNumber || makeReceipt();
        update.transactionId = transactionId || appointment.transactionId || makeTxn();
        if ((update.paymentMethod || appointment.paymentMethod) === "insurance") update.copayPaid = true;
      }
      if (paymentStatus === "refunded") {
        update.payment = false;
      }
    }
    if (transactionId !== undefined) update.transactionId = String(transactionId).trim();

    const updated = await appointmentModel.findByIdAndUpdate(appointmentId, update, { new: true });
    return res.status(200).json({ success: true, message: "Payment updated.", appointment: updated });
  } catch (error) {
    console.error("adminUpdatePayment error:", error);
    return res.status(500).json({ success: false, message: "Unable to update payment." });
  }
};

export const doctorUpdatePayment = async (req, res) => {
  try {
    const { appointmentId, paymentMethod, paymentStatus } = req.body;
    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found." });
    if (String(appointment.docId) !== String(req.doctor.id)) return res.status(403).json({ success: false, message: "Not authorized." });

    const update = {};
    if (paymentMethod) {
      if (!allowedMethods.includes(paymentMethod)) return res.status(400).json({ success: false, message: "Invalid payment method." });
      update.paymentMethod = paymentMethod;
      if (paymentMethod === "insurance") {
        const split = computeInsuranceSplit(appointment.amount);
        update.coveragePercent = split.coveragePercent;
        update.insuranceAmount = split.insuranceAmount;
        update.patientAmount = split.patientAmount;
      } else {
        update.coveragePercent = 0;
        update.insuranceAmount = 0;
        update.patientAmount = Number(appointment.amount) || 0;
        update.copayPaid = false;
      }
    }
    if (paymentStatus) {
      const allowed = ["unpaid", "pending", "paid", "refunded", "failed"];
      if (!allowed.includes(paymentStatus)) return res.status(400).json({ success: false, message: "Invalid payment status." });
      update.paymentStatus = paymentStatus;
      update.payment = paymentStatus === "paid";
      if (paymentStatus === "paid") {
        update.paidAt = appointment.paidAt || Date.now();
        update.receiptNumber = appointment.receiptNumber || makeReceipt();
        update.transactionId = appointment.transactionId || makeTxn();
        if ((update.paymentMethod || appointment.paymentMethod) === "insurance") update.copayPaid = true;
      }
    }
    const updated = await appointmentModel.findByIdAndUpdate(appointmentId, update, { new: true });
    return res.status(200).json({ success: true, message: "Payment updated.", appointment: updated });
  } catch (error) {
    console.error("doctorUpdatePayment error:", error);
    return res.status(500).json({ success: false, message: "Unable to update payment." });
  }
};
