import mongoose from "mongoose";

const roleSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  key: { type: String, required: true, trim: true, lowercase: true, unique: true },
  description: { type: String, default: "", trim: true },
  permissions: { type: [String], default: [] },
  isSystem: { type: Boolean, default: false },
}, { timestamps: true });

const roleModel = mongoose.models.role || mongoose.model("role", roleSchema);
export default roleModel;
