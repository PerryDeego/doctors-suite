import bcrypt from "bcrypt";
import crypto from "crypto";
import { v2 as cloudinary } from "cloudinary";
import validator from "validator";
import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";

const createToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET_KEY, { expiresIn: "7d" });

const sanitizeUser = (user) => {
  const obj = user.toObject ? user.toObject() : user;
  delete obj.password;
  return obj;
};

const forgotPassword = async (req, res) => {
  try {
    const email = req.body.email?.toLowerCase().trim();
    if (!email || !validator.isEmail(email)) {
      return res.status(400).json({ success: false, message: "A valid email is required." });
    }
    const user = await userModel.findOne({ email });
    // Always return generic success to avoid account enumeration.
    if (!user) return res.status(200).json({ success: true, message: "If an account exists, password reset instructions are available." });

    const rawToken = crypto.randomBytes(24).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    user.resetPasswordTokenHash = tokenHash;
    user.resetPasswordExpires = Date.now() + 1000 * 60 * 30; // 30 min
    await user.save();

    const payload = { success: true, message: "If an account exists, password reset instructions are available." };
    // No email provider configured in this project; expose token for dev/local use.
    if (process.env.NODE_ENV !== "production") {
      payload.devResetToken = rawToken;
      payload.note = "Email delivery is not configured. Use this reset token in the reset form (dev/local only).";
    }
    return res.status(200).json(payload);
  } catch (error) {
    console.error("forgotPassword error:", error);
    return res.status(500).json({ success: false, message: "Unable to process password reset request." });
  }
};

const resetPassword = async (req, res) => {
  try {
    const token = String(req.body.token || "").trim();
    const password = req.body.password || "";
    if (!token) return res.status(400).json({ success: false, message: "Reset token is required." });
    if (password.length < 8) return res.status(400).json({ success: false, message: "Password must be at least 8 characters long." });

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const user = await userModel.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: Date.now() },
    });
    if (!user) return res.status(400).json({ success: false, message: "Invalid or expired reset token." });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    user.resetPasswordTokenHash = "";
    user.resetPasswordExpires = 0;
    await user.save();

    return res.status(200).json({ success: true, message: "Password reset successful. Please log in." });
  } catch (error) {
    console.error("resetPassword error:", error);
    return res.status(500).json({ success: false, message: "Unable to reset password." });
  }
};

const registerUser = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.toLowerCase().trim();
    const password = req.body.password || "";

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required." });
    }
    if (!validator.isEmail(email)) {
      return res.status(400).json({ success: false, message: "Invalid email format." });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: "Password must be at least 8 characters long." });
    }

    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "An account with this email already exists." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await userModel.create({ name, email, password: hashedPassword });
    const token = createToken(newUser._id);

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      token,
      user: sanitizeUser(newUser),
    });
  } catch (error) {
    console.error("registerUser error:", error);
    return res.status(500).json({ success: false, message: "Unable to register right now." });
  }
};

const loginUser = async (req, res) => {
  try {
    const email = req.body.email?.toLowerCase().trim();
    const password = req.body.password || "";

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required." });
    }
    if (!validator.isEmail(email)) {
      return res.status(400).json({ success: false, message: "Invalid email format." });
    }

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }
    if (user.isActive === false) {
      return res.status(403).json({ success: false, message: "Your account has been deactivated. Please contact support." });
    }

    const token = createToken(user._id);
    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("loginUser error:", error);
    return res.status(500).json({ success: false, message: "Unable to login right now." });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await userModel.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    return res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("getProfile error:", error);
    return res.status(500).json({ success: false, message: "Unable to load profile." });
  }
};

const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone, dob, gender } = req.body;
    let address = req.body.address;

    // address may arrive as JSON string (multipart) or object
    if (typeof address === "string") {
      try { address = JSON.parse(address); } catch { address = undefined; }
    }

    const updateData = {};
    if (name !== undefined) {
      if (!name.trim()) return res.status(400).json({ success: false, message: "Name cannot be empty." });
      updateData.name = name.trim();
    }
    if (phone !== undefined) {
      const normalized = String(phone).trim();
      if (normalized && !/^\+?[0-9\s().-]{7,20}$/.test(normalized)) {
        return res.status(400).json({ success: false, message: "Invalid phone number format." });
      }
      updateData.phone = normalized;
    }
    if (address !== undefined) {
      updateData.address = {
        line1: address?.line1?.trim?.() || "",
        line2: address?.line2?.trim?.() || "",
        city: address?.city?.trim?.() || "",
        state: address?.state?.trim?.() || "",
        zipcode: address?.zipcode?.trim?.() || "",
      };
    }
    if (dob !== undefined) {
      if (dob) {
        const dobDate = new Date(dob);
        if (Number.isNaN(dobDate.getTime())) {
          return res.status(400).json({ success: false, message: "Invalid date of birth." });
        }
        const today = new Date();
        let age = today.getFullYear() - dobDate.getFullYear();
        const m = today.getMonth() - dobDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < dobDate.getDate())) age--;
        if (age < 0 || age > 120) {
          return res.status(400).json({ success: false, message: "Please provide a valid date of birth." });
        }
        updateData.dob = dob;
      } else {
        updateData.dob = "";
      }
    }
    if (gender !== undefined) {
      const allowed = ["Male", "Female", "Other", "Not Selected", ""];
      if (!allowed.includes(gender)) {
        return res.status(400).json({ success: false, message: "Invalid gender value." });
      }
      updateData.gender = gender || "Not Selected";
    }

    if (req.file) {
      if (!process.env.CLOUDINARY_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_SECRET_KEY) {
        return res.status(500).json({ success: false, message: "Image upload is not configured." });
      }
      const upload = await cloudinary.uploader.upload(req.file.path, { resource_type: "image", folder: "doctors-suite/users" });
      updateData.image = upload.secure_url;
    }

    const updatedUser = await userModel.findByIdAndUpdate(userId, updateData, { new: true, runValidators: true }).select("-password");
    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    return res.status(200).json({ success: true, message: "Profile updated successfully.", user: updatedUser });
  } catch (error) {
    console.error("updateProfile error:", error);
    return res.status(500).json({ success: false, message: "Unable to update profile." });
  }
};

export { registerUser, loginUser, getProfile, updateProfile, forgotPassword, resetPassword };
