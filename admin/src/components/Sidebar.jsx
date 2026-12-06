import React, { useContext } from "react";
import { AdminContext } from "../context/AdminContext";
import { NavLink } from "react-router-dom";
import { FaTachometerAlt, FaCalendarCheck, FaUserPlus, FaCog, FaList, FaUsers, FaChartPie } from "react-icons/fa";

const Sidebar = () => {
  const { accessToken, portalRole } = useContext(AdminContext);
  if (!accessToken) return null;

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
      isActive ? "bg-blue-50 text-primary font-medium border border-blue-100" : "text-slate-700 hover:bg-slate-50"
    }`;

  return (
    <aside className="hidden md:block min-h-[calc(100vh-72px)] bg-white border-r border-slate-200 w-64 p-4 sticky top-[72px]">
      <p className="px-2 mb-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{portalRole === "hr" ? "HR panel" : "Admin panel"}</p>
      <nav className="flex flex-col gap-1">
        <NavLink to="/admin-dashboard" className={linkClass}><FaTachometerAlt className="w-4 h-4" /><span>Dashboard</span></NavLink>
        <NavLink to="/finance" className={linkClass}><FaChartPie className="w-4 h-4" /><span>Finance & HR</span></NavLink>
        <NavLink to="/show-appointments" className={linkClass}><FaCalendarCheck className="w-4 h-4" /><span>Appointments</span></NavLink>
        <NavLink to="/add-doctor" className={linkClass}><FaUserPlus className="w-4 h-4" /><span>Add doctor</span></NavLink>
        <NavLink to="/doctor-list" className={linkClass}><FaList className="w-4 h-4" /><span>Doctors</span></NavLink>
        <NavLink to="/patients" className={linkClass}><FaUsers className="w-4 h-4" /><span>Users & Roles</span></NavLink>
        <NavLink to="/settings" className={linkClass}><FaCog className="w-4 h-4" /><span>Settings</span></NavLink>
      </nav>
    </aside>
  );
};

export default Sidebar;
