import React, { useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";

const DoctorsDivision = ({ speciality, docId }) => {
  const { doctors } = useContext(AppContext);
  const navigate = useNavigate();

  const related = useMemo(() => {
    if (!doctors?.length || !speciality) return [];
    return doctors.filter((doc) => doc.speciality === speciality && doc._id !== docId).slice(0, 5);
  }, [doctors, speciality, docId]);

  if (related.length === 0) return null;

  return (
    <div className="flex flex-col items-center gap-4 my-16 text-slate-900">
      <h2 className="text-2xl sm:text-3xl font-semibold text-center">Related specialists</h2>
      <p className="sm:w-2/3 text-center text-sm text-slate-500">
        More trusted {speciality?.toLowerCase()}s you can book.
      </p>

      <div className="w-full grid grid-cols-auto gap-4 pt-5">
        {related.map((item) => (
          <button
            key={item._id}
            className="text-left border border-slate-200 rounded-2xl overflow-hidden bg-white hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
            onClick={() => { navigate(`/appointment/${item._id}`); window.scrollTo(0, 0); }}
          >
            <img className="w-full h-48 object-cover object-top bg-blue-50" src={item.image} alt={`Doctor ${item.name}`} loading="lazy" />
            <div className="p-4">
              <div className={`flex items-center gap-2 text-sm ${item.available ? "text-green-600" : "text-slate-400"}`}>
                <span className={`w-2 h-2 rounded-full ${item.available ? "bg-green-500" : "bg-slate-300"}`}></span>
                <p>{item.available ? "Available" : "Unavailable"}</p>
              </div>
              <h3 className="text-lg font-semibold text-slate-800 truncate mt-2">{item.name}</h3>
              <p className="text-sm text-slate-500 truncate">{item.speciality}</p>
            </div>
          </button>
        ))}
      </div>

      <button
        className="bg-blue-50 text-slate-700 px-10 py-3 rounded-full mt-6 hover:bg-primary hover:text-white transition-colors duration-300"
        onClick={() => { navigate("/doctors"); window.scrollTo(0, 0); }}
      >
        View all doctors
      </button>
    </div>
  );
};

export default DoctorsDivision;
