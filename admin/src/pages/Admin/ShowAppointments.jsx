import React, { useContext, useEffect, useMemo, useState } from "react";
import { AdminContext } from "../../context/AdminContext";

const METHODS = ["", "cash", "card", "bank_transfer", "insurance", "mobile_money"];
const PAY_STATUSES = ["", "unpaid", "pending", "paid", "refunded", "failed"];

const ShowAppointments = () => {
  const { appointments, getAllAppointments, cancelAppointment, completeAppointment, updatePayment, accessToken } = useContext(AdminContext);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");

  useEffect(() => { if (accessToken) getAllAppointments(); }, [accessToken, getAllAppointments]);

  const formatSlotDate = (slotDate) => {
    if (!slotDate) return "";
    const [d, m, y] = slotDate.split("_").map(Number);
    if (!d || !m || !y) return slotDate;
    return new Date(y, m - 1, d).toLocaleDateString();
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return appointments.filter((item) => {
      const itemStatus = item.cancelled ? "cancelled" : item.isComplete ? "completed" : "upcoming";
      if (status !== "all" && itemStatus !== status) return false;
      if (!q) return true;
      return [item.userData?.name, item.userData?.email, item.docData?.name, item.docData?.speciality, item.slotDate, item.slotTime, item.paymentStatus, item.paymentMethod, item.receiptNumber]
        .some((v) => String(v || "").toLowerCase().includes(q));
    });
  }, [appointments, query, status]);

  const onPaymentChange = async (id, field, value) => {
    if (!value) return;
    await updatePayment({ appointmentId: id, [field]: value });
  };

  const counts = useMemo(() => ({
    all: appointments.length,
    upcoming: appointments.filter((a) => !a.cancelled && !a.isComplete).length,
    completed: appointments.filter((a) => a.isComplete).length,
    cancelled: appointments.filter((a) => a.cancelled).length,
  }), [appointments]);

  return (
    <div className="m-1 sm:m-2">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Appointments</h1>
          <p className="text-slate-500 text-sm mt-1">Track, complete, and cancel bookings.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search patient, doctor, speciality..."
            className="w-full sm:w-72 p-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-primary"
          />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="p-2.5 border border-slate-300 rounded-lg text-sm bg-white">
            <option value="all">All statuses ({counts.all})</option>
            <option value="upcoming">Upcoming ({counts.upcoming})</option>
            <option value="completed">Completed ({counts.completed})</option>
            <option value="cancelled">Cancelled ({counts.cancelled})</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {[
          { k: "all", label: "Total", cls: "text-slate-900" },
          { k: "upcoming", label: "Upcoming", cls: "text-amber-700" },
          { k: "completed", label: "Completed", cls: "text-green-700" },
          { k: "cancelled", label: "Cancelled", cls: "text-red-700" },
        ].map((x) => (
          <button key={x.k} onClick={() => setStatus(x.k)} className={`bg-white border rounded-lg p-3 text-left ${status === x.k ? "border-blue-300 ring-1 ring-blue-100" : "border-slate-200"}`}>
            <p className="text-xs text-slate-500">{x.label}</p>
            <p className={`text-xl font-semibold ${x.cls}`}>{counts[x.k]}</p>
          </button>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
        <div className="hidden xl:grid grid-cols-[0.3fr_1.4fr_1.4fr_1.1fr_0.6fr_1.3fr_1fr] gap-3 px-6 py-3 border-b bg-slate-50 text-sm font-medium text-slate-600">
          <p>#</p>
          <p>Patient</p>
          <p>Doctor</p>
          <p>Date & time</p>
          <p>Fee</p>
          <p>Payment</p>
          <p>Action</p>
        </div>
        {filtered.length === 0 ? (
          <p className="p-6 text-slate-500 text-sm">No appointments found.</p>
        ) : (
          filtered.map((item, index) => (
            <div key={item._id} className="grid grid-cols-1 xl:grid-cols-[0.3fr_1.4fr_1.4fr_1.1fr_0.6fr_1.3fr_1fr] gap-2 xl:gap-3 px-6 py-4 border-b last:border-b-0 items-start text-sm">
              <p className="text-slate-500 hidden xl:block pt-1">{index + 1}</p>
              <div>
                <p className="font-medium text-slate-800">{item.userData?.name || "Patient"}</p>
                <p className="text-slate-500 text-xs">{item.userData?.email || ""}</p>
              </div>
              <div>
                <p className="font-medium text-slate-800">{item.docData?.name || "Doctor"}</p>
                <p className="text-slate-500 text-xs">{item.docData?.speciality || ""}</p>
              </div>
              <p className="text-slate-700">{formatSlotDate(item.slotDate)} · {item.slotTime}</p>
              <p className="text-slate-700">${item.amount ?? item.docData?.fees ?? 0}</p>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className={`text-xs px-2.5 py-1 rounded-full border ${item.paymentStatus==="paid" ? "bg-green-50 text-green-700 border-green-200" : item.paymentStatus==="pending" ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-slate-100 text-slate-600 border-slate-200"}`}>
                    {item.paymentStatus || "unpaid"}
                  </span>
                  {item.paymentMethod && <span className="text-xs text-slate-500 capitalize">{item.paymentMethod.replaceAll("_"," ")}</span>}
                </div>
                {item.receiptNumber && <p className="text-[11px] text-slate-500 mb-2">Receipt: {item.receiptNumber}</p>}
                {item.paymentMethod === "insurance" && (item.insuranceAmount > 0 || item.patientAmount > 0) && (
                  <p className="text-[11px] text-slate-500 mb-2">Split 80/20: insurer ${item.insuranceAmount || 0} · patient ${item.patientAmount || 0}</p>
                )}
                <div className="grid grid-cols-2 gap-2 max-w-xs">
                  <select defaultValue={item.paymentMethod || ""} onChange={(e)=>onPaymentChange(item._id,"paymentMethod",e.target.value)} className="p-1.5 border border-slate-300 rounded text-xs bg-white">
                    <option value="">Method</option>
                    {METHODS.filter(Boolean).map(m => <option key={m} value={m}>{m.replaceAll("_"," ")}</option>)}
                  </select>
                  <select defaultValue={item.paymentStatus || "unpaid"} onChange={(e)=>onPaymentChange(item._id,"paymentStatus",e.target.value)} className="p-1.5 border border-slate-300 rounded text-xs bg-white">
                    {PAY_STATUSES.filter(Boolean).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                {item.cancelled ? (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-red-50 text-red-700">Cancelled</span>
                ) : item.isComplete ? (
                  <span className="text-xs px-2.5 py-1 rounded-full bg-green-50 text-green-700">Completed</span>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => completeAppointment(item._id)} className="text-xs px-3 py-1.5 rounded-full border border-green-200 text-green-700 hover:bg-green-50">Complete</button>
                    <button onClick={() => { if (window.confirm("Cancel this appointment?")) cancelAppointment(item._id); }} className="text-xs px-3 py-1.5 rounded-full border border-red-200 text-red-600 hover:bg-red-50">Cancel</button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      <p className="text-xs text-slate-400 mt-3">Showing {filtered.length} of {appointments.length} appointments.</p>
    </div>
  );
};

export default ShowAppointments;
