import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";
import { useNavigate } from "react-router-dom";

const PAYMENT_METHODS = [
  { value: "card", label: "Card" },
  { value: "mobile_money", label: "Mobile Money" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "cash", label: "Cash (at clinic)" },
  { value: "insurance", label: "Insurance" },
];

const MyAppointments = () => {
  const { backendURL, token, currencySymbol, doctors, getDoctorsData } = useContext(AppContext);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState(null);
  const [methodById, setMethodById] = useState({});
  const [receipt, setReceipt] = useState(null);
  const [receiptLoadingId, setReceiptLoadingId] = useState("");
  const [rescheduleFor, setRescheduleFor] = useState(null);
  const [rescheduleSlotDate, setRescheduleSlotDate] = useState("");
  const [rescheduleSlotTime, setRescheduleSlotTime] = useState("");
  const [rescheduleBusy, setRescheduleBusy] = useState(false);
  const navigate = useNavigate();

  const fetchAppointments = async () => {
    if (!token) { setLoading(false); return; }
    try {
      setLoading(true);
      const { data } = await axios.get(`${backendURL}/api/user/appointments`, { headers: { Authorization: `Bearer ${token}` } });
      if (data.success) setAppointments(data.appointments || []);
      else toast.error(data.message || "Failed to load appointments.");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Unable to load appointments.");
    } finally { setLoading(false); }
  };

  const cancelAppointment = async (appointmentId) => {
    if (!window.confirm("Cancel this appointment?")) return;
    try {
      const { data } = await axios.post(`${backendURL}/api/user/cancel-appointment`, { appointmentId }, { headers: { Authorization: `Bearer ${token}` } });
      if (data.success) { toast.success(data.message); fetchAppointments(); }
      else toast.error(data.message || "Unable to cancel appointment.");
    } catch (error) { toast.error(error?.response?.data?.message || "Unable to cancel appointment."); }
  };

  const payAppointment = async (appointmentId) => {
    const paymentMethod = methodById[appointmentId];
    if (!paymentMethod) return toast.info("Select a payment method first.");
    try {
      setPayingId(appointmentId);
      const payload = { appointmentId, paymentMethod };
      const headers = { headers: { Authorization: `Bearer ${token}` } };
      let data;
      try {
        ({ data } = await axios.post(`${backendURL}/api/user/pay-appointment`, payload, headers));
      } catch (err) {
        if (err?.response?.status === 404) {
          // fallback for alternate/stale route naming
          ({ data } = await axios.post(`${backendURL}/api/user/pay`, payload, headers));
        } else {
          throw err;
        }
      }
      if (data.success) { toast.success(data.message); fetchAppointments(); }
      else toast.error(data.message || "Payment failed.");
    } catch (error) {
      const msg = error?.response?.data?.message || error?.message || "Unable to process payment.";
      if (String(msg).toLowerCase().includes("route not found")) {
        toast.error("Payment endpoint not found. Please restart the backend server (latest code) and try again.");
      } else {
        toast.error(msg);
      }
    }
    finally { setPayingId(null); }
  };

  const viewReceipt = async (appointmentId) => {
    try {
      setReceiptLoadingId(appointmentId);
      const { data } = await axios.get(`${backendURL}/api/user/receipt/${appointmentId}`, { headers: { Authorization: `Bearer ${token}` } });
      if (data.success) setReceipt(data.receipt);
      else toast.error(data.message || "Unable to load receipt.");
    } catch (error) { toast.error(error?.response?.data?.message || "Unable to load receipt."); }
    finally { setReceiptLoadingId(""); }
  };

  useEffect(() => { fetchAppointments(); /* eslint-disable-next-line */ }, [token]);

  const formatSlotDate = (slotDate) => {
    if (!slotDate) return "";
    const [d, m, y] = slotDate.split("_").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
  };

  const buildSlotsForDoctor = (docId, excludeAppointmentId = null) => {
    const doc = doctors.find((d) => d._id === docId);
    if (!doc) return [];
    const out = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(today);
      currentDate.setDate(today.getDate() + i);
      const endTime = new Date(currentDate); endTime.setHours(18, 0, 0, 0);
      const cursor = new Date(currentDate);
      if (i === 0) {
        const now = new Date();
        cursor.setHours(Math.max(9, now.getHours() + (now.getMinutes() > 30 ? 1 : 0)), now.getMinutes() > 30 ? 0 : (now.getMinutes() > 0 ? 30 : 0), 0, 0);
        if (cursor < new Date(today.getFullYear(), today.getMonth(), today.getDate(), 9, 0, 0)) cursor.setHours(9,0,0,0);
      } else { cursor.setHours(9, 0, 0, 0); }
      const slots = [];
      while (cursor < endTime) {
        const slotDate = `${cursor.getDate()}_${cursor.getMonth() + 1}_${cursor.getFullYear()}`;
        const slotTime = cursor.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        const isBooked = doc.slots_booked?.[slotDate]?.includes(slotTime);
        const isPast = cursor <= new Date();
        if (!isPast && (!isBooked || (excludeAppointmentId && rescheduleFor?._id === excludeAppointmentId && rescheduleFor?.slotDate === slotDate && rescheduleFor?.slotTime === slotTime))) {
          // include current slot when rescheduling same appt
        }
        if (!isPast && !isBooked) slots.push({ slotDate, slotTime, label: `${cursor.toLocaleDateString(undefined,{weekday:"short", month:"short", day:"numeric"})} · ${slotTime.toLowerCase()}` });
        cursor.setMinutes(cursor.getMinutes() + 30);
      }
      if (slots.length) out.push({ day: currentDate.toLocaleDateString(undefined,{weekday:"long", month:"short", day:"numeric"}), slots });
    }
    return out;
  };

  const openReschedule = async (item) => {
    if (!doctors.length) await getDoctorsData();
    setRescheduleFor(item);
    setRescheduleSlotDate("");
    setRescheduleSlotTime("");
  };

  const submitReschedule = async () => {
    if (!rescheduleFor || !rescheduleSlotDate || !rescheduleSlotTime) return toast.error("Select a new date and time.");
    try {
      setRescheduleBusy(true);
      const { data } = await axios.post(`${backendURL}/api/user/reschedule-appointment`, {
        appointmentId: rescheduleFor._id, slotDate: rescheduleSlotDate, slotTime: rescheduleSlotTime
      }, { headers: { Authorization: `Bearer ${token}` } });
      if (data.success) {
        toast.success(data.message || "Appointment rescheduled.");
        setRescheduleFor(null);
        fetchAppointments();
        getDoctorsData();
      } else toast.error(data.message || "Unable to reschedule.");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Unable to reschedule appointment.");
    } finally { setRescheduleBusy(false); }
  };

  const statusBadge = (item) => {
    if (item.cancelled) return <span className="inline-block text-xs px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200">Cancelled</span>;
    if (item.isComplete) return <span className="inline-block text-xs px-2.5 py-1 rounded-full bg-green-50 text-green-700 border border-green-200">Completed</span>;
    return <span className="inline-block text-xs px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">Upcoming</span>;
  };

  const payBadge = (item) => {
    const s = item.paymentStatus || (item.payment ? "paid" : "unpaid");
    const map = { paid: "bg-green-50 text-green-700 border-green-200", pending: "bg-amber-50 text-amber-700 border-amber-200", refunded: "bg-slate-100 text-slate-600 border-slate-200", failed: "bg-red-50 text-red-700 border-red-200", unpaid: "bg-slate-100 text-slate-600 border-slate-200" };
    return <span className={`inline-block text-xs px-2.5 py-1 rounded-full border ${map[s] || map.unpaid}`}>Payment: {s}</span>;
  };

  if (!token) {
    return (
      <div className="py-16 text-center">
        <h2 className="text-2xl font-semibold text-slate-900">My Appointments</h2>
        <p className="text-slate-600 mt-3">Please log in to view your appointments.</p>
        <button onClick={() => navigate("/login")} className="mt-6 bg-primary text-white px-6 py-2.5 rounded-full">Log in</button>
      </div>
    );
  }

  return (
    <div className="py-8">
      <h2 className="text-3xl font-bold text-slate-900 mb-2">My appointments</h2>
      <p className="text-slate-500 mb-8">View and manage your bookings, payments, and receipts.</p>

      {loading ? (
        <p className="text-slate-500">Loading appointments...</p>
      ) : appointments.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
          <p className="text-slate-700 font-medium">No appointments yet.</p>
          <p className="text-slate-500 mt-2 text-sm">Book your first appointment with a specialist.</p>
          <button onClick={() => navigate("/doctors")} className="mt-6 bg-primary text-white px-6 py-2.5 rounded-full">Find a doctor</button>
        </div>
      ) : (
        <div className="space-y-4">
          {appointments.map((item) => {
            const paid = item.paymentStatus === "paid" || item.payment;
            return (
              <div key={item._id} className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 flex flex-col lg:flex-row gap-4">
                <img src={item.docData?.image} alt={item.docData?.name} className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover bg-blue-50" />
                <div className="flex-1">
                  <p className="text-lg font-semibold text-slate-900">{item.docData?.name}</p>
                  <p className="text-primary text-sm">{item.docData?.speciality}</p>
                  <p className="text-sm text-slate-600 mt-2"><span className="font-medium text-slate-700">Address:</span> {item.docData?.address?.line1 || "—"} {item.docData?.address?.line2 || ""}</p>
                  <p className="text-sm text-slate-600 mt-1"><span className="font-medium text-slate-700">Date & time:</span> {formatSlotDate(item.slotDate)} | {item.slotTime}</p>
                  <p className="text-sm text-slate-600 mt-1"><span className="font-medium text-slate-700">Fee:</span> {currencySymbol}{item.amount}</p>
                  <p className="text-sm text-slate-600 mt-1"><span className="font-medium text-slate-700">Visit:</span> {(item.visitType || "new consultation").replaceAll("_"," ")} · {(item.consultationMode === "video" || item.visitType === "telehealth") ? "Video" : "In-person"}</p>
                  {item.reason && <p className="text-sm text-slate-600 mt-1"><span className="font-medium text-slate-700">Reason:</span> {item.reason}</p>}
                  <div className="mt-2 flex flex-wrap gap-2">{statusBadge(item)}{payBadge(item)}</div>
                  {item.paymentMethod && <p className="text-xs text-slate-500 mt-2">Method: {item.paymentMethod.replaceAll("_"," ")} {item.receiptNumber ? `· Receipt: ${item.receiptNumber}` : ""}</p>}
                  {item.paymentMethod === "insurance" && (item.insuranceAmount > 0 || item.patientAmount > 0) && (
                    <p className="text-xs text-slate-500 mt-1">Insurance 80/20: insurer {currencySymbol}{item.insuranceAmount || 0} · you {currencySymbol}{item.patientAmount || 0} {item.copayPaid ? "(copay recorded)" : ""}</p>
                  )}
                  {item.meetingLink && !item.cancelled && (
                    <a href={item.meetingLink} target="_blank" rel="noreferrer" className="inline-block mt-2 text-xs text-primary font-medium hover:underline">Join video visit</a>
                  )}
                  {(item.visitNotes || item.prescription || item.followUpDate) && (
                    <div className="mt-3 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-600 space-y-1">
                      {item.visitNotes && <p><span className="font-medium text-slate-700">Visit notes:</span> {item.visitNotes}</p>}
                      {item.prescription && <p><span className="font-medium text-slate-700">Prescription:</span> {item.prescription}</p>}
                      {item.followUpDate && <p><span className="font-medium text-slate-700">Follow-up:</span> {item.followUpDate}</p>}
                    </div>
                  )}
                </div>

                <div className="lg:w-64 flex flex-col gap-2">
                  {!item.cancelled && !paid && item.paymentStatus !== "pending" && (
                    <>
                      {(() => {
                        const selectedMethod = methodById[item._id] || item.paymentMethod || "";
                        const isInsurance = selectedMethod === "insurance";
                        const insuranceAmount = Math.round((Number(item.amount || 0) * 0.8 + Number.EPSILON) * 100) / 100;
                        const patientAmount = Math.round((Number(item.amount || 0) - insuranceAmount + Number.EPSILON) * 100) / 100;
                        return (
                          <>
                            <select
                              value={selectedMethod}
                              onChange={(e) => setMethodById((p) => ({ ...p, [item._id]: e.target.value }))}
                              className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white"
                            >
                              <option value="">Select payment method</option>
                              {PAYMENT_METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                            </select>

                            {isInsurance && (
                              <div className="text-xs bg-blue-50 border border-blue-100 text-blue-800 rounded-lg p-2.5">
                                <p className="font-medium">Insurance split (80/20)</p>
                                <p>Insurance pays: {currencySymbol}{insuranceAmount}</p>
                                <p>You pay now (copay): {currencySymbol}{patientAmount}</p>
                              </div>
                            )}

                            <button
                              onClick={() => payAppointment(item._id)}
                              disabled={payingId === item._id}
                              className={`w-full px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-blue-700 ${payingId===item._id ? "opacity-60 cursor-not-allowed" : ""}`}
                            >
                              {payingId === item._id ? "Processing..." : (isInsurance ? `Pay copay (${currencySymbol}${patientAmount})` : (selectedMethod === "cash" || selectedMethod === "bank_transfer" ? "Confirm method" : "Pay now"))}
                            </button>
                            <p className="text-[11px] text-slate-400">
                              Card/mobile money are recorded as paid. Cash/bank transfer are marked pending confirmation. Insurance uses an 80/20 split (you pay 20% copay now; 80% pending insurance confirmation).
                            </p>
                          </>
                        );
                      })()}
                    </>
                  )}

                  {!item.cancelled && !paid && item.paymentStatus === "pending" && (
                    <div className="text-xs bg-amber-50 border border-amber-200 text-amber-800 rounded-lg p-2.5">
                      Payment submitted and pending confirmation.
                      {item.paymentMethod === "insurance" && item.patientAmount > 0 ? ` Copay recorded: ${currencySymbol}${item.patientAmount}.` : ""}
                    </div>
                  )}
                  <button onClick={() => viewReceipt(item._id)} disabled={receiptLoadingId===item._id} className={`w-full px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 text-sm font-medium ${receiptLoadingId===item._id ? "opacity-60 cursor-not-allowed" : ""}`}>
                    {receiptLoadingId===item._id ? "Loading..." : "View receipt"}
                  </button>

                  {!item.cancelled && !item.isComplete && (
                    <div className="grid grid-cols-2 gap-2">
                      <button onClick={() => openReschedule(item)} className="px-4 py-2 border border-blue-200 text-primary rounded-lg hover:bg-blue-50 transition text-sm font-medium">
                        Reschedule
                      </button>
                      <button onClick={() => cancelAppointment(item._id)} className="px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition text-sm font-medium">
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {rescheduleFor && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setRescheduleFor(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Reschedule appointment</h3>
                <p className="text-sm text-slate-500 mt-1">{rescheduleFor.docData?.name} · {rescheduleFor.docData?.speciality}</p>
                <p className="text-xs text-slate-500 mt-1">Current: {formatSlotDate(rescheduleFor.slotDate)} | {rescheduleFor.slotTime}</p>
              </div>
              <button onClick={() => setRescheduleFor(null)} className="text-slate-400 hover:text-slate-700 text-xl leading-none">×</button>
            </div>
            {(() => {
              const doc = doctors.find((d) => d._id === rescheduleFor.docId);
              if (!doc) return <p className="text-sm text-slate-500">Loading available slots...</p>;
              const days = buildSlotsForDoctor(rescheduleFor.docId, rescheduleFor._id);
              if (days.length === 0) return <p className="text-sm text-slate-500">No available slots found for this doctor in the next 7 days.</p>;
              return (
                <div className="space-y-4 max-h-[55vh] overflow-auto pr-1">
                  {days.map((day) => (
                    <div key={day.day}>
                      <p className="text-sm font-medium text-slate-700 mb-2">{day.day}</p>
                      <div className="flex flex-wrap gap-2">
                        {day.slots.map((slot) => {
                          const active = rescheduleSlotDate === slot.slotDate && rescheduleSlotTime === slot.slotTime;
                          return (
                            <button key={`${slot.slotDate}-${slot.slotTime}`} onClick={() => { setRescheduleSlotDate(slot.slotDate); setRescheduleSlotTime(slot.slotTime); }} className={`px-3 py-2 rounded-lg text-xs border ${active ? "bg-primary text-white border-primary" : "border-slate-200 text-slate-700 hover:border-blue-300"}`}>
                              {slot.slotTime.toLowerCase()}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
            <div className="mt-5 flex gap-2 justify-end">
              <button onClick={() => setRescheduleFor(null)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Close</button>
              <button onClick={submitReschedule} disabled={rescheduleBusy || !rescheduleSlotDate || !rescheduleSlotTime} className={`px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium ${(rescheduleBusy || !rescheduleSlotDate || !rescheduleSlotTime) ? "opacity-60 cursor-not-allowed" : "hover:bg-blue-700"}`}>
                {rescheduleBusy ? "Saving..." : "Confirm reschedule"}
              </button>
            </div>
          </div>
        </div>
      )}

      {receipt && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setReceipt(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-sm text-primary font-medium">Doctors Suite</p>
                <h3 className="text-xl font-bold text-slate-900">Payment receipt</h3>
                <p className="text-sm text-slate-500">{receipt.receiptNumber}</p>
              </div>
              <button onClick={() => setReceipt(null)} className="text-slate-400 hover:text-slate-700 text-xl leading-none">×</button>
            </div>
            <div className="border border-slate-200 rounded-xl p-4 space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Status</span><span className="font-medium capitalize text-slate-800">{receipt.paymentStatus}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Method</span><span className="font-medium text-slate-800 capitalize">{String(receipt.paymentMethod).replaceAll("_"," ")}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Transaction ID</span><span className="font-medium text-slate-800">{receipt.transactionId || "—"}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Date</span><span className="font-medium text-slate-800">{receipt.issuedAt ? new Date(receipt.issuedAt).toLocaleString() : "—"}</span></div>
              <hr className="border-slate-100" />
              <div className="flex justify-between"><span className="text-slate-500">Patient</span><span className="font-medium text-slate-800">{receipt.patient?.name}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Doctor</span><span className="font-medium text-slate-800">{receipt.doctor?.name}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Service</span><span className="font-medium text-slate-800">{receipt.doctor?.speciality}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Appointment</span><span className="font-medium text-slate-800">{receipt.appointment?.date?.replaceAll("_","/")} {receipt.appointment?.time}</span></div>
              {receipt.paymentMethod === "insurance" && (receipt.insuranceAmount > 0 || receipt.patientAmount > 0) && (
                <>
                  <hr className="border-slate-100" />
                  <div className="flex justify-between"><span className="text-slate-500">Insurance covers (80%)</span><span className="font-medium text-slate-800">{receipt.currency} {receipt.insuranceAmount}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Patient copay (20%)</span><span className="font-medium text-slate-800">{receipt.currency} {receipt.patientAmount} {receipt.copayPaid ? "(recorded)" : ""}</span></div>
                </>
              )}
              <hr className="border-slate-100" />
              <div className="flex justify-between text-base"><span className="font-semibold text-slate-900">Total</span><span className="font-bold text-slate-900">{receipt.currency} {receipt.amount}</span></div>
            </div>
            <p className="text-xs text-slate-400 mt-3">Doctors Suite · support@doctorsuites.com · +1 823-4565-13456</p>
            <div className="mt-4 flex gap-2">
              <button onClick={() => window.print()} className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium">Print</button>
              <button onClick={() => setReceipt(null)} className="px-4 py-2 border border-slate-300 rounded-lg text-sm">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyAppointments;
