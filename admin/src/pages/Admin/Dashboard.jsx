import React, { useContext, useEffect, useMemo } from "react";
import { AdminContext } from "../../context/AdminContext";
import { Link } from "react-router-dom";
import { FaUserMd, FaCalendarCheck, FaUsers, FaCheckCircle, FaTimesCircle, FaClock, FaDollarSign } from "react-icons/fa";

const StatCard = ({ icon, label, value, tone = "blue" }) => {
  const tones = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-green-50 text-green-700",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-red-50 text-red-700",
    slate: "bg-slate-100 text-slate-700",
  };
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="text-3xl font-bold text-slate-900 mt-2">{value}</p>
        </div>
        <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${tones[tone] || tones.blue}`}>
          {icon}
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { dashData, getDashData, getPatients, doctors, appointments, patients, accessToken, cancelAppointment, completeAppointment } = useContext(AdminContext);

  useEffect(() => {
    if (accessToken) {
      getDashData();
      getPatients();
    }
  }, [accessToken, getDashData, getPatients]);

  const metrics = useMemo(() => {
    const total = appointments.length;
    const completed = appointments.filter((a) => a.isComplete).length;
    const cancelled = appointments.filter((a) => a.cancelled).length;
    const upcoming = appointments.filter((a) => !a.isComplete && !a.cancelled).length;
    const availableDoctors = doctors.filter((d) => d.available).length;
    const revenueCollected = appointments.filter((a) => a.paymentStatus === "paid").reduce((s, a) => s + Number(a.amount || 0), 0);
    const revenueOutstanding = appointments.filter((a) => !a.cancelled && ["unpaid","pending"].includes(a.paymentStatus || "unpaid")).reduce((s, a) => s + Number(a.amount || 0), 0);
    return { total, completed, cancelled, upcoming, availableDoctors, revenueCollected, revenueOutstanding };
  }, [appointments, doctors]);

  const recent = (dashData?.latestAppointments || appointments.slice(0, 8)).slice(0, 8);

  return (
    <div className="m-1 sm:m-2">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Overview of your clinic activity.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/add-doctor" className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-blue-700">Add doctor</Link>
          <Link to="/show-appointments" className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm hover:bg-slate-50">View appointments</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4 mb-6">
        <StatCard icon={<FaUserMd />} label="Doctors" value={doctors.length || dashData?.doctors || 0} tone="blue" />
        <StatCard icon={<FaUsers />} label="Patients" value={patients.length || dashData?.patients || 0} tone="slate" />
        <StatCard icon={<FaCalendarCheck />} label="Appointments" value={metrics.total || dashData?.appointments || 0} tone="amber" />
        <StatCard icon={<FaCheckCircle />} label="Completed" value={metrics.completed} tone="green" />
        <StatCard icon={<FaDollarSign />} label="Collected" value={`$${Math.round((dashData?.finance?.collected ?? metrics.revenueCollected) * 100) / 100}`} tone="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Appointment status</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-slate-600"><FaClock className="text-amber-500" /> Upcoming</span>
              <span className="font-semibold text-slate-900">{metrics.upcoming}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2"><div className="bg-amber-400 h-2 rounded-full" style={{ width: `${metrics.total ? (metrics.upcoming / metrics.total) * 100 : 0}%` }} /></div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-slate-600"><FaCheckCircle className="text-green-500" /> Completed</span>
              <span className="font-semibold text-slate-900">{metrics.completed}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2"><div className="bg-green-500 h-2 rounded-full" style={{ width: `${metrics.total ? (metrics.completed / metrics.total) * 100 : 0}%` }} /></div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-slate-600"><FaTimesCircle className="text-red-500" /> Cancelled</span>
              <span className="font-semibold text-slate-900">{metrics.cancelled}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2"><div className="bg-red-400 h-2 rounded-full" style={{ width: `${metrics.total ? (metrics.cancelled / metrics.total) * 100 : 0}%` }} /></div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Doctor availability</h2>
          <p className="text-3xl font-bold text-slate-900">{metrics.availableDoctors}<span className="text-base font-medium text-slate-400"> / {doctors.length}</span></p>
          <p className="text-sm text-slate-500 mt-1">doctors currently available for booking</p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
            <div className="bg-green-50 border border-green-100 rounded-lg p-2"><p className="text-green-700">Collected</p><p className="font-semibold text-green-800 mt-0.5">${Math.round((dashData?.finance?.collected ?? metrics.revenueCollected) * 100) / 100}</p></div>
            <div className="bg-amber-50 border border-amber-100 rounded-lg p-2"><p className="text-amber-700">Outstanding</p><p className="font-semibold text-amber-800 mt-0.5">${Math.round((dashData?.finance?.outstanding ?? metrics.revenueOutstanding) * 100) / 100}</p></div>
          </div>
          <div className="mt-4 space-y-2 max-h-40 overflow-y-auto">
            {doctors.slice(0, 6).map((d) => (
              <div key={d._id} className="flex items-center justify-between text-sm">
                <span className="text-slate-700 truncate pr-2">{d.name}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${d.available ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"}`}>{d.available ? "Available" : "Off"}</span>
              </div>
            ))}
            {doctors.length === 0 && <p className="text-sm text-slate-500">No doctors yet.</p>}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900 mb-4">Quick actions</h2>
          <div className="flex flex-col gap-2">
            <Link to="/add-doctor" className="px-4 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm text-slate-700">+ Add a new doctor</Link>
            <Link to="/doctor-list" className="px-4 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm text-slate-700">Manage doctor availability</Link>
            <Link to="/show-appointments" className="px-4 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm text-slate-700">Review appointments</Link>
            <Link to="/patients" className="px-4 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm text-slate-700">View patients</Link>
            <Link to="/finance" className="px-4 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm text-slate-700">View finance & HR reports</Link>
            <Link to="/settings" className="px-4 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm text-slate-700">Update settings</Link>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900">Latest appointments</h2>
          <Link to="/show-appointments" className="text-sm text-primary hover:underline">View all</Link>
        </div>
        {!recent.length ? (
          <p className="text-slate-500 text-sm">No appointments yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b border-slate-100">
                  <th className="py-2 pr-3 font-medium">Patient</th>
                  <th className="py-2 pr-3 font-medium">Doctor</th>
                  <th className="py-2 pr-3 font-medium">Date</th>
                  <th className="py-2 pr-3 font-medium">Status</th>
                  <th className="py-2 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((item) => (
                  <tr key={item._id} className="border-b border-slate-50 last:border-0">
                    <td className="py-3 pr-3">
                      <p className="font-medium text-slate-800">{item.userData?.name || "Patient"}</p>
                      <p className="text-xs text-slate-500">{item.userData?.email || ""}</p>
                    </td>
                    <td className="py-3 pr-3 text-slate-700">{item.docData?.name || "Doctor"}</td>
                    <td className="py-3 pr-3 text-slate-600">{item.slotDate?.replaceAll("_", "/")} {item.slotTime}</td>
                    <td className="py-3 pr-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full ${item.cancelled ? "bg-red-50 text-red-700" : item.isComplete ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                        {item.cancelled ? "Cancelled" : item.isComplete ? "Completed" : "Upcoming"}
                      </span>
                    </td>
                    <td className="py-3">
                      {!item.cancelled && !item.isComplete ? (
                        <div className="flex gap-2">
                          <button onClick={() => completeAppointment(item._id)} className="text-xs px-2.5 py-1.5 rounded border border-green-200 text-green-700 hover:bg-green-50">Complete</button>
                          <button onClick={() => { if (window.confirm("Cancel this appointment?")) cancelAppointment(item._id); }} className="text-xs px-2.5 py-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50">Cancel</button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
