import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema({
  type: { type: String, enum: ["patient-doctor", "doctor-doctor", "ai"], required: true },
  participants: [{
    participantId: { type: String, required: true }, // user _id, doctor _id, or "ai"
    role: { type: String, enum: ["patient", "doctor", "admin", "ai"], required: true },
    name: { type: String, default: "" },
    image: { type: String, default: "" },
  }],
  // for quick lookup
  participantIds: [{ type: String }],
  lastMessage: { type: String, default: "" },
  lastMessageAt: { type: Number, default: 0 },
  createdBy: { type: String, default: "" },
}, { timestamps: true });

conversationSchema.index({ participantIds: 1, updatedAt: -1 });

const conversationModel = mongoose.models.conversation || mongoose.model("conversation", conversationSchema);
export default conversationModel;
