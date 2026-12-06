import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { DoctorContext } from "../../context/DoctorContext";

const DoctorProfile = () => {
  const { doctorProfile, dToken, backendURL, getDoctorProfile } = useContext(DoctorContext);
  const [form, setForm] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (doctorProfile) {
      setForm({
        about: doctorProfile.about || "",
        fees: doctorProfile.fees || 0,
        available: !!doctorProfile.available,
        address: {
          line1: doctorProfile.address?.line1 || "",
          line2: doctorProfile.address?.line2 || "",
          city: doctorProfile.address?.city || "",
          state: doctorProfile.address?.state || "",
          zipcode: doctorProfile.address?.zipcode || "",
        },
      });
    }
  }, [doctorProfile]);

  useEffect(() => {
    return () => { if (imagePreview) URL.revokeObjectURL(imagePreview); };
  }, [imagePreview]);

  const onImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { toast.error("Please select an image file."); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error("Image must be 5MB or less."); return; }
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const save = async () => {
    try {
      setSaving(true);
      const fd = new FormData();
      fd.append("about", form.about || "");
      fd.append("fees", String(form.fees ?? ""));
      fd.append("available", String(!!form.available));
      fd.append("address", JSON.stringify(form.address || {}));
      if (imageFile) fd.append("image", imageFile);

      const { data } = await axios.post(`${backendURL}/api/doctor/update-profile`, fd, {
        headers: { Authorization: `Bearer ${dToken}` }, // axios sets multipart boundary
      });
      if (data.success) {
        toast.success(data.message || "Profile updated.");
        setImageFile(null);
        if (imagePreview) { URL.revokeObjectURL(imagePreview); setImagePreview(""); }
        getDoctorProfile();
      } else {
        toast.error(data.message || "Unable to update.");
      }
    } catch (e) {
      toast.error(e?.response?.data?.message || "Unable to update.");
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <div className="m-5 text-slate-500">Loading profile...</div>;

  return (
    <div className="m-1 sm:m-2 max-w-3xl">
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">My profile</h1>
      <p className="text-slate-500 text-sm mb-6">Update your profile photo, availability, and public details.</p>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
          <div className="relative w-24 h-24 shrink-0">
            <img
              src={imagePreview || doctorProfile?.image}
              alt={doctorProfile?.name}
              className="w-24 h-24 rounded-xl object-cover object-top bg-blue-50 border border-slate-200"
            />
            <label className="absolute -bottom-2 -right-2 bg-white border border-slate-300 text-slate-700 text-xs px-2 py-1 rounded-md shadow-sm cursor-pointer hover:bg-slate-50">
              Change
              <input type="file" accept="image/*" className="hidden" onChange={onImageChange} />
            </label>
          </div>
          <div className="min-w-0">
            <p className="text-xl font-semibold text-slate-900">{doctorProfile?.name}</p>
            <p className="text-slate-500 text-sm">{doctorProfile?.degree} · {doctorProfile?.speciality}</p>
            <p className="text-slate-500 text-sm truncate">{doctorProfile?.email}</p>
            <p className="text-xs text-slate-400 mt-2">
              {imageFile ? `Selected: ${imageFile.name}` : "JPG/PNG/WebP, up to 5MB."}
            </p>
            {imageFile && (
              <button
                type="button"
                onClick={() => { if (imagePreview) URL.revokeObjectURL(imagePreview); setImagePreview(""); setImageFile(null); }}
                className="text-xs text-red-600 hover:underline mt-1"
              >
                Remove selected photo
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Consultation fee (USD)</span>
            <input type="number" min="0" value={form.fees} onChange={(e)=>setForm({...form, fees: e.target.value})} className="mt-1 w-full p-2.5 border border-slate-300 rounded-lg" />
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700 mt-6">
            <input type="checkbox" checked={form.available} onChange={(e)=>setForm({...form, available: e.target.checked})} />
            Available for booking
          </label>
          <label className="block sm:col-span-2">
            <span className="text-sm font-medium text-slate-700">About</span>
            <textarea rows={4} value={form.about} onChange={(e)=>setForm({...form, about: e.target.value})} className="mt-1 w-full p-2.5 border border-slate-300 rounded-lg" />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Address line 1</span>
            <input value={form.address.line1} onChange={(e)=>setForm({...form, address:{...form.address, line1:e.target.value}})} className="mt-1 w-full p-2.5 border border-slate-300 rounded-lg" />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Address line 2</span>
            <input value={form.address.line2} onChange={(e)=>setForm({...form, address:{...form.address, line2:e.target.value}})} className="mt-1 w-full p-2.5 border border-slate-300 rounded-lg" />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">City</span>
            <input value={form.address.city} onChange={(e)=>setForm({...form, address:{...form.address, city:e.target.value}})} className="mt-1 w-full p-2.5 border border-slate-300 rounded-lg" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">State</span>
              <input value={form.address.state} onChange={(e)=>setForm({...form, address:{...form.address, state:e.target.value}})} className="mt-1 w-full p-2.5 border border-slate-300 rounded-lg" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Zip</span>
              <input value={form.address.zipcode} onChange={(e)=>setForm({...form, address:{...form.address, zipcode:e.target.value}})} className="mt-1 w-full p-2.5 border border-slate-300 rounded-lg" />
            </label>
          </div>
        </div>

        <button onClick={save} disabled={saving} className={`mt-6 px-6 py-2.5 bg-primary text-white rounded-lg font-medium hover:bg-blue-700 ${saving ? "opacity-60 cursor-not-allowed" : ""}`}>
          {saving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </div>
  );
};

export default DoctorProfile;
