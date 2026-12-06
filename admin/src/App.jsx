import React, { useContext } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import AddDoctor from "./pages/Admin/AddDoctor";
import DoctorList from "./pages/Admin/DoctorList";
import Dashboard from "./pages/Admin/Dashboard";
import { AdminContext } from "./context/AdminContext";
import { DoctorContext } from "./context/DoctorContext";
import Login from "./pages/Login";
import Navbar from "./components/Navbar";
import Settings from "./pages/Admin/Settings";
import ShowAppointments from "./pages/Admin/ShowAppointments";
import Patients from "./pages/Admin/Patients";
import Finance from "./pages/Admin/Finance";
import Sidebar from "./components/Sidebar";

import DoctorDashboard from "./pages/Doctor/DoctorDashboard";
import DoctorAppointments from "./pages/Doctor/DoctorAppointments";
import DoctorProfile from "./pages/Doctor/DoctorProfile";
import DoctorChat from "./pages/Doctor/DoctorChat";
import DoctorSidebar from "./components/DoctorSidebar";

const App = () => {
  const { accessToken } = useContext(AdminContext);
  const { dToken } = useContext(DoctorContext);

  if (!accessToken && !dToken) {
    return (
      <>
        <ToastContainer position="top-right" autoClose={2500} />
        <Login />
      </>
    );
  }

  // Doctor portal
  if (dToken) {
    return (
      <div className="bg-slate-50 min-h-screen">
        <ToastContainer position="top-right" autoClose={2500} />
        <Navbar />
        <div className="flex items-start">
          <DoctorSidebar />
          <div className="flex-1 p-4 sm:p-6 lg:p-8">
            <Routes>
              <Route path="/" element={<Navigate to="/doctor-dashboard" replace />} />
              <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
              <Route path="/doctor-appointments" element={<DoctorAppointments />} />
              <Route path="/doctor-chat" element={<DoctorChat />} />
              <Route path="/doctor-profile" element={<DoctorProfile />} />
              <Route path="*" element={<Navigate to="/doctor-dashboard" replace />} />
            </Routes>
            <p className="mt-10 text-xs text-slate-400 text-center">Doctors Suite Doctor Portal</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen">
      <ToastContainer position="top-right" autoClose={2500} />
      <Navbar />
      <div className="flex items-start">
        <Sidebar />
        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route path="/" element={<Navigate to="/admin-dashboard" replace />} />
            <Route path="/admin-dashboard" element={<Dashboard />} />
            <Route path="/add-doctor" element={<AddDoctor />} />
            <Route path="/doctor-list" element={<DoctorList />} />
            <Route path="/show-appointments" element={<ShowAppointments />} />
            <Route path="/patients" element={<Patients />} />
            <Route path="/finance" element={<Finance />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/setting" element={<Navigate to="/settings" replace />} />
            <Route path="*" element={<Navigate to="/admin-dashboard" replace />} />
          </Routes>
          <p className="mt-10 text-xs text-slate-400 text-center">Doctors Suite Admin</p>
        </div>
      </div>
    </div>
  );
};

export default App;
