import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
  conversationId: { type: mongoose.Schema.Types.ObjectId, ref: "conversation", required: true },
  senderId: { type: String, required: true },
  senderRole: { type: String, enum: ["patient", "doctor", "ai", "system"], required: true },
  senderName: { type: String, default: "" },
  text: { type: String, required: true, trim: true, maxlength: 2000 },
  readBy: [{ type: String }],
}, { timestamps: true });

messageSchema.index({ conversationId: 1, createdAt: 1 });

const messageModel = mongoose.models.message || mongoose.model("message", messageSchema);
export default messageModel;
