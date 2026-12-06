import React, { useContext, useEffect } from "react";
import { DoctorContext } from "../../context/DoctorContext";
import { FaDollarSign, FaCalendarCheck, FaUsers, FaCheckCircle } from "react-icons/fa";

const Card = ({ icon, label, value, tone }) => (
  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center justify-between">
    <div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-3xl font-bold text-slate-900 mt-2">{value}</p>
    </div>
    <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${tone}`}>{icon}</div>
  </div>
);

const DoctorDashboard = () => {
  const { doctorDash, getDoctorDash, dToken, cancelAppointment, completeAppointment } = useContext(DoctorContext);
  useEffect(() => { if (dToken) getDoctorDash(); }, [dToken, getDoctorDash]);
  const d = doctorDash || { earnings: 0, appointments: 0, patients: 0, completed: 0, latestAppointments: [] };

  return (
    <div className="m-1 sm:m-2">
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">Doctor dashboard</h1>
      <p className="text-slate-500 text-sm mb-6">Your appointments and earnings overview.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <Card icon={<FaDollarSign />} label="Earnings (paid)" value={`$${d.earnings || 0}`} tone="bg-green-50 text-green-700" />
        <Card icon={<FaCalendarCheck />} label="Appointments" value={d.appointments || 0} tone="bg-blue-50 text-blue-700" />
        <Card icon={<FaUsers />} label="Patients" value={d.patients || 0} tone="bg-slate-100 text-slate-700" />
        <Card icon={<FaCheckCircle />} label="Completed" value={d.completed || 0} tone="bg-emerald-50 text-emerald-700" />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Latest appointments</h2>
        {!d.latestAppointments?.length ? <p className="text-sm text-slate-500">No appointments yet.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-slate-500 border-b border-slate-100">
                <th className="py-2 pr-3 font-medium">Patient</th><th className="py-2 pr-3 font-medium">Date</th>
                <th className="py-2 pr-3 font-medium">Payment</th><th className="py-2 pr-3 font-medium">Status</th><th className="py-2 font-medium">Action</th>
              </tr></thead>
              <tbody>
                {d.latestAppointments.map((item) => (
                  <tr key={item._id} className="border-b border-slate-50 last:border-0">
                    <td className="py-3 pr-3"><p className="font-medium text-slate-800">{item.userData?.name || "Patient"}</p><p className="text-xs text-slate-500">{item.userData?.email}</p></td>
                    <td className="py-3 pr-3 text-slate-600">{item.slotDate?.replaceAll("_","/")} {item.slotTime}</td>
                    <td className="py-3 pr-3"><span className="capitalize text-slate-700">{item.paymentStatus || (item.payment ? "paid" : "unpaid")}</span></td>
                    <td className="py-3 pr-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full ${item.cancelled ? "bg-red-50 text-red-700" : item.isComplete ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
                        {item.cancelled ? "Cancelled" : item.isComplete ? "Completed" : "Upcoming"}
                      </span>
                    </td>
                    <td className="py-3">
                      {!item.cancelled && !item.isComplete ? (
                        <div className="flex gap-2">
                          <button onClick={() => completeAppointment(item._id)} className="text-xs px-2.5 py-1.5 rounded border border-green-200 text-green-700 hover:bg-green-50">Complete</button>
                          <button onClick={() => { if (window.confirm("Cancel?")) cancelAppointment(item._id); }} className="text-xs px-2.5 py-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50">Cancel</button>
                        </div>
                      ) : <span className="text-xs text-slate-400">—</span>}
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
export default DoctorDashboard;
