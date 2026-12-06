import React, { useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AppContext } from "../context/AppContext";

const Doctors = () => {
  const { speciality } = useParams();
  const { doctors, specialties, specialityData, loadingDoctors } = useContext(AppContext);
  const [showFilter, setShowFilter] = useState(false);
  const [query, setQuery] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sortBy, setSortBy] = useState("recommended");
  const navigate = useNavigate();

  const [selectedSpecialty, setSelectedSpecialty] = useState(speciality || null);

  useEffect(() => {
    setSelectedSpecialty(speciality || null);
  }, [speciality]);

  const selectedInfo = useMemo(
    () => specialityData?.find((s) => s.speciality === selectedSpecialty) || null,
    [specialityData, selectedSpecialty]
  );

  const filteredDoctors = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = doctors.filter((doc) => {
      const matchesSpeciality = !selectedSpecialty || doc.speciality === selectedSpecialty;
      const matchesQuery =
        !q ||
        [doc.name, doc.speciality, doc.degree, doc.about].some((v) =>
          String(v || "").toLowerCase().includes(q)
        );
      const matchesAvailability = !availableOnly || !!doc.available;
      return matchesSpeciality && matchesQuery && matchesAvailability;
    });

    const expNum = (v) => {
      const m = String(v || "").match(/(\d+)/);
      return m ? Number(m[1]) : 0;
    };

    list.sort((a, b) => {
      if (sortBy === "fee_low") return Number(a.fees || 0) - Number(b.fees || 0);
      if (sortBy === "fee_high") return Number(b.fees || 0) - Number(a.fees || 0);
      if (sortBy === "experience") return expNum(b.experience) - expNum(a.experience);
      if (sortBy === "name") return String(a.name || "").localeCompare(String(b.name || ""));
      // recommended: available first, then name
      if (!!a.available !== !!b.available) return a.available ? -1 : 1;
      return String(a.name || "").localeCompare(String(b.name || ""));
    });

    return list;
  }, [doctors, selectedSpecialty, query, availableOnly, sortBy]);

  const handleSpecialtyClick = (spec) => {
    if (selectedSpecialty === spec) {
      setSelectedSpecialty(null);
      navigate("/doctors");
    } else {
      setSelectedSpecialty(spec);
      navigate(`/doctors/${encodeURIComponent(spec)}`);
    }
  };

  const clearFilters = () => {
    setSelectedSpecialty(null);
    setQuery("");
    setAvailableOnly(false);
    setSortBy("recommended");
    navigate("/doctors");
  };

  const hasActiveFilters = !!selectedSpecialty || !!query.trim() || availableOnly || sortBy !== "recommended";

  return (
    <div className="py-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <p className="text-sm text-primary font-medium uppercase tracking-wide">Book an appointment</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-2">
            {selectedSpecialty ? selectedSpecialty : "Find a specialist"}
          </h1>
          <p className="text-slate-500 mt-2 max-w-2xl">
            {selectedInfo?.description ||
              "Browse trusted doctors by speciality, compare profiles, and book a time that works for you."}
          </p>
        </div>
        <div className="w-full md:w-80">
          <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="doctor-search">Search doctors</label>
          <input
            id="doctor-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, degree, or keyword..."
            className="w-full p-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-primary"
          />
        </div>
      </div>

      {selectedSpecialty && (
        <div className="mt-5 bg-blue-50 border border-blue-100 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="font-medium text-slate-900">Looking for a {selectedSpecialty.toLowerCase()}?</p>
            <p className="text-sm text-slate-600 mt-1">
              Compare available doctors, check fees and experience, then choose a slot that fits your schedule.
            </p>
          </div>
          <button onClick={clearFilters} className="text-sm text-primary font-medium hover:underline self-start sm:self-auto">
            View all specialities
          </button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6 mt-8">
        <aside className="lg:w-72 flex-shrink-0">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 lg:sticky lg:top-4">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div>
                <p className="font-semibold text-slate-900">Filters</p>
                <p className="text-xs text-slate-500">Narrow down by care needs</p>
              </div>
              <button
                className={`lg:hidden border rounded-lg px-3 py-2 text-sm ${showFilter ? "bg-primary text-white border-primary" : "border-slate-300 text-slate-700"}`}
                onClick={() => setShowFilter((p) => !p)}
              >
                {showFilter ? "Hide" : "Show"}
              </button>
            </div>

            <div className={`${showFilter ? "flex" : "hidden"} lg:flex flex-col gap-4`}>
              <div>
                <p className="text-sm font-medium text-slate-700 mb-2">Availability</p>
                <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                  <input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} className="rounded border-slate-300" />
                  Available doctors only
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2" htmlFor="sortBy">Sort by</label>
                <select id="sortBy" value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white">
                  <option value="recommended">Recommended</option>
                  <option value="fee_low">Fee: low to high</option>
                  <option value="fee_high">Fee: high to low</option>
                  <option value="experience">Most experience</option>
                  <option value="name">Name (A–Z)</option>
                </select>
              </div>

              <div>
                <p className="text-sm font-medium text-slate-700 mb-2">Speciality</p>
                <div className="flex flex-col gap-2 max-h-[420px] overflow-auto pr-1">
                  <button
                    onClick={() => { setSelectedSpecialty(null); navigate("/doctors"); }}
                    className={`flex items-center justify-between gap-3 text-left px-4 py-2.5 rounded-lg border text-sm transition ${!selectedSpecialty ? "bg-blue-50 border-blue-300 text-primary font-medium" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}
                  >
                    <span>All specialities</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${!selectedSpecialty ? "bg-white text-primary" : "bg-slate-100 text-slate-500"}`}>{doctors.length}</span>
                  </button>
                  {specialties.map((spec) => {
                    const count = doctors.filter((d) => d.speciality === spec).length;
                    return (
                      <button
                        key={spec}
                        onClick={() => handleSpecialtyClick(spec)}
                        className={`flex items-center justify-between gap-3 text-left px-4 py-2.5 rounded-lg border text-sm transition ${selectedSpecialty === spec ? "bg-blue-50 border-blue-300 text-primary font-medium" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}
                      >
                        <span>{spec}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${selectedSpecialty === spec ? "bg-white text-primary" : "bg-slate-100 text-slate-500"}`}>{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {hasActiveFilters && (
                <button onClick={clearFilters} className="text-sm text-primary hover:underline text-left">
                  Clear all filters
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <p className="font-medium text-slate-900">Need help choosing?</p>
            <p className="text-sm text-slate-600 mt-1">Not sure which specialist is right for you? We can help.</p>
            <div className="mt-3 flex flex-col gap-2">
              <Link to="/chat" className="text-sm text-primary font-medium hover:underline">Chat with AI assistant →</Link>
              <Link to="/contact" className="text-sm text-slate-700 hover:text-primary">Contact support →</Link>
            </div>
          </div>
        </aside>

        <div className="flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <p className="text-sm text-slate-600">
              Showing <span className="font-medium text-slate-900">{filteredDoctors.length}</span>{" "}
              {filteredDoctors.length === 1 ? "doctor" : "doctors"}
              {selectedSpecialty ? <> in <span className="font-medium text-slate-900">{selectedSpecialty}</span></> : ""}
              {query.trim() ? <> for "<span className="font-medium text-slate-900">{query.trim()}</span>"</> : ""}
              {availableOnly ? <span className="text-slate-500"> (available only)</span> : ""}
            </p>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="text-sm text-primary hover:underline self-start">
                Clear filters
              </button>
            )}
          </div>

          {loadingDoctors ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-slate-500">Loading doctors...</div>
          ) : filteredDoctors.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredDoctors.map((item) => (
                <button
                  key={item._id}
                  className="text-left border border-slate-200 rounded-2xl overflow-hidden bg-white hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
                  onClick={() => navigate(`/appointment/${item._id}`)}
                >
                  <div className="relative">
                    <img className="bg-blue-50 w-full h-56 object-cover object-top" src={item.image} alt={`${item.name} - ${item.speciality}`} loading="lazy" onError={(e)=>{ e.currentTarget.onerror=null; e.currentTarget.style.objectFit='contain'; e.currentTarget.style.objectPosition='center'; e.currentTarget.style.padding='1.25rem'; }} />
                    <span className={`absolute top-3 left-3 text-xs px-2.5 py-1 rounded-full border ${item.available ? "bg-white/95 text-green-700 border-green-200" : "bg-white/95 text-slate-500 border-slate-200"}`}>
                      {item.available ? "Available" : "Unavailable"}
                    </span>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>{item.speciality}</span>
                      <span>{item.experience || ""}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mt-1.5 truncate">{item.name}</h3>
                    <p className="text-sm text-slate-500">{item.degree || "Medical Specialist"}</p>
                    <p className="text-sm text-slate-600 mt-3 overflow-hidden" style={{display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical'}}>
                      {item.about || "Trusted specialist providing quality care and patient-centered treatment."}
                    </p>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{item.fees ? `$${item.fees}` : "Contact for fee"}</p>
                        <p className="text-xs text-slate-400">{item.fees ? "Consultation fee" : "Pricing unavailable"}</p>
                      </div>
                      <span className="text-sm text-primary font-medium">View & book →</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
              <p className="text-slate-800 font-medium">
                No doctors found{selectedSpecialty ? ` for ${selectedSpecialty}` : ""}{query.trim() ? ` matching "${query.trim()}"` : ""}.
              </p>
              <p className="text-slate-500 text-sm mt-2 max-w-md mx-auto">
                Try clearing filters, searching a different name, or browsing all specialities. You can also contact support for help finding the right doctor.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="px-5 py-2.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-blue-700">
                    Clear filters
                  </button>
                )}
                <Link to="/contact" className="px-5 py-2.5 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50">
                  Contact support
                </Link>
              </div>
            </div>
          )}

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="font-medium text-slate-900">1. Choose a specialist</p>
              <p className="text-sm text-slate-500 mt-1">Filter by speciality, availability, and fee to find the right fit.</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="font-medium text-slate-900">2. Pick a time slot</p>
              <p className="text-sm text-slate-500 mt-1">Open a doctor profile and select an available appointment time.</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="font-medium text-slate-900">3. Manage it online</p>
              <p className="text-sm text-slate-500 mt-1">Track appointments, pay/confirm, and chat from your account.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Doctors;
