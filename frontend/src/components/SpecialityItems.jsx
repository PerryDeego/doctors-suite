import React, { useContext } from "react";
import { AppContext } from "../context/AppContext";
import { Link } from "react-router-dom";

const SpecialityItems = () => {
  const { specialityData } = useContext(AppContext) || { specialityData: [] };
  const handleScrollToTop = () => window.scrollTo(0, 0);

  return (
    <div className="flex flex-col items-center gap-4 py-16 text-slate-800" id="speciality">
      <h2 className="text-3xl font-semibold">Find by speciality</h2>
      <p className="sm:w-1/2 text-center text-sm text-slate-500">
        Browse our list of trusted specialists and book your appointment hassle-free.
      </p>

      <div className="flex sm:justify-center gap-4 pt-5 w-full overflow-x-auto">
        {Array.isArray(specialityData) && specialityData.length > 0 ? (
          specialityData.map((item) => (
            <Link
              className="flex flex-col items-center text-sm cursor-pointer flex-shrink-0 hover:-translate-y-2 transition-all duration-300"
              key={item.speciality}
              to={`/doctors/${encodeURIComponent(item.speciality)}`}
              onClick={handleScrollToTop}
            >
              <img className="w-16 sm:w-24 mb-3" src={item.image} alt={item.speciality} />
              <p className="text-slate-700 hover:text-primary">{item.speciality}</p>
            </Link>
          ))
        ) : (
          <p className="text-lg text-center font-medium text-primary">No specialities available at the moment.</p>
        )}
      </div>
    </div>
  );
};

export default SpecialityItems;
