import React, { useContext, useEffect, useMemo, useState } from "react";
import { AdminContext } from "../../context/AdminContext";
import { assets } from "../../assets/assets_frontend/assets";
import { toast } from "react-toastify";

const DoctorList = () => {
  const { accessToken, changeDoctorAvailability, doctors, getDoctorList } = useContext(AdminContext);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [speciality, setSpeciality] = useState("all");
  const [availability, setAvailability] = useState("all");

  useEffect(() => {
    const fetchDoctors = async () => {
      if (!accessToken) return;
      try {
        setLoading(true);
        await getDoctorList();
      } catch (error) {
        toast.error("Failed to fetch doctor list");
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, [accessToken, getDoctorList]);

  const specialities = useMemo(() => ["all", ...Array.from(new Set(doctors.map((d) => d.speciality).filter(Boolean)))], [doctors]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return doctors.filter((d) => {
      if (speciality !== "all" && d.speciality !== speciality) return false;
      if (availability === "available" && !d.available) return false;
      if (availability === "unavailable" && d.available) return false;
      if (!q) return true;
      return [d.name, d.email, d.speciality, d.degree].some((v) => String(v || "").toLowerCase().includes(q));
    });
  }, [doctors, query, speciality, availability]);

  return (
    <div className="m-1 sm:m-2">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Doctors</h1>
          <p className="text-slate-500 text-sm mt-1">Manage doctor profiles and availability.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, email, speciality..." className="w-full sm:w-64 p-2.5 border border-slate-300 rounded-lg text-sm" />
          <select value={speciality} onChange={(e) => setSpeciality(e.target.value)} className="p-2.5 border border-slate-300 rounded-lg text-sm bg-white">
            {specialities.map((s) => <option key={s} value={s}>{s === "all" ? "All specialities" : s}</option>)}
          </select>
          <select value={availability} onChange={(e) => setAvailability(e.target.value)} className="p-2.5 border border-slate-300 rounded-lg text-sm bg-white">
            <option value="all">All availability</option>
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">No doctors found.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-md transition" key={item._id}>
              <img
                src={item.image || assets.profile_pic}
                alt={item.name}
                loading="lazy"
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = assets.profile_pic; }}
                className="w-full h-48 object-cover object-top bg-blue-50"
              />
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900 leading-tight">{item.name}</p>
                    <p className="text-sm text-slate-500">{item.speciality}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${item.available ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                    {item.available ? "Available" : "Off"}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-2">{item.degree}</p>
                <p className="text-sm text-slate-600 mt-1">${item.fees} · {item.experience}</p>
                <p className="text-xs text-slate-500 mt-2 truncate">{item.address?.city ? `${item.address.city}${item.address?.state ? `, ${item.address.state}` : ""}` : "No location"}</p>
                <label className="mt-4 flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
                  <input type="checkbox" checked={!!item.available} onChange={() => changeDoctorAvailability(item._id)} />
                  <span>Available for booking</span>
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="text-xs text-slate-400 mt-3">Showing {filtered.length} of {doctors.length} doctors.</p>
    </div>
  );
};

export default DoctorList;
