import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  image: { type: String, default: "" },
  address: {
    line1: { type: String, default: "" },
    line2: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    zipcode: { type: String, default: "" },
  },
  gender: { type: String, default: "Not Selected" },
  dob: { type: String, default: "" },
  phone: { type: String, default: "" },
  isActive: { type: Boolean, default: true },
  role: { type: String, default: "patient", trim: true },
  resetPasswordTokenHash: { type: String, default: "" },
  resetPasswordExpires: { type: Number, default: 0 },
}, { minimize: false, timestamps: true });

const userModel = mongoose.models.user || mongoose.model("user", userSchema);

export default userModel;
