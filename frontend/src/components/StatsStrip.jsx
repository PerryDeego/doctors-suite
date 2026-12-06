import React, { useContext } from "react";
import { AppContext } from "../context/AppContext";
import { Link } from "react-router-dom";

const StatsStrip = () => {
  const { doctors = [], specialties = [] } = useContext(AppContext);
  const availableCount = doctors.filter((d) => d.available).length;

  const stats = [
    { value: `${doctors.length || 0}`, label: "Doctors" },
    { value: `${specialties.length || 0}`, label: "Specialities" },
    { value: `${availableCount || 0}`, label: "Available now" },
    { value: "24/7", label: "Online booking" },
  ];

  return (
    <section className="py-8 border-b border-slate-200">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 items-start">
        {stats.map((s) => (
          <div key={s.label} className="text-center md:text-left">
            <p className="text-2xl sm:text-3xl font-bold text-slate-900">{s.value}</p>
            <p className="text-sm text-slate-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <Link to="/doctors" onClick={() => window.scrollTo(0,0)} className="text-primary font-medium hover:underline">Find a doctor</Link>
        <Link to="/contact" onClick={() => window.scrollTo(0,0)} className="text-slate-600 hover:text-primary">Contact support</Link>
        <span className="text-slate-500">Insurance & receipts supported</span>
      </div>
    </section>
  );
};

export default StatsStrip;
