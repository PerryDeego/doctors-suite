import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";

const TopSpecialist = () => {
  const navigate = useNavigate();
  const { doctors, loadingDoctors } = useContext(AppContext);

  const handleDoctorClick = (id) => {
    navigate(`/appointment/${id}`);
    window.scrollTo(0, 0);
  };

  return (
    <section className="py-14 border-t border-slate-200">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-primary font-medium uppercase tracking-wide">Top specialists</p>
          <h2 className="text-3xl font-bold text-slate-900 mt-2">Book with trusted doctors</h2>
          <p className="text-slate-600 mt-3 max-w-2xl">
            Browse real doctor profiles, check availability, and book an appointment in a few clicks.
          </p>
        </div>
        <button
          className="px-5 py-2.5 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium w-fit"
          onClick={() => { navigate("/doctors"); window.scrollTo(0, 0); }}
        >
          View all doctors
        </button>
      </div>

      {loadingDoctors ? (
        <p className="text-slate-500 py-10">Loading doctors...</p>
      ) : doctors.length === 0 ? (
        <p className="text-slate-700 py-8">No doctors available at the moment. Please check back soon.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {doctors.slice(0, 8).map((item) => (
            <button
              key={item._id}
              className="text-left border border-slate-200 rounded-2xl overflow-hidden bg-white hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
              onClick={() => handleDoctorClick(item._id)}
            >
              <img className="w-full h-52 object-cover object-top bg-blue-50" src={item.image} alt={`Doctor ${item.name}`} loading="lazy" />
              <div className="p-4">
                <div className={`flex items-center gap-2 text-sm ${item.available ? "text-green-600" : "text-slate-400"}`}>
                  <span className={`w-2 h-2 rounded-full ${item.available ? "bg-green-500" : "bg-slate-300"}`}></span>
                  <p>{item.available ? "Available" : "Unavailable"}</p>
                </div>
                <h3 className="text-base font-semibold text-slate-800 truncate mt-2">{item.name}</h3>
                <p className="text-sm text-slate-500 truncate">{item.speciality}</p>
                <p className="text-xs text-slate-400 mt-1 truncate">{item.degree || "Doctor profile"}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
};

export default TopSpecialist;
