import { useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import PropTypes from "prop-types";
import { toast } from "react-toastify";
import {
  FaBell,
  FaCalendarCheck,
  FaCog,
  FaCreditCard,
  FaExclamationTriangle,
  FaPalette,
  FaSave,
  FaServer,
  FaShieldAlt,
  FaUndo,
} from "react-icons/fa";
import { AdminContext } from "../../context/AdminContext";

const DEFAULTS = {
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
  logoUrl: "",
  faviconUrl: "",
  primaryColor: "#2D68C4",
  footerText: "",
  slotDuration: 30,
  maxAdvanceDays: 30,
  autoConfirmAppointments: false,
  allowCancellation: true,
  cancellationWindowHours: 24,
  allowGuestBooking: false,
  notificationEnabled: false,
  emailNotifications: true,
  smsNotifications: false,
  appointmentReminders: true,
  reminderLeadHours: 24,
  newUserAlerts: true,
  dailyDigest: false,
  paymentsEnabled: true,
  onlinePayments: true,
  requirePrepayment: false,
  taxPercent: 0,
  invoicePrefix: "INV",
  paymentGateway: "razorpay",
  twoFactorRequired: false,
  sessionTimeoutMinutes: 60,
  passwordMinLength: 8,
  enforceStrongPasswords: false,
  maxLoginAttempts: 5,
  maintenanceMode: false,
  maintenanceMessage: "We are performing scheduled maintenance. Please check back soon.",
  allowRegistrations: true,
  defaultUserRole: "patient",
  announcementEnabled: false,
  announcementBanner: "",
  analyticsId: "",
  facebookUrl: "",
  twitterUrl: "",
  instagramUrl: "",
  linkedinUrl: "",
};

const TIMEZONES = [
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Europe/London",
  "Europe/Paris",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Australia/Sydney",
  "UTC",
];

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "AED", "AUD", "CAD", "SGD"];
const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "hi", label: "Hindi" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "ar", label: "Arabic" },
];
const GATEWAYS = [
  { value: "razorpay", label: "Razorpay" },
  { value: "stripe", label: "Stripe" },
  { value: "cash", label: "Cash / in person" },
  { value: "manual", label: "Manual / offline" },
];
const USER_ROLES = [
  { value: "patient", label: "Patient" },
  { value: "receptionist", label: "Receptionist" },
  { value: "nurse", label: "Nurse" },
  { value: "staff_admin", label: "Staff admin" },
];

const TABS = [
  {
    key: "general",
    label: "General",
    icon: FaCog,
    title: "Site details",
    description: "Core identity and contact information shown across the platform.",
  },
  {
    key: "branding",
    label: "Branding",
    icon: FaPalette,
    title: "Branding & social",
    description: "Logo, theme colour, footer text and social profiles.",
  },
  {
    key: "booking",
    label: "Booking",
    icon: FaCalendarCheck,
    title: "Booking rules",
    description: "Control scheduling, cancellations and who is allowed to book.",
  },
  {
    key: "notifications",
    label: "Notifications",
    icon: FaBell,
    title: "Notifications",
    description: "Choose which emails and alerts the platform sends.",
  },
  {
    key: "payments",
    label: "Payments",
    icon: FaCreditCard,
    title: "Payments & billing",
    description: "Payment collection, tax and invoice preferences.",
  },
  {
    key: "security",
    label: "Security",
    icon: FaShieldAlt,
    title: "Security",
    description: "Session, password and sign-in protections.",
  },
  {
    key: "system",
    label: "System",
    icon: FaServer,
    title: "System & maintenance",
    description: "Registration access, announcements and maintenance mode.",
  },
];

const inputClass =
  "mt-1 w-full p-2.5 border border-slate-300 rounded-lg bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-primary";

const Input = ({ label, name, value, onChange, type = "text", placeholder = "", hint, required = false, min, max, step, options }) => (
  <label className="block">
    <span className="text-sm font-medium text-slate-700">
      {label}
      {required && <span className="text-red-500"> *</span>}
    </span>
    {options ? (
      <select name={name} value={value} onChange={onChange} className={inputClass}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    ) : type === "textarea" ? (
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={3}
        className={`${inputClass} resize-y`}
      />
    ) : (
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        min={min}
        max={max}
        step={step}
        className={inputClass}
      />
    )}
    {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
  </label>
);

Input.propTypes = {
  label: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onChange: PropTypes.func.isRequired,
  type: PropTypes.string,
  placeholder: PropTypes.string,
  hint: PropTypes.string,
  required: PropTypes.bool,
  min: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  max: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  step: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  options: PropTypes.arrayOf(
    PropTypes.shape({ value: PropTypes.string.isRequired, label: PropTypes.string.isRequired })
  ),
};

const Toggle = ({ label, hint, name, checked, onChange, danger = false }) => (
  <label
    className={`flex items-start justify-between gap-4 rounded-lg border p-3 ${
      danger && checked ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-slate-50/60"
    }`}
  >
    <span>
      <span className="block text-sm font-medium text-slate-800">{label}</span>
      {hint && <span className="mt-0.5 block text-xs text-slate-500">{hint}</span>}
    </span>
    <span className="relative mt-0.5 inline-flex shrink-0 items-center">
      <input type="checkbox" name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-primary" />
      <span className="absolute left-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
    </span>
  </label>
);

Toggle.propTypes = {
  label: PropTypes.string.isRequired,
  hint: PropTypes.string,
  name: PropTypes.string.isRequired,
  checked: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
  danger: PropTypes.bool,
};

const ColorField = ({ value, onChange }) => (
  <label className="block">
    <span className="text-sm font-medium text-slate-700">Primary color</span>
    <div className="mt-1 flex items-center gap-2">
      <input
        type="color"
        name="primaryColor"
        value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : DEFAULTS.primaryColor}
        onChange={onChange}
        className="h-10 w-14 cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
      />
      <input type="text" name="primaryColor" value={value} onChange={onChange} placeholder="#2D68C4" className={inputClass} />
    </div>
    <span className="mt-1 block text-xs text-slate-500">Used for buttons, links and highlights.</span>
  </label>
);

ColorField.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
};

const pickSettings = (source = {}) => {
  const next = {};
  for (const key of Object.keys(DEFAULTS)) {
    next[key] = source[key] === undefined || source[key] === null ? DEFAULTS[key] : source[key];
  }
  return next;
};

const Settings = () => {
  const { accessToken, backendURL, endpoint } = useContext(AdminContext);
  const [form, setForm] = useState(DEFAULTS);
  const [saved, setSaved] = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const [updatedAt, setUpdatedAt] = useState(null);

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(saved), [form, saved]);
  const activeMeta = TABS.find((tab) => tab.key === activeTab) || TABS[0];

  useEffect(() => {
    const fetchSettings = async () => {
      if (!accessToken) return;
      try {
        const { data } = await axios.get(`${backendURL}${endpoint}/settings`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (data.success && data.settings) {
          const next = pickSettings(data.settings);
          setForm(next);
          setSaved(next);
          setUpdatedAt(data.settings.updatedAt || null);
        }
      } catch (err) {
        toast.error(err?.response?.data?.message || "Failed to load settings.");
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, [accessToken, backendURL, endpoint]);

  const handleChange = (event) => {
    const { name, type, value, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : typeof DEFAULTS[name] === "number" && value !== "" ? Number(value) : value,
    }));
  };

  const handleSave = async () => {
    if (!dirty || saving) return;
    setSaving(true);
    try {
      const { data } = await axios.put(`${backendURL}${endpoint}/update-settings`, form, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (data.success) {
        const next = pickSettings(data.settings);
        setForm(next);
        setSaved(next);
        setUpdatedAt(data.settings?.updatedAt || new Date().toISOString());
        toast.success(data.message || "Settings saved.");
      } else {
        toast.error(data.message || "Unable to save settings.");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (resetting || saving) return;
    if (!window.confirm("Restore all settings to their defaults? This cannot be undone.")) return;
    setResetting(true);
    try {
      const { data } = await axios.post(
        `${backendURL}${endpoint}/reset-settings`,
        {},
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (data.success) {
        const next = pickSettings(data.settings);
        setForm(next);
        setSaved(next);
        setUpdatedAt(data.settings?.updatedAt || new Date().toISOString());
        toast.success(data.message || "Settings restored to defaults.");
      } else {
        toast.error(data.message || "Unable to reset settings.");
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Unable to reset settings.");
    } finally {
      setResetting(false);
    }
  };

  if (loading) return <div className="m-5 text-slate-500">Loading settings...</div>;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Settings</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your site, booking rules, notifications, payments and security in one place.
          </p>
          <p className={`mt-2 text-xs ${dirty ? "text-amber-600" : "text-slate-400"}`}>
            {dirty
              ? "You have unsaved changes."
              : updatedAt
                ? `Last saved ${new Date(updatedAt).toLocaleString()}`
                : "All changes saved."}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleReset}
            disabled={resetting || saving}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FaUndo className="h-3.5 w-3.5" />
            {resetting ? "Resetting..." : "Reset defaults"}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !dirty}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FaSave className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </div>

      <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
              activeTab === key ? "bg-primary text-white" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">{activeMeta.title}</h2>
          <p className="text-sm text-slate-500">{activeMeta.description}</p>
        </div>

        {activeTab === "general" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input label="App title" name="appTitle" value={form.appTitle} onChange={handleChange} required hint="Shown in the browser title and emails." />
            <Input label="Tagline" name="tagline" value={form.tagline} onChange={handleChange} placeholder="Book appointments with trusted doctors" />
            <div className="md:col-span-2">
              <Input label="Site description" name="siteDescription" value={form.siteDescription} onChange={handleChange} type="textarea" hint="Short description used for SEO and the footer." />
            </div>
            <Input label="Admin email" name="adminEmail" value={form.adminEmail} onChange={handleChange} type="email" placeholder="admin@doctorssuite.com" hint="Receives system and contact notifications." />
            <Input label="Support email" name="supportEmail" value={form.supportEmail} onChange={handleChange} type="email" placeholder="support@doctorssuite.com" />
            <Input label="Support phone" name="supportPhone" value={form.supportPhone} onChange={handleChange} type="tel" placeholder="+91 98765 43210" />
            <Input label="Address" name="address" value={form.address} onChange={handleChange} placeholder="123 Main Street, City" />
            <Input label="Timezone" name="timezone" value={form.timezone} onChange={handleChange} options={TIMEZONES.map((zone) => ({ value: zone, label: zone }))} />
            <Input label="Language" name="language" value={form.language} onChange={handleChange} options={LANGUAGES} />
            <Input label="Currency" name="currency" value={form.currency} onChange={handleChange} options={CURRENCIES.map((code) => ({ value: code, label: code }))} />
          </div>
        )}

        {activeTab === "branding" && (
          <div className="space-y-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex h-20 w-32 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                {form.logoUrl ? (
                  <img src={form.logoUrl} alt="Logo preview" className="max-h-full max-w-full object-contain" />
                ) : (
                  <span className="px-2 text-center text-xs text-slate-400">Logo preview</span>
                )}
              </div>
              <div className="flex-1 grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input label="Logo URL" name="logoUrl" value={form.logoUrl} onChange={handleChange} type="url" placeholder="https://.../logo.png" />
                <Input label="Favicon URL" name="faviconUrl" value={form.faviconUrl} onChange={handleChange} type="url" placeholder="https://.../favicon.ico" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <ColorField value={form.primaryColor} onChange={handleChange} />
              <Input label="Footer text" name="footerText" value={form.footerText} onChange={handleChange} placeholder="© Doctors Suite. All rights reserved." />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Social links</p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Input label="Facebook" name="facebookUrl" value={form.facebookUrl} onChange={handleChange} type="url" placeholder="https://facebook.com/..." />
                <Input label="Twitter / X" name="twitterUrl" value={form.twitterUrl} onChange={handleChange} type="url" placeholder="https://x.com/..." />
                <Input label="Instagram" name="instagramUrl" value={form.instagramUrl} onChange={handleChange} type="url" placeholder="https://instagram.com/..." />
                <Input label="LinkedIn" name="linkedinUrl" value={form.linkedinUrl} onChange={handleChange} type="url" placeholder="https://linkedin.com/company/..." />
              </div>
            </div>
          </div>
        )}

        {activeTab === "booking" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Input label="Slot duration (minutes)" name="slotDuration" value={form.slotDuration} onChange={handleChange} type="number" min={5} max={240} step={5} />
              <Input label="Book up to (days ahead)" name="maxAdvanceDays" value={form.maxAdvanceDays} onChange={handleChange} type="number" min={1} max={365} />
              <Input label="Cancellation window (hours)" name="cancellationWindowHours" value={form.cancellationWindowHours} onChange={handleChange} type="number" min={0} max={168} hint="0 means patients can cancel any time." />
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Toggle label="Auto-confirm appointments" hint="Skip manual approval for new bookings." name="autoConfirmAppointments" checked={form.autoConfirmAppointments} onChange={handleChange} />
              <Toggle label="Allow patient cancellations" hint="Patients can cancel from their dashboard." name="allowCancellation" checked={form.allowCancellation} onChange={handleChange} />
              <Toggle label="Allow guest booking" hint="Let visitors book without creating an account." name="allowGuestBooking" checked={form.allowGuestBooking} onChange={handleChange} />
            </div>
          </div>
        )}

        {activeTab === "notifications" && (
          <div className="space-y-5">
            <Toggle label="Enable notifications" hint="Master switch for all platform notifications." name="notificationEnabled" checked={form.notificationEnabled} onChange={handleChange} />
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Toggle label="Email notifications" hint="Send booking and account emails." name="emailNotifications" checked={form.emailNotifications} onChange={handleChange} />
              <Toggle label="SMS notifications" hint="Send text message reminders." name="smsNotifications" checked={form.smsNotifications} onChange={handleChange} />
              <Toggle label="Appointment reminders" hint="Remind patients before their visit." name="appointmentReminders" checked={form.appointmentReminders} onChange={handleChange} />
              <Toggle label="New user alerts" hint="Notify admins when a user registers." name="newUserAlerts" checked={form.newUserAlerts} onChange={handleChange} />
              <Toggle label="Daily digest" hint="Email a daily summary to admins." name="dailyDigest" checked={form.dailyDigest} onChange={handleChange} />
            </div>
            <div className="max-w-xs">
              <Input label="Reminder lead time (hours)" name="reminderLeadHours" value={form.reminderLeadHours} onChange={handleChange} type="number" min={0} max={168} hint="How long before an appointment to send the reminder." />
            </div>
          </div>
        )}

        {activeTab === "payments" && (
          <div className="space-y-5">
            <Toggle label="Enable payments" hint="Allow appointments to be paid for online." name="paymentsEnabled" checked={form.paymentsEnabled} onChange={handleChange} />
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Toggle label="Online payments" hint="Accept card, UPI and wallet payments." name="onlinePayments" checked={form.onlinePayments} onChange={handleChange} />
              <Toggle label="Require prepayment" hint="Patients must pay before an appointment is confirmed." name="requirePrepayment" checked={form.requirePrepayment} onChange={handleChange} />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Input label="Tax (%)" name="taxPercent" value={form.taxPercent} onChange={handleChange} type="number" min={0} max={100} step={0.5} />
              <Input label="Invoice prefix" name="invoicePrefix" value={form.invoicePrefix} onChange={handleChange} placeholder="INV" />
              <Input label="Payment gateway" name="paymentGateway" value={form.paymentGateway} onChange={handleChange} options={GATEWAYS} />
            </div>
          </div>
        )}

        {activeTab === "security" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Toggle label="Require two-factor authentication" hint="Ask admins for a second verification step." name="twoFactorRequired" checked={form.twoFactorRequired} onChange={handleChange} />
              <Toggle label="Enforce strong passwords" hint="Require mixed case, numbers and symbols." name="enforceStrongPasswords" checked={form.enforceStrongPasswords} onChange={handleChange} />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Input label="Session timeout (minutes)" name="sessionTimeoutMinutes" value={form.sessionTimeoutMinutes} onChange={handleChange} type="number" min={5} max={1440} />
              <Input label="Minimum password length" name="passwordMinLength" value={form.passwordMinLength} onChange={handleChange} type="number" min={6} max={64} />
              <Input label="Max login attempts" name="maxLoginAttempts" value={form.maxLoginAttempts} onChange={handleChange} type="number" min={1} max={20} hint="Lock the account after this many failed tries." />
            </div>
          </div>
        )}

        {activeTab === "system" && (
          <div className="space-y-5">
            {form.maintenanceMode && (
              <div className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
                <FaExclamationTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>Maintenance mode is on. Patients will see the maintenance message instead of the booking flow.</span>
              </div>
            )}
            <Toggle label="Maintenance mode" hint="Temporarily close the public site for maintenance." name="maintenanceMode" checked={form.maintenanceMode} onChange={handleChange} danger />
            <Input label="Maintenance message" name="maintenanceMessage" value={form.maintenanceMessage} onChange={handleChange} type="textarea" />
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <Toggle label="Allow registrations" hint="Let new patients create accounts." name="allowRegistrations" checked={form.allowRegistrations} onChange={handleChange} />
              <Toggle label="Show announcement banner" hint="Display a notice at the top of the site." name="announcementEnabled" checked={form.announcementEnabled} onChange={handleChange} />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Input label="Default user role" name="defaultUserRole" value={form.defaultUserRole} onChange={handleChange} options={USER_ROLES} hint="Role assigned to newly registered users." />
              <Input label="Analytics ID" name="analyticsId" value={form.analyticsId} onChange={handleChange} placeholder="G-XXXXXXXXXX" hint="Google Analytics or similar tracking ID." />
            </div>
            <Input label="Announcement banner text" name="announcementBanner" value={form.announcementBanner} onChange={handleChange} placeholder="Holiday hours: closed on 25 December" />
          </div>
        )}
      </div>
    </div>
  );
};

export default Settings;
