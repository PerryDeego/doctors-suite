import React, { useContext, useMemo, useState } from "react";
import { AppContext } from "../context/AppContext";
import { Link } from "react-router-dom";

const Services = () => {
  const { specialityData = [] } = useContext(AppContext) || {};
  const [showAll, setShowAll] = useState(false);

  const featured = useMemo(() => {
    const preferred = [
      "General physician",
      "Dermatologist",
      "Gynecologist",
      "Pediatricians",
      "Cardiologist",
      "Neurologist",
      "Gastroenterologist",
      "Orthopedic Surgeon",
    ];
    const byName = new Map(specialityData.map((s) => [s.speciality, s]));
    const picked = preferred.map((name) => byName.get(name)).filter(Boolean);
    for (const s of specialityData) {
      if (picked.length >= 8) break;
      if (!picked.find((p) => p.speciality === s.speciality)) picked.push(s);
    }
    return picked;
  }, [specialityData]);

  const visible = showAll ? specialityData : featured;

  return (
    <section className="py-14" id="speciality">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
        <div className="max-w-2xl">
          <p className="text-sm text-primary font-medium uppercase tracking-wide">Our services</p>
          <h2 className="text-3xl font-bold text-slate-900 mt-2">Care across key specialities</h2>
          <p className="text-slate-600 mt-3">
            Find the right specialist for your needs and book an appointment with confidence.
          </p>
        </div>
        <Link
          to="/doctors"
          onClick={() => window.scrollTo(0, 0)}
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium w-fit"
        >
          View all doctors
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-2">
        {visible.length > 0 ? (
          visible.map((item) => (
            <Link
              key={item.speciality}
              to={`/doctors/${encodeURIComponent(item.speciality)}`}
              onClick={() => window.scrollTo(0, 0)}
              className="group flex items-start gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors"
            >
              <div className="w-11 h-11 flex-shrink-0 flex items-center justify-center bg-blue-50 rounded-xl group-hover:bg-blue-100 transition-colors">
                <img className="w-6 h-6 object-contain" src={item.image} alt="" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">{item.speciality}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-5 overflow-hidden" style={{display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical'}}>
                  {item.description}
                </p>
              </div>
            </Link>
          ))
        ) : (
          <p className="text-slate-500 col-span-full">No specialities available at the moment.</p>
        )}
      </div>

      {specialityData.length > 8 && (
        <div className="mt-6">
          <button
            onClick={() => setShowAll((p) => !p)}
            className="text-sm text-primary font-medium hover:underline"
          >
            {showAll ? "Show fewer specialities" : `Show all ${specialityData.length} specialities`}
          </button>
        </div>
      )}
    </section>
  );
};

export default Services;
