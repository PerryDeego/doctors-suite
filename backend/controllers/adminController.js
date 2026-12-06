import bcrypt from "bcrypt";
import { v2 as cloudinary } from "cloudinary";
import jwt from "jsonwebtoken";
import validator from "validator";
import doctorModel from "../models/doctorModel.js";
import appointmentModel from "../models/appointmentModel.js";
import userModel from "../models/userModel.js";
import roleModel from "../models/roleModel.js";
import { doctorSchema } from "../validation/validation.js";
import Setting, { SETTINGS_DEFAULTS } from "../models/settingModel.js";

const DEFAULT_ROLES = [
  { key: "patient", name: "Patient", description: "Standard patient account.", permissions: ["book_appointments", "view_own_records"], isSystem: true },
  { key: "receptionist", name: "Receptionist / Front Desk", description: "Front desk scheduling and patient support.", permissions: ["view_patients", "manage_appointments", "manage_payments"], isSystem: true },
  { key: "nurse", name: "Nurse", description: "Clinical support staff.", permissions: ["view_patients", "view_appointments", "update_intake", "clinical_notes"], isSystem: true },
  { key: "staff_admin", name: "Staff Admin", description: "Administrative staff access.", permissions: ["manage_users", "manage_roles", "manage_doctors", "manage_appointments", "manage_payments", "view_reports", "manage_settings"], isSystem: true },
  { key: "full_admin", name: "Full Admin", description: "Full administrative control across the system.", permissions: ["full_admin"], isSystem: true },
];

const addDoctor = async (req, res) => {
  try {
    const address = (req.body.address && typeof req.body.address === 'object')
      ? req.body.address
      : {
          line1: req.body['address[line1]'] || req.body.line1 || '',
          line2: req.body['address[line2]'] || req.body.line2 || '',
          city: req.body['address[city]'] || req.body.city || '',
          state: req.body['address[state]'] || req.body.state || '',
          zipcode: req.body['address[zipcode]'] || req.body.zipcode || '',
        };

    const payload = {
      ...req.body,
      address,
      fees: req.body.fees !== undefined && req.body.fees !== '' ? Number(req.body.fees) : req.body.fees,
      available: req.body.available === true || req.body.available === 'true',
    };

    const { error, value } = doctorSchema.validate(payload, { abortEarly: false, stripUnknown: true });
    if (error) {
      return res.status(400).json({ success: false, message: "Input validation failed.", errors: error.details });
    }

    const exists = await doctorModel.findOne({ email: value.email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ success: false, message: "A doctor with this email already exists." });
    }

    const profileImage = req.file;
    if (!profileImage) {
      return res.status(400).json({ success: false, message: "Doctor image is required." });
    }

    if (!process.env.CLOUDINARY_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_SECRET_KEY) {
      return res.status(500).json({ success: false, message: "Image upload is not configured." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(value.password, salt);

    const imageUpload = await cloudinary.uploader.upload(profileImage.path, {
      resource_type: "image",
      folder: "doctors-suite/doctors",
    });

    const newDoctor = await doctorModel.create({
      ...value,
      email: value.email.toLowerCase(),
      password: hashedPassword,
      image: imageUpload.secure_url,
      date: Date.now(),
      slots_booked: {},
    });

    const doctor = newDoctor.toObject();
    delete doctor.password;

    return res.status(201).json({ success: true, message: "Doctor added successfully.", doctor });
  } catch (error) {
    console.error("addDoctor error:", error);
    return res.status(500).json({ success: false, message: "Error adding doctor." });
  }
};

const parseConfiguredUsers = () => {
  // Supports ADMIN_EMAIL/ADMIN_PASSWORD and optional HR_EMAIL/HR_PASSWORD.
  // Also supports ADMIN_USERS as JSON: [{"email":"...","password":"...","role":"hr","name":"HR User"}]
  const users = [];
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) users.push({ email: adminEmail, password: adminPassword, role: "full_admin", name: "Admin" });

  const hrEmail = process.env.HR_EMAIL?.toLowerCase().trim();
  const hrPassword = process.env.HR_PASSWORD;
  if (hrEmail && hrPassword) users.push({ email: hrEmail, password: hrPassword, role: "hr", name: "HR" });

  const raw = process.env.ADMIN_USERS;
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const u of parsed) {
          if (u?.email && u?.password) {
            users.push({
              email: String(u.email).toLowerCase().trim(),
              password: String(u.password),
              role: String(u.role || "staff_admin").toLowerCase().trim(),
              name: String(u.name || u.role || "Staff"),
            });
          }
        }
      }
    } catch (_) { /* ignore invalid ADMIN_USERS */ }
  }
  return users;
};

const adminLogin = async (req, res) => {
  try {
    const email = req.body.email?.toLowerCase().trim();
    const password = req.body.password || "";

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required." });
    }

    if (!process.env.JWT_SECRET_KEY) {
      return res.status(500).json({ success: false, message: "Admin login is not configured." });
    }

    const configured = parseConfiguredUsers();
    if (configured.length === 0) {
      return res.status(500).json({ success: false, message: "Admin login is not configured." });
    }

    const match = configured.find((u) => u.email === email && u.password === password);
    if (match) {
      const token = jwt.sign(
        { email: match.email, role: "admin", accessRole: match.role, name: match.name },
        process.env.JWT_SECRET_KEY,
        { expiresIn: "8h" }
      );
      return res.status(200).json({ success: true, message: "Welcome, you are logged in.", token, role: match.role, name: match.name });
    }

    return res.status(401).json({ success: false, message: "Invalid credentials." });
  } catch (error) {
    console.error("adminLogin error:", error);
    return res.status(500).json({ success: false, message: "Error during login." });
  }
};

const doctorList = async (req, res) => {
  try {
    const doctors = await doctorModel.find({}).select("-password").sort({ createdAt: -1 });
    return res.status(200).json({ success: true, doctors });
  } catch (error) {
    console.error("doctorList error:", error);
    return res.status(500).json({ success: false, message: "Error loading doctors." });
  }
};

const monthKey = (d) => {
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return null;
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
};

const lastNMonths = (n = 6) => {
  const out = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }
  return out;
};

const adminDashboard = async (req, res) => {
  try {
    const [doctors, users, appointments, allAppointments] = await Promise.all([
      doctorModel.find({}).select("-password"),
      userModel.find({}).select("-password -resetPasswordTokenHash -resetPasswordExpires"),
      appointmentModel.find({}).sort({ date: -1 }).limit(10),
      appointmentModel.find({}).sort({ date: -1 }),
    ]);

    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const months = lastNMonths(6);

    const finance = {
      totalBilled: 0,
      collected: 0,
      outstanding: 0,
      thisMonthCollected: 0,
      byMethod: {},
      byStatus: { paid: 0, pending: 0, unpaid: 0, refunded: 0, failed: 0 },
      monthly: months.map((m) => ({ month: m, billed: 0, collected: 0, outstanding: 0 })),
    };
    const monthIndex = Object.fromEntries(finance.monthly.map((m, i) => [m.month, i]));

    const appointmentsByStatus = { scheduled: 0, checked_in: 0, in_progress: 0, completed: 0, cancelled: 0, no_show: 0, other: 0 };
    const doctorStatsMap = {};

    for (const appt of allAppointments) {
      const amount = Number(appt.amount || 0);
      const status = appt.paymentStatus || "unpaid";
      const method = appt.paymentMethod || "unassigned";
      const apptStatus = appt.status || (appt.cancelled ? "cancelled" : appt.isComplete ? "completed" : "scheduled");
      const mk = monthKey(appt.createdAt || appt.date || appt.updatedAt);

      finance.totalBilled += amount;
      finance.byMethod[method] = (finance.byMethod[method] || 0) + amount;
      finance.byStatus[status] = (finance.byStatus[status] ?? 0) + amount;

      const collectedAmount = status === "paid" ? amount : 0;
      const outstandingAmount = (status === "pending" || status === "unpaid") && !appt.cancelled ? amount : 0;
      finance.collected += collectedAmount;
      finance.outstanding += outstandingAmount;
      if (collectedAmount && mk === thisMonth) finance.thisMonthCollected += collectedAmount;

      if (mk && monthIndex[mk] !== undefined) {
        const idx = monthIndex[mk];
        finance.monthly[idx].billed += amount;
        finance.monthly[idx].collected += collectedAmount;
        finance.monthly[idx].outstanding += outstandingAmount;
      }

      if (appointmentsByStatus[apptStatus] !== undefined) appointmentsByStatus[apptStatus] += 1;
      else appointmentsByStatus.other += 1;

      const docId = String(appt.docId || appt.docData?._id || "unknown");
      if (!doctorStatsMap[docId]) {
        doctorStatsMap[docId] = {
          doctorId: docId,
          name: appt.docData?.name || "Doctor",
          speciality: appt.docData?.speciality || "",
          appointments: 0,
          completed: 0,
          cancelled: 0,
          billed: 0,
          collected: 0,
          outstanding: 0,
        };
      }
      const ds = doctorStatsMap[docId];
      ds.appointments += 1;
      ds.billed += amount;
      ds.collected += collectedAmount;
      ds.outstanding += outstandingAmount;
      if (apptStatus === "completed" || appt.isComplete) ds.completed += 1;
      if (apptStatus === "cancelled" || appt.cancelled) ds.cancelled += 1;
    }

    const topDoctors = Object.values(doctorStatsMap)
      .sort((a, b) => b.collected - a.collected || b.billed - a.billed)
      .slice(0, 6);

    const recentTransactions = [...allAppointments]
      .filter((a) => a.paymentMethod || a.receiptNumber || a.transactionId || (a.paymentStatus && a.paymentStatus !== "unpaid"))
      .slice(0, 8)
      .map((a) => ({
        _id: a._id,
        date: a.updatedAt || a.createdAt || a.date,
        patientName: a.userData?.name || "Patient",
        doctorName: a.docData?.name || "Doctor",
        amount: Number(a.amount || 0),
        paymentMethod: a.paymentMethod || "unassigned",
        paymentStatus: a.paymentStatus || "unpaid",
        receiptNumber: a.receiptNumber || "",
        transactionId: a.transactionId || "",
      }));

    const hr = {
      totalUsers: users.length,
      activeUsers: users.filter((u) => u.isActive !== false).length,
      deactivatedUsers: users.filter((u) => u.isActive === false).length,
      roleCounts: users.reduce((acc, u) => {
        const role = u.role || "patient";
        acc[role] = (acc[role] || 0) + 1;
        return acc;
      }, {}),
      recentUsers: [...users]
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
        .slice(0, 6)
        .map((u) => ({
          _id: u._id,
          name: u.name,
          email: u.email,
          role: u.role || "patient",
          isActive: u.isActive !== false,
          createdAt: u.createdAt,
        })),
    };

    const dashData = {
      doctors: doctors.length,
      patients: users.length,
      appointments: allAppointments.length,
      latestAppointments: appointments,
      finance: {
        ...finance,
        totalBilled: Number(finance.totalBilled.toFixed(2)),
        collected: Number(finance.collected.toFixed(2)),
        outstanding: Number(finance.outstanding.toFixed(2)),
        thisMonthCollected: Number(finance.thisMonthCollected.toFixed(2)),
        monthly: finance.monthly.map((m) => ({
          ...m,
          billed: Number(m.billed.toFixed(2)),
          collected: Number(m.collected.toFixed(2)),
          outstanding: Number(m.outstanding.toFixed(2)),
        })),
      },
      appointmentsByStatus,
      topDoctors,
      recentTransactions,
      hr,
    };
    return res.status(200).json({ success: true, dashData, doctors });
  } catch (error) {
    console.error("adminDashboard error:", error);
    return res.status(500).json({ success: false, message: "Unable to load dashboard." });
  }
};

const appointmentsAdmin = async (req, res) => {
  try {
    const appointments = await appointmentModel.find({}).sort({ date: -1 });
    return res.status(200).json({ success: true, appointments });
  } catch (error) {
    console.error("appointmentsAdmin error:", error);
    return res.status(500).json({ success: false, message: "Unable to load appointments." });
  }
};

const appointmentCancel = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found." });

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
    console.error("appointmentCancel error:", error);
    return res.status(500).json({ success: false, message: "Unable to cancel appointment." });
  }
};

const appointmentComplete = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found." });
    if (appointment.cancelled) return res.status(400).json({ success: false, message: "Cancelled appointments cannot be completed." });

    await appointmentModel.findByIdAndUpdate(appointmentId, { isComplete: true, status: "completed", cancelled: false });
    return res.status(200).json({ success: true, message: "Appointment marked as completed." });
  } catch (error) {
    console.error("appointmentComplete error:", error);
    return res.status(500).json({ success: false, message: "Unable to update appointment." });
  }
};

const appointmentUpdate = async (req, res) => {
  try {
    const { appointmentId, status, insuranceVerified } = req.body;
    const appointment = await appointmentModel.findById(appointmentId);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found." });
    const update = {};
    const allowedStatuses = ["scheduled", "checked_in", "in_progress", "completed", "cancelled", "no_show"];
    if (status !== undefined) {
      if (!allowedStatuses.includes(status)) return res.status(400).json({ success: false, message: "Invalid status." });
      update.status = status;
      update.cancelled = status === "cancelled";
      update.isComplete = status === "completed";
      if (status === "cancelled") {
        const { docId, slotDate, slotTime } = appointment;
        const doctor = await doctorModel.findById(docId);
        if (doctor?.slots_booked?.[slotDate]) {
          doctor.slots_booked[slotDate] = doctor.slots_booked[slotDate].filter((t) => t !== slotTime);
          await doctorModel.findByIdAndUpdate(docId, { slots_booked: doctor.slots_booked });
        }
      }
    }
    if (insuranceVerified !== undefined) update.insuranceVerified = !!insuranceVerified;
    const updated = await appointmentModel.findByIdAndUpdate(appointmentId, update, { new: true });
    return res.status(200).json({ success: true, message: "Appointment updated.", appointment: updated });
  } catch (error) {
    console.error("appointmentUpdate error:", error);
    return res.status(500).json({ success: false, message: "Unable to update appointment." });
  }
};

const NUMBER_RANGES = {
  slotDuration: [5, 240],
  maxAdvanceDays: [1, 365],
  cancellationWindowHours: [0, 168],
  reminderLeadHours: [0, 168],
  taxPercent: [0, 100],
  sessionTimeoutMinutes: [5, 1440],
  passwordMinLength: [6, 64],
  maxLoginAttempts: [1, 20],
};

const EMAIL_FIELDS = ["adminEmail", "supportEmail"];

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const settingsDefaults = () => ({
  ...SETTINGS_DEFAULTS,
  adminEmail: process.env.ADMIN_EMAIL || SETTINGS_DEFAULTS.adminEmail,
});

const getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne({});
    if (!settings) {
      settings = await Setting.create(settingsDefaults());
    }
    return res.status(200).json({ success: true, settings });
  } catch (error) {
    console.error("getSettings error:", error);
    return res.status(500).json({ success: false, message: "Error fetching settings." });
  }
};

const updateSettings = async (req, res) => {
  try {
    const updates = {};

    for (const key of Object.keys(SETTINGS_DEFAULTS)) {
      if (req.body[key] === undefined) continue;
      const defaultValue = SETTINGS_DEFAULTS[key];
      const raw = req.body[key];

      if (typeof defaultValue === "boolean") {
        updates[key] = raw === true || raw === "true";
        continue;
      }

      if (typeof defaultValue === "number") {
        const value = Number(raw);
        if (!Number.isFinite(value)) {
          return res.status(400).json({ success: false, message: `${key} must be a valid number.` });
        }
        const range = NUMBER_RANGES[key];
        if (range && (value < range[0] || value > range[1])) {
          return res.status(400).json({
            success: false,
            message: `${key} must be between ${range[0]} and ${range[1]}.`,
          });
        }
        updates[key] = value;
        continue;
      }

      const value = String(raw ?? "").trim();
      if (EMAIL_FIELDS.includes(key) && value && !isEmail(value)) {
        return res.status(400).json({ success: false, message: "Please enter a valid email address." });
      }
      if (key === "primaryColor" && value && !/^#[0-9a-fA-F]{6}$/.test(value)) {
        return res.status(400).json({ success: false, message: "Primary color must be a hex value like #2D68C4." });
      }
      updates[key] = value;
    }

    if (updates.appTitle !== undefined && !updates.appTitle) {
      return res.status(400).json({ success: false, message: "App title is required." });
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: "No settings were provided." });
    }

    const updatedSettings = await Setting.findOneAndUpdate({}, updates, {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    });
    return res.status(200).json({ success: true, message: "Settings saved.", settings: updatedSettings });
  } catch (error) {
    console.error("updateSettings error:", error);
    return res.status(500).json({ success: false, message: error?.message || "Unable to save settings." });
  }
};

const resetSettings = async (req, res) => {
  try {
    const defaults = settingsDefaults();
    const updatedSettings = await Setting.findOneAndUpdate({}, defaults, {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    });
    return res.status(200).json({ success: true, message: "Settings restored to defaults.", settings: updatedSettings });
  } catch (error) {
    console.error("resetSettings error:", error);
    return res.status(500).json({ success: false, message: "Unable to reset settings." });
  }
};

const patientsList = async (req, res) => {
  try {
    const users = await userModel.find({}).select("-password -resetPasswordTokenHash -resetPasswordExpires").sort({ createdAt: -1 });
    return res.status(200).json({ success: true, patients: users });
  } catch (error) {
    console.error("patientsList error:", error);
    return res.status(500).json({ success: false, message: "Unable to load patients." });
  }
};

const setPatientStatus = async (req, res) => {
  try {
    const { userId, isActive } = req.body;
    if (!userId) return res.status(400).json({ success: false, message: "User ID is required." });
    if (typeof isActive !== "boolean") {
      return res.status(400).json({ success: false, message: "isActive must be true or false." });
    }

    const user = await userModel.findByIdAndUpdate(userId, { isActive }, { new: true }).select("-password -resetPasswordTokenHash -resetPasswordExpires");
    if (!user) return res.status(404).json({ success: false, message: "Patient not found." });

    return res.status(200).json({
      success: true,
      message: isActive ? "Patient account activated." : "Patient account deactivated.",
      patient: user,
    });
  } catch (error) {
    console.error("setPatientStatus error:", error);
    return res.status(500).json({ success: false, message: "Unable to update patient status." });
  }
};

const normalizeRoleKey = (v) => String(v || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");

const ensureDefaultRoles = async () => {
  for (const r of DEFAULT_ROLES) {
    await roleModel.updateOne({ key: r.key }, { $setOnInsert: r }, { upsert: true });
  }
};

const rolesList = async (req, res) => {
  try {
    await ensureDefaultRoles();
    const roles = await roleModel.find({}).sort({ isSystem: -1, name: 1 });
    return res.status(200).json({ success: true, roles });
  } catch (error) {
    console.error("rolesList error:", error);
    return res.status(500).json({ success: false, message: "Unable to load roles." });
  }
};

const ALLOWED_PERMISSIONS = new Set([
  "full_admin",
  "manage_users",
  "manage_roles",
  "manage_doctors",
  "manage_appointments",
  "manage_payments",
  "view_patients",
  "view_appointments",
  "view_reports",
  "manage_settings",
  "clinical_notes",
  "update_intake",
  "book_appointments",
  "view_own_records",
]);

const normalizePermissions = (input) => {
  const arr = Array.isArray(input)
    ? input
    : String(input || "").split(",");
  const cleaned = [...new Set(arr.map((p) => String(p).trim()).filter((p) => ALLOWED_PERMISSIONS.has(p)))];
  return cleaned.includes("full_admin") ? ["full_admin"] : cleaned;
};

const addRole = async (req, res) => {
  try {
    await ensureDefaultRoles();
    const name = String(req.body.name || "").trim();
    const key = normalizeRoleKey(req.body.key || name);
    const description = String(req.body.description || "").trim();
    const permissions = normalizePermissions(req.body.permissions);
    if (!name) return res.status(400).json({ success: false, message: "Role name is required." });
    if (!key) return res.status(400).json({ success: false, message: "Role key is required." });
    const exists = await roleModel.findOne({ key });
    if (exists) return res.status(409).json({ success: false, message: "A role with this key already exists." });
    const role = await roleModel.create({ name, key, description, permissions, isSystem: false });
    return res.status(201).json({ success: true, message: "Role created.", role });
  } catch (error) {
    console.error("addRole error:", error);
    return res.status(500).json({ success: false, message: "Unable to create role." });
  }
};

const updateRole = async (req, res) => {
  try {
    await ensureDefaultRoles();
    const { roleId } = req.body;
    if (!roleId) return res.status(400).json({ success: false, message: "Role ID is required." });
    const role = await roleModel.findById(roleId);
    if (!role) return res.status(404).json({ success: false, message: "Role not found." });

    const name = req.body.name !== undefined ? String(req.body.name).trim() : role.name;
    const description = req.body.description !== undefined ? String(req.body.description).trim() : role.description;
    let key = role.key;
    if (req.body.key !== undefined) {
      const nextKey = normalizeRoleKey(req.body.key);
      if (!nextKey) return res.status(400).json({ success: false, message: "Role key is required." });
      if (role.isSystem && nextKey !== role.key) {
        return res.status(400).json({ success: false, message: "System role keys cannot be changed." });
      }
      if (nextKey !== role.key) {
        const exists = await roleModel.findOne({ key: nextKey, _id: { $ne: roleId } });
        if (exists) return res.status(409).json({ success: false, message: "A role with this key already exists." });
      }
      key = nextKey;
    }

    if (!name) return res.status(400).json({ success: false, message: "Role name is required." });
    const permissions = req.body.permissions !== undefined ? normalizePermissions(req.body.permissions) : (role.permissions || []);
    if (permissions.length === 0) return res.status(400).json({ success: false, message: "Select at least one permission." });

    const updated = await roleModel.findByIdAndUpdate(roleId, { name, key, description, permissions }, { new: true });

    if (key !== role.key) {
      await userModel.updateMany({ role: role.key }, { $set: { role: key } });
    }

    return res.status(200).json({ success: true, message: "Role updated.", role: updated });
  } catch (error) {
    console.error("updateRole error:", error);
    return res.status(500).json({ success: false, message: "Unable to update role." });
  }
};

const deleteRole = async (req, res) => {
  try {
    await ensureDefaultRoles();
    const { roleId, reassignTo = "patient" } = req.body;
    if (!roleId) return res.status(400).json({ success: false, message: "Role ID is required." });
    const role = await roleModel.findById(roleId);
    if (!role) return res.status(404).json({ success: false, message: "Role not found." });
    if (role.isSystem) return res.status(400).json({ success: false, message: "System roles cannot be deleted." });

    const fallbackKey = normalizeRoleKey(reassignTo) || "patient";
    const fallback = await roleModel.findOne({ key: fallbackKey });
    if (!fallback) return res.status(400).json({ success: false, message: "Reassign role not found." });

    await userModel.updateMany({ role: role.key }, { $set: { role: fallback.key } });
    await roleModel.findByIdAndDelete(roleId);
    return res.status(200).json({ success: true, message: "Role deleted. Affected users were reassigned." });
  } catch (error) {
    console.error("deleteRole error:", error);
    return res.status(500).json({ success: false, message: "Unable to delete role." });
  }
};

const updatePatient = async (req, res) => {
  try {
    const { userId, name, email, phone, dob, gender, address, role, isActive } = req.body;
    if (!userId) return res.status(400).json({ success: false, message: "User ID is required." });

    const user = await userModel.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found." });

    const update = {};
    if (name !== undefined) {
      const v = String(name).trim();
      if (v.length < 2) return res.status(400).json({ success: false, message: "Name must be at least 2 characters." });
      update.name = v;
    }
    if (email !== undefined) {
      const v = String(email).trim().toLowerCase();
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      if (!ok) return res.status(400).json({ success: false, message: "A valid email is required." });
      const exists = await userModel.findOne({ email: v, _id: { $ne: userId } });
      if (exists) return res.status(409).json({ success: false, message: "Another account already uses this email." });
      update.email = v;
    }
    if (phone !== undefined) update.phone = String(phone).trim();
    if (dob !== undefined) update.dob = String(dob).trim();
    if (gender !== undefined) {
      const allowed = ["Male", "Female", "Other", "Not Selected", ""];
      if (!allowed.includes(gender)) return res.status(400).json({ success: false, message: "Invalid gender value." });
      update.gender = gender || "Not Selected";
    }
    if (address !== undefined) {
      const a = address && typeof address === "object" ? address : {};
      update.address = {
        line1: String(a.line1 || "").trim(),
        line2: String(a.line2 || "").trim(),
        city: String(a.city || "").trim(),
        state: String(a.state || "").trim(),
        zipcode: String(a.zipcode || "").trim(),
      };
    }
    if (role !== undefined) {
      const roleKey = normalizeRoleKey(role);
      await ensureDefaultRoles();
      const roleDoc = await roleModel.findOne({ key: roleKey });
      if (!roleDoc) return res.status(400).json({ success: false, message: "Invalid role." });
      update.role = roleKey;
    }
    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") return res.status(400).json({ success: false, message: "isActive must be boolean." });
      update.isActive = isActive;
    }

    const updated = await userModel.findByIdAndUpdate(userId, update, { new: true }).select("-password -resetPasswordTokenHash -resetPasswordExpires");
    return res.status(200).json({ success: true, message: "User updated.", user: updated, patient: updated });
  } catch (error) {
    console.error("updatePatient error:", error);
    return res.status(500).json({ success: false, message: "Unable to update user." });
  }
};

const setPatientRole = async (req, res) => {
  try {
    const { userId, role } = req.body;
    if (!userId) return res.status(400).json({ success: false, message: "User ID is required." });
    const roleKey = normalizeRoleKey(role);
    await ensureDefaultRoles();
    const roleDoc = await roleModel.findOne({ key: roleKey });
    if (!roleDoc) return res.status(400).json({ success: false, message: "Invalid role." });
    const user = await userModel.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found." });
    const updated = await userModel.findByIdAndUpdate(userId, { role: roleKey }, { new: true }).select("name email role isActive");
    return res.status(200).json({ success: true, message: "User role updated.", user: updated, patient: updated });
  } catch (error) {
    console.error("setPatientRole error:", error);
    return res.status(500).json({ success: false, message: "Unable to update user role." });
  }
};

const addUser = async (req, res) => {
  try {
    await ensureDefaultRoles();
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const phone = String(req.body.phone || "").trim();
    const dob = String(req.body.dob || "").trim();
    const gender = String(req.body.gender || "Not Selected");
    const role = normalizeRoleKey(req.body.role || "patient");
    const isActive = req.body.isActive === undefined ? true : !!req.body.isActive;
    const address = req.body.address && typeof req.body.address === "object" ? req.body.address : {};

    if (name.length < 2) return res.status(400).json({ success: false, message: "Name must be at least 2 characters." });
    if (!validator.isEmail(email)) return res.status(400).json({ success: false, message: "A valid email is required." });
    if (password.length < 8) return res.status(400).json({ success: false, message: "Password must be at least 8 characters." });
    const roleDoc = await roleModel.findOne({ key: role });
    if (!roleDoc) return res.status(400).json({ success: false, message: "Invalid role." });
    const allowedGenders = ["Male", "Female", "Other", "Not Selected", ""];
    if (!allowedGenders.includes(gender)) return res.status(400).json({ success: false, message: "Invalid gender value." });

    const exists = await userModel.findOne({ email });
    if (exists) return res.status(409).json({ success: false, message: "A user with this email already exists." });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const created = await userModel.create({
      name,
      email,
      password: hashedPassword,
      phone,
      dob,
      gender: gender || "Not Selected",
      role,
      isActive,
      address: {
        line1: String(address.line1 || "").trim(),
        line2: String(address.line2 || "").trim(),
        city: String(address.city || "").trim(),
        state: String(address.state || "").trim(),
        zipcode: String(address.zipcode || "").trim(),
      },
    });

    const user = created.toObject();
    delete user.password;
    delete user.resetPasswordTokenHash;
    delete user.resetPasswordExpires;
    return res.status(201).json({ success: true, message: "User created.", user, patient: user });
  } catch (error) {
    console.error("addUser error:", error);
    return res.status(500).json({ success: false, message: "Unable to create user." });
  }
};

export { addDoctor, adminLogin, getSettings, doctorList, updateSettings, resetSettings, adminDashboard, appointmentsAdmin, appointmentCancel, appointmentComplete, appointmentUpdate, patientsList, setPatientStatus, updatePatient, setPatientRole, rolesList, addRole, updateRole, deleteRole, addUser };
