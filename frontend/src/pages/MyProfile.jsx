import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaCalendarAlt } from "react-icons/fa";

const MyProfile = () => {
  const { userData, setUserData, token, backendURL, loadUserProfile, assets } = useContext(AppContext);
  const [isEdit, setIsEdit] = useState(false);
  const [image, setImage] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(null);

  useEffect(() => {
    if (userData) {
      setForm({
        name: userData.name || "",
        phone: userData.phone || "",
        address: {
          line1: userData.address?.line1 || "",
          line2: userData.address?.line2 || "",
          city: userData.address?.city || "",
          state: userData.address?.state || "",
          zipcode: userData.address?.zipcode || "",
        },
        gender: userData.gender || "Not Selected",
        dob: userData.dob || "",
        image: userData.image || "",
        email: userData.email || "",
      });
    }
  }, [userData]);

  const handleSave = async () => {
    if (!token) return toast.info("Please log in.");
    try {
      setSaving(true);
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("phone", form.phone || "");
      fd.append("dob", form.dob || "");
      fd.append("gender", form.gender || "Not Selected");
      fd.append("address", JSON.stringify(form.address || {}));
      if (image) fd.append("image", image);

      const { data } = await axios.post(`${backendURL}/api/user/update-profile`, fd, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data.success) {
        toast.success(data.message || "Profile updated.");
        setUserData(data.user);
        setIsEdit(false);
        setImage(null);
        await loadUserProfile();
      } else {
        toast.error(data.message || "Unable to update profile.");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (!token) {
    return <div className="py-16 text-center text-slate-600">Please log in to view your profile.</div>;
  }
  if (!form) {
    return <div className="py-16 text-center text-slate-600">Loading profile...</div>;
  }

  return (
    <div className="py-10">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">My profile</h2>
        <p className="text-slate-500 mb-8">Manage your personal information and contact details.</p>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-center gap-6 mb-8">
            <div className="relative">
              <img
                src={image ? URL.createObjectURL(image) : (form.image || assets.profile_pic)}
                alt="Profile"
                className="w-28 h-28 rounded-full object-cover border-4 border-slate-100 bg-slate-100"
                onError={(e) => { e.currentTarget.src = assets.profile_pic; }}
              />
              {isEdit && (
                <label className="absolute bottom-0 right-0 bg-primary text-white text-xs px-2 py-1 rounded-full cursor-pointer shadow">
                  Change
                  <input type="file" accept="image/*" hidden onChange={(e) => setImage(e.target.files?.[0] || null)} />
                </label>
              )}
            </div>
            <div className="text-center sm:text-left">
              {isEdit ? (
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="text-2xl font-semibold text-slate-900 border-b border-slate-300 focus:outline-none focus:border-primary bg-transparent text-center sm:text-left"
                />
              ) : (
                <h3 className="text-2xl font-semibold text-slate-900">{form.name}</h3>
              )}
              <p className="text-slate-500 mt-1 flex items-center gap-2 justify-center sm:justify-start">
                <FaEnvelope className="text-slate-400" /> {form.email}
              </p>
            </div>
          </div>

          <hr className="my-6 border-slate-100" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="block">
              <span className="text-sm font-medium text-slate-700 flex items-center gap-2"><FaPhone className="text-slate-400" /> Phone</span>
              {isEdit ? (
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="mt-1 w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-primary"
                  placeholder="Phone number"
                />
              ) : (
                <p className="mt-1 text-slate-700">{form.phone || "Not provided"}</p>
              )}
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700 flex items-center gap-2"><FaCalendarAlt className="text-slate-400" /> Date of birth</span>
              {isEdit ? (
                <input
                  type="date"
                  value={form.dob ? String(form.dob).slice(0, 10) : ""}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  className="mt-1 w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-primary"
                />
              ) : (
                <p className="mt-1 text-slate-700">{form.dob ? new Date(form.dob).toLocaleDateString() : "Not provided"}</p>
              )}
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700 flex items-center gap-2"><FaUser className="text-slate-400" /> Gender</span>
              {isEdit ? (
                <select
                  value={form.gender || "Not Selected"}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="mt-1 w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-primary bg-white"
                >
                  <option value="Not Selected">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              ) : (
                <p className="mt-1 text-slate-700">{form.gender || "Not selected"}</p>
              )}
            </label>

            <div className="block sm:col-span-2">
              <span className="text-sm font-medium text-slate-700 flex items-center gap-2"><FaMapMarkerAlt className="text-slate-400" /> Address</span>
              {isEdit ? (
                <div className="mt-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="text" value={form.address.line1} onChange={(e) => setForm({ ...form, address: { ...form.address, line1: e.target.value } })} className="p-3 border border-slate-300 rounded-lg" placeholder="Address line 1" />
                  <input type="text" value={form.address.line2} onChange={(e) => setForm({ ...form, address: { ...form.address, line2: e.target.value } })} className="p-3 border border-slate-300 rounded-lg" placeholder="Address line 2" />
                  <input type="text" value={form.address.city || ""} onChange={(e) => setForm({ ...form, address: { ...form.address, city: e.target.value } })} className="p-3 border border-slate-300 rounded-lg" placeholder="City" />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="text" value={form.address.state || ""} onChange={(e) => setForm({ ...form, address: { ...form.address, state: e.target.value } })} className="p-3 border border-slate-300 rounded-lg" placeholder="State" />
                    <input type="text" value={form.address.zipcode || ""} onChange={(e) => setForm({ ...form, address: { ...form.address, zipcode: e.target.value } })} className="p-3 border border-slate-300 rounded-lg" placeholder="ZIP" />
                  </div>
                </div>
              ) : (
                <p className="mt-1 text-slate-700">
                  {[form.address.line1, form.address.line2, form.address.city, form.address.state, form.address.zipcode].filter(Boolean).join(", ") || "Not provided"}
                </p>
              )}
            </div>
          </div>

          <div className="mt-8 flex gap-3">
            {isEdit ? (
              <>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className={`px-6 py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-blue-700 transition ${saving ? "opacity-60 cursor-not-allowed" : ""}`}
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
                <button
                  onClick={() => { setIsEdit(false); setImage(null); setForm((f) => ({ ...f, name: userData.name, phone: userData.phone || "", dob: userData.dob || "", gender: userData.gender || "Not Selected", address: { line1: userData.address?.line1 || "", line2: userData.address?.line2 || "", city: userData.address?.city || "", state: userData.address?.state || "", zipcode: userData.address?.zipcode || "" }, image: userData.image || "" })); }}
                  className="px-6 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEdit(true)}
                className="px-6 py-2.5 border border-primary text-primary rounded-lg font-medium hover:bg-blue-50 transition"
              >
                Edit profile
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyProfile;
