import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AdminContext } from "../../context/AdminContext";
import { toast } from "react-toastify";

const Settings = () => {
  const [settings, setSettings] = useState({ appTitle: "", adminEmail: "", notificationEnabled: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { accessToken, backendURL, endpoint } = useContext(AdminContext);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data } = await axios.get(`${backendURL}${endpoint}/settings`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (data.success && data.settings) {
          setSettings({
            appTitle: data.settings.appTitle || "",
            adminEmail: data.settings.adminEmail || "",
            notificationEnabled: !!data.settings.notificationEnabled,
          });
        }
      } catch (err) {
        toast.error(err?.response?.data?.message || "Failed to load settings.");
      } finally {
        setLoading(false);
      }
    };
    if (accessToken) fetchSettings();
  }, [accessToken, backendURL, endpoint]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const { data } = await axios.put(`${backendURL}${endpoint}/update-settings`, settings, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (data.success) toast.success(data.message || "Settings saved.");
      else toast.error(data.message || "Unable to save settings.");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="m-5 text-slate-500">Loading settings...</div>;

  return (
    <div className="m-5 max-w-xl">
      <h1 className="text-2xl font-semibold text-slate-900 mb-6">Settings</h1>
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
        <label className="block">
          <span className="text-sm font-medium text-slate-700">App title</span>
          <input
            type="text"
            name="appTitle"
            value={settings.appTitle}
            onChange={handleChange}
            required
            className="mt-1 w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-primary"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Admin email</span>
          <input
            type="email"
            name="adminEmail"
            value={settings.adminEmail}
            onChange={handleChange}
            className="mt-1 w-full p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-primary"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" name="notificationEnabled" checked={settings.notificationEnabled} onChange={handleChange} className="h-4 w-4" />
          Enable notifications
        </label>
        <button type="submit" disabled={saving} className={`px-6 py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-blue-700 transition ${saving ? "opacity-60 cursor-not-allowed" : ""}`}>
          {saving ? "Saving..." : "Save settings"}
        </button>
      </form>
    </div>
  );
};

export default Settings;
