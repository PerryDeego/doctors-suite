import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
  docId: { type: mongoose.Schema.Types.ObjectId, ref: "doctor", required: true },
  slotDate: { type: String, required: true },
  slotTime: { type: String, required: true },
  userData: { type: Object, required: true },
  docData: { type: Object, required: true },
  amount: { type: Number, required: true },
  date: { type: Number, required: true },
  cancelled: { type: Boolean, default: false },
  payment: { type: Boolean, default: false },
  isComplete: { type: Boolean, default: false },
  // Payment / receipt
  paymentMethod: { type: String, enum: ["cash", "card", "bank_transfer", "insurance", "mobile_money", ""], default: "" },
  paymentStatus: { type: String, enum: ["unpaid", "pending", "paid", "refunded", "failed"], default: "unpaid" },
  currency: { type: String, default: "USD" },
  transactionId: { type: String, default: "" },
  receiptNumber: { type: String, default: "" },
  paidAt: { type: Number, default: null },
  // Insurance split (default 80/20 when insurance is used)
  coveragePercent: { type: Number, default: 0 },
  insuranceAmount: { type: Number, default: 0 },
  patientAmount: { type: Number, default: 0 },
  copayPaid: { type: Boolean, default: false },

  // Visit / intake
  visitType: { type: String, enum: ["new_consultation", "follow_up", "telehealth", ""], default: "new_consultation" },
  consultationMode: { type: String, enum: ["in_person", "video"], default: "in_person" },
  reason: { type: String, default: "", trim: true },
  symptoms: { type: String, default: "", trim: true },
  medicalHistory: { type: String, default: "", trim: true },
  medications: { type: String, default: "", trim: true },
  allergies: { type: String, default: "", trim: true },
  insuranceProvider: { type: String, default: "", trim: true },
  insurancePolicyNumber: { type: String, default: "", trim: true },
  insuranceVerified: { type: Boolean, default: false },
  consentToTreatment: { type: Boolean, default: false },
  intakeCompleted: { type: Boolean, default: false },

  // Clinical workflow
  status: { type: String, enum: ["scheduled", "checked_in", "in_progress", "completed", "cancelled", "no_show"], default: "scheduled" },
  visitNotes: { type: String, default: "", trim: true },
  prescription: { type: String, default: "", trim: true },
  followUpDate: { type: String, default: "" },
  meetingLink: { type: String, default: "", trim: true },
}, { timestamps: true });

appointmentSchema.index({ docId: 1, slotDate: 1, slotTime: 1 }, { unique: true, partialFilterExpression: { cancelled: false } });

const appointmentModel = mongoose.models.appointment || mongoose.model("appointment", appointmentSchema);

export default appointmentModel;
