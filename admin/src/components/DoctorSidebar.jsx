import React, { useContext } from "react";
import { DoctorContext } from "../context/DoctorContext";
import { NavLink } from "react-router-dom";
import { FaTachometerAlt, FaCalendarCheck, FaComments, FaUser } from "react-icons/fa";

const DoctorSidebar = () => {
  const { dToken } = useContext(DoctorContext);
  if (!dToken) return null;
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition ${isActive ? "bg-blue-50 text-primary font-medium border border-blue-100" : "text-slate-700 hover:bg-slate-50"}`;
  return (
    <aside className="hidden md:block min-h-[calc(100vh-72px)] bg-white border-r border-slate-200 w-64 p-4 sticky top-[72px]">
      <p className="px-2 mb-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Doctor portal</p>
      <nav className="flex flex-col gap-1">
        <NavLink to="/doctor-dashboard" className={linkClass}><FaTachometerAlt className="w-4 h-4" /><span>Dashboard</span></NavLink>
        <NavLink to="/doctor-appointments" className={linkClass}><FaCalendarCheck className="w-4 h-4" /><span>Appointments</span></NavLink>
        <NavLink to="/doctor-chat" className={linkClass}><FaComments className="w-4 h-4" /><span>Messages</span></NavLink>
        <NavLink to="/doctor-profile" className={linkClass}><FaUser className="w-4 h-4" /><span>Profile</span></NavLink>
      </nav>
    </aside>
  );
};
export default DoctorSidebar;
