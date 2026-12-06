import React, { useContext, useState } from "react";
import { AdminContext } from "../context/AdminContext";
import { DoctorContext } from "../context/DoctorContext";
import { NavLink, useNavigate } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";

const Navbar = () => {
  const { accessToken, assets, setAccessToken, portalRole } = useContext(AdminContext);
  const { dToken, setDToken, doctorProfile } = useContext(DoctorContext);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const isDoctor = !!dToken;
  const logout = () => { if (isDoctor) { setDToken(""); } else { setAccessToken(""); } navigate("/"); };
  const linkClass = ({ isActive }) => `block px-3 py-2 rounded ${isActive ? "bg-blue-50 text-primary" : "text-slate-700 hover:bg-slate-50"}`;

  return (
    <div className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="flex justify-between items-center px-4 sm:px-8 py-3">
        <div className="flex items-center gap-3">
          <button className="md:hidden p-2 text-slate-600" onClick={() => setOpen((p) => !p)} aria-label="Menu">
            {open ? <FaTimes /> : <FaBars />}
          </button>
          <img className="w-32 sm:w-40 cursor-pointer" src={assets.admin_logo || assets.logo} alt="Doctors Suite" onClick={() => navigate("/")} />
          <span className="border px-2.5 py-0.5 rounded-full border-slate-300 text-slate-600 text-xs">
            {isDoctor ? "Doctor" : (portalRole === "hr" ? "HR" : "Admin")}
          </span>
          {isDoctor && doctorProfile?.name && <span className="hidden sm:inline text-sm text-slate-500">Hi, {doctorProfile.name.split(" ")[0]}</span>}
        </div>
        {(accessToken || dToken) && (
          <button className="px-5 py-2 bg-primary text-white rounded-full hover:bg-blue-700 transition text-sm font-medium" onClick={logout}>
            Logout
          </button>
        )}
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-100 px-4 py-3 space-y-1 bg-white">
          {isDoctor ? (
            <>
              <NavLink to="/doctor-dashboard" className={linkClass} onClick={() => setOpen(false)}>Dashboard</NavLink>
              <NavLink to="/doctor-appointments" className={linkClass} onClick={() => setOpen(false)}>Appointments</NavLink>
              <NavLink to="/doctor-chat" className={linkClass} onClick={() => setOpen(false)}>Messages</NavLink>
              <NavLink to="/doctor-profile" className={linkClass} onClick={() => setOpen(false)}>Profile</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/admin-dashboard" className={linkClass} onClick={() => setOpen(false)}>Dashboard</NavLink>
              <NavLink to="/finance" className={linkClass} onClick={() => setOpen(false)}>Finance & HR</NavLink>
              <NavLink to="/show-appointments" className={linkClass} onClick={() => setOpen(false)}>Appointments</NavLink>
              <NavLink to="/add-doctor" className={linkClass} onClick={() => setOpen(false)}>Add doctor</NavLink>
              <NavLink to="/doctor-list" className={linkClass} onClick={() => setOpen(false)}>Doctors</NavLink>
              <NavLink to="/patients" className={linkClass} onClick={() => setOpen(false)}>Users & Roles</NavLink>
              <NavLink to="/settings" className={linkClass} onClick={() => setOpen(false)}>Settings</NavLink>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default Navbar;
