// src/models/settingModel.js
import mongoose from "mongoose";

// Single source of truth for settings defaults. The controller uses this to
// create/reset the settings document and to whitelist updatable fields.
export const SETTINGS_DEFAULTS = {
  // General / site
  appTitle: "Doctors Suite",
  tagline: "Book appointments with trusted doctors",
  siteDescription: "Find doctors, book appointments, and manage your healthcare in one place.",
  adminEmail: "",
  supportEmail: "",
  supportPhone: "",
  address: "",
  timezone: "Asia/Kolkata",
  language: "en",
  currency: "INR",

  // Branding
  logoUrl: "",
  faviconUrl: "",
  primaryColor: "#2D68C4",
  footerText: "",

  // Booking
  slotDuration: 30,
  maxAdvanceDays: 30,
  autoConfirmAppointments: false,
  allowCancellation: true,
  cancellationWindowHours: 24,
  allowGuestBooking: false,

  // Notifications
  notificationEnabled: false,
  emailNotifications: true,
  smsNotifications: false,
  appointmentReminders: true,
  reminderLeadHours: 24,
  newUserAlerts: true,
  dailyDigest: false,

  // Payments
  paymentsEnabled: true,
  onlinePayments: true,
  requirePrepayment: false,
  taxPercent: 0,
  invoicePrefix: "INV",
  paymentGateway: "razorpay",

  // Security
  twoFactorRequired: false,
  sessionTimeoutMinutes: 60,
  passwordMinLength: 8,
  enforceStrongPasswords: false,
  maxLoginAttempts: 5,

  // System / maintenance
  maintenanceMode: false,
  maintenanceMessage: "We are performing scheduled maintenance. Please check back soon.",
  allowRegistrations: true,
  defaultUserRole: "patient",
  announcementEnabled: false,
  announcementBanner: "",
  analyticsId: "",

  // Social links
  facebookUrl: "",
  twitterUrl: "",
  instagramUrl: "",
  linkedinUrl: "",
};

const settingsSchema = new mongoose.Schema(
  {
    // General / site
    appTitle: { type: String, trim: true, default: SETTINGS_DEFAULTS.appTitle },
    tagline: { type: String, trim: true, default: SETTINGS_DEFAULTS.tagline },
    siteDescription: { type: String, trim: true, default: SETTINGS_DEFAULTS.siteDescription },
    adminEmail: { type: String, trim: true, lowercase: true, default: SETTINGS_DEFAULTS.adminEmail },
    supportEmail: { type: String, trim: true, lowercase: true, default: SETTINGS_DEFAULTS.supportEmail },
    supportPhone: { type: String, trim: true, default: SETTINGS_DEFAULTS.supportPhone },
    address: { type: String, trim: true, default: SETTINGS_DEFAULTS.address },
    timezone: { type: String, trim: true, default: SETTINGS_DEFAULTS.timezone },
    language: { type: String, trim: true, default: SETTINGS_DEFAULTS.language },
    currency: { type: String, trim: true, uppercase: true, default: SETTINGS_DEFAULTS.currency },

    // Branding
    logoUrl: { type: String, trim: true, default: SETTINGS_DEFAULTS.logoUrl },
    faviconUrl: { type: String, trim: true, default: SETTINGS_DEFAULTS.faviconUrl },
    primaryColor: { type: String, trim: true, default: SETTINGS_DEFAULTS.primaryColor },
    footerText: { type: String, trim: true, default: SETTINGS_DEFAULTS.footerText },

    // Booking
    slotDuration: { type: Number, min: 5, max: 240, default: SETTINGS_DEFAULTS.slotDuration },
    maxAdvanceDays: { type: Number, min: 1, max: 365, default: SETTINGS_DEFAULTS.maxAdvanceDays },
    autoConfirmAppointments: { type: Boolean, default: SETTINGS_DEFAULTS.autoConfirmAppointments },
    allowCancellation: { type: Boolean, default: SETTINGS_DEFAULTS.allowCancellation },
    cancellationWindowHours: { type: Number, min: 0, max: 168, default: SETTINGS_DEFAULTS.cancellationWindowHours },
    allowGuestBooking: { type: Boolean, default: SETTINGS_DEFAULTS.allowGuestBooking },

    // Notifications
    notificationEnabled: { type: Boolean, default: SETTINGS_DEFAULTS.notificationEnabled },
    emailNotifications: { type: Boolean, default: SETTINGS_DEFAULTS.emailNotifications },
    smsNotifications: { type: Boolean, default: SETTINGS_DEFAULTS.smsNotifications },
    appointmentReminders: { type: Boolean, default: SETTINGS_DEFAULTS.appointmentReminders },
    reminderLeadHours: { type: Number, min: 0, max: 168, default: SETTINGS_DEFAULTS.reminderLeadHours },
    newUserAlerts: { type: Boolean, default: SETTINGS_DEFAULTS.newUserAlerts },
    dailyDigest: { type: Boolean, default: SETTINGS_DEFAULTS.dailyDigest },

    // Payments
    paymentsEnabled: { type: Boolean, default: SETTINGS_DEFAULTS.paymentsEnabled },
    onlinePayments: { type: Boolean, default: SETTINGS_DEFAULTS.onlinePayments },
    requirePrepayment: { type: Boolean, default: SETTINGS_DEFAULTS.requirePrepayment },
    taxPercent: { type: Number, min: 0, max: 100, default: SETTINGS_DEFAULTS.taxPercent },
    invoicePrefix: { type: String, trim: true, uppercase: true, default: SETTINGS_DEFAULTS.invoicePrefix },
    paymentGateway: { type: String, trim: true, default: SETTINGS_DEFAULTS.paymentGateway },

    // Security
    twoFactorRequired: { type: Boolean, default: SETTINGS_DEFAULTS.twoFactorRequired },
    sessionTimeoutMinutes: { type: Number, min: 5, max: 1440, default: SETTINGS_DEFAULTS.sessionTimeoutMinutes },
    passwordMinLength: { type: Number, min: 6, max: 64, default: SETTINGS_DEFAULTS.passwordMinLength },
    enforceStrongPasswords: { type: Boolean, default: SETTINGS_DEFAULTS.enforceStrongPasswords },
    maxLoginAttempts: { type: Number, min: 1, max: 20, default: SETTINGS_DEFAULTS.maxLoginAttempts },

    // System / maintenance
    maintenanceMode: { type: Boolean, default: SETTINGS_DEFAULTS.maintenanceMode },
    maintenanceMessage: { type: String, trim: true, default: SETTINGS_DEFAULTS.maintenanceMessage },
    allowRegistrations: { type: Boolean, default: SETTINGS_DEFAULTS.allowRegistrations },
    defaultUserRole: { type: String, trim: true, default: SETTINGS_DEFAULTS.defaultUserRole },
    announcementEnabled: { type: Boolean, default: SETTINGS_DEFAULTS.announcementEnabled },
    announcementBanner: { type: String, trim: true, default: SETTINGS_DEFAULTS.announcementBanner },
    analyticsId: { type: String, trim: true, default: SETTINGS_DEFAULTS.analyticsId },

    // Social links
    facebookUrl: { type: String, trim: true, default: SETTINGS_DEFAULTS.facebookUrl },
    twitterUrl: { type: String, trim: true, default: SETTINGS_DEFAULTS.twitterUrl },
    instagramUrl: { type: String, trim: true, default: SETTINGS_DEFAULTS.instagramUrl },
    linkedinUrl: { type: String, trim: true, default: SETTINGS_DEFAULTS.linkedinUrl },
  },
  {
    timestamps: true, // Automatically create createdAt and updatedAt fields
  }
);

// Create the Settings model
const Setting = mongoose.models.Setting || mongoose.model("Setting", settingsSchema);

// Export the model to use in controllers
export default Setting;
