import React, { useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { DoctorContext } from "../../context/DoctorContext";

const METHODS = ["", "cash", "card", "bank_transfer", "insurance", "mobile_money"];
const PAY_STATUSES = ["", "unpaid", "pending", "paid", "refunded", "failed"];
const VISIT_STATUSES = ["scheduled", "checked_in", "in_progress", "completed", "cancelled", "no_show"];

const DoctorAppointments = () => {
  const { doctorAppointments, getDoctorAppointments, dToken, cancelAppointment, completeAppointment, updatePayment, updateAppointment, backendURL, getDoctorConversations } = useContext(DoctorContext);
  const [q, setQ] = useState("");
  const [notesById, setNotesById] = useState({});
  const [rxById, setRxById] = useState({});
  const [followUpById, setFollowUpById] = useState({});
  const [savingId, setSavingId] = useState("");
  const navigate = useNavigate();
  useEffect(() => { if (dToken) getDoctorAppointments(); }, [dToken, getDoctorAppointments]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return doctorAppointments;
    return doctorAppointments.filter((a) => [a.userData?.name, a.userData?.email, a.slotDate, a.slotTime, a.paymentStatus, a.status, a.reason, a.visitType].some(v => String(v||"").toLowerCase().includes(s)));
  }, [doctorAppointments, q]);

  const onPaymentChange = async (id, field, value) => {
    if (!value) return;
    await updatePayment({ appointmentId: id, [field]: value });
  };

  const messagePatient = async (patientId) => {
    try {
      const { data } = await axios.post(`${backendURL}/api/doctor/chat/conversations`, { type: "patient-doctor", participantId: patientId }, { headers: { Authorization: `Bearer ${dToken}` } });
      if (data.success) { await getDoctorConversations(); navigate("/doctor-chat"); }
      else toast.error(data.message || "Unable to open chat.");
    } catch (e) { toast.error(e?.response?.data?.message || "Unable to open chat."); }
  };

  const saveClinical = async (item) => {
    try {
      setSavingId(item._id);
      await updateAppointment({
        appointmentId: item._id,
        visitNotes: notesById[item._id] ?? item.visitNotes ?? "",
        prescription: rxById[item._id] ?? item.prescription ?? "",
        followUpDate: followUpById[item._id] ?? item.followUpDate ?? "",
      });
    } finally { setSavingId(""); }
  };

  const setStatus = async (id, status) => {
    await updateAppointment({ appointmentId: id, status });
  };

  return (
    <div className="m-1 sm:m-2">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Appointments</h1>
          <p className="text-slate-500 text-sm mt-1">Manage visits, intake details, clinical notes, and payments.</p>
        </div>
        <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search patient/date/reason..." className="w-full sm:w-72 p-2.5 border border-slate-300 rounded-lg text-sm" />
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? <div className="bg-white border border-slate-200 rounded-xl p-6 text-sm text-slate-500">No appointments found.</div> :
          filtered.map((item) => (
            <div key={item._id} className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
              <div className="flex flex-col xl:flex-row xl:items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-900">{item.userData?.name || "Patient"}</p>
                    <span className={`text-xs px-2.5 py-1 rounded-full ${item.cancelled || item.status==="cancelled" ? "bg-red-50 text-red-700" : (item.isComplete || item.status==="completed") ? "bg-green-50 text-green-700" : item.status==="no_show" ? "bg-slate-100 text-slate-700" : "bg-amber-50 text-amber-700"}`}>
                      {(item.status || (item.cancelled ? "cancelled" : item.isComplete ? "completed" : "scheduled")).replaceAll("_"," ")}
                    </span>
                    <span className={`text-xs px-2.5 py-1 rounded-full border ${item.paymentStatus==="paid" ? "bg-green-50 text-green-700 border-green-200" : item.paymentStatus==="pending" ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-slate-100 text-slate-600 border-slate-200"}`}>
                      Payment: {item.paymentStatus || "unpaid"}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 mt-1">{item.userData?.email} {item.userData?.phone ? `· ${item.userData.phone}` : ""}</p>
                  <p className="text-sm text-slate-700 mt-2"><span className="text-slate-500">Date:</span> {item.slotDate?.replaceAll("_","/")} · {item.slotTime}</p>
                  <p className="text-sm text-slate-700 mt-1"><span className="text-slate-500">Visit:</span> {(item.visitType || "new consultation").replaceAll("_"," ")} · {(item.consultationMode === "video" || item.visitType === "telehealth") ? "Video" : "In-person"}</p>
                  <p className="text-sm text-slate-700 mt-1"><span className="text-slate-500">Fee:</span> ${item.amount} {item.paymentMethod ? `· Method: ${item.paymentMethod.replaceAll("_"," ")}` : ""}</p>
                  {item.reason && <p className="text-sm text-slate-700 mt-2"><span className="text-slate-500">Reason:</span> {item.reason}</p>}
                  {(item.symptoms || item.medicalHistory || item.medications || item.allergies) && (
                    <div className="mt-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1">
                      {item.symptoms && <p><span className="font-medium text-slate-700">Symptoms:</span> {item.symptoms}</p>}
                      {item.medicalHistory && <p><span className="font-medium text-slate-700">History:</span> {item.medicalHistory}</p>}
                      {item.medications && <p><span className="font-medium text-slate-700">Medications:</span> {item.medications}</p>}
                      {item.allergies && <p><span className="font-medium text-slate-700">Allergies:</span> {item.allergies}</p>}
                    </div>
                  )}
                  {(item.insuranceProvider || item.insurancePolicyNumber) && (
                    <p className="text-xs text-slate-500 mt-2">Insurance: {item.insuranceProvider || "—"} {item.insurancePolicyNumber ? `(${item.insurancePolicyNumber})` : ""} {item.insuranceVerified ? "· verified" : ""}</p>
                  )}
                  {item.receiptNumber && <p className="text-xs text-slate-500 mt-1">Receipt: {item.receiptNumber} {item.transactionId ? `· Txn: ${item.transactionId}` : ""}</p>}
                  {item.paymentMethod === "insurance" && (item.insuranceAmount > 0 || item.patientAmount > 0) && (
                    <p className="text-xs text-slate-500 mt-1">Insurance split 80/20: insurer ${item.insuranceAmount || 0} · patient copay ${item.patientAmount || 0}</p>
                  )}
                  {item.meetingLink && <a href={item.meetingLink} target="_blank" rel="noreferrer" className="inline-block mt-2 text-xs text-primary font-medium hover:underline">Open video visit link</a>}

                  <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Visit notes</label>
                      <textarea value={notesById[item._id] ?? item.visitNotes ?? ""} onChange={(e)=>setNotesById(p=>({...p,[item._id]:e.target.value}))} rows="2" className="w-full p-2 border border-slate-300 rounded-lg text-xs" placeholder="Clinical notes..." />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Prescription / instructions</label>
                      <textarea value={rxById[item._id] ?? item.prescription ?? ""} onChange={(e)=>setRxById(p=>({...p,[item._id]:e.target.value}))} rows="2" className="w-full p-2 border border-slate-300 rounded-lg text-xs" placeholder="Prescription or after-visit instructions..." />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Follow-up date (optional)</label>
                      <input value={followUpById[item._id] ?? item.followUpDate ?? ""} onChange={(e)=>setFollowUpById(p=>({...p,[item._id]:e.target.value}))} className="w-full p-2 border border-slate-300 rounded-lg text-xs mb-2" placeholder="e.g. 2026-05-20" />
                      <button onClick={() => saveClinical(item)} disabled={savingId===item._id} className={`w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-medium ${savingId===item._id ? "opacity-60 cursor-not-allowed":""}`}>
                        {savingId===item._id ? "Saving..." : "Save notes"}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="w-full xl:w-72 space-y-2">
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">Visit status</label>
                    <select value={item.status || (item.cancelled ? "cancelled" : item.isComplete ? "completed" : "scheduled")} onChange={(e)=>setStatus(item._id, e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white">
                      {VISIT_STATUSES.map(s => <option key={s} value={s}>{s.replaceAll("_"," ")}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select defaultValue={item.paymentMethod || ""} onChange={(e)=>onPaymentChange(item._id,"paymentMethod",e.target.value)} className="p-2 border border-slate-300 rounded-lg text-xs bg-white">
                      <option value="">Method</option>
                      {METHODS.filter(Boolean).map(m => <option key={m} value={m}>{m.replaceAll("_"," ")}</option>)}
                    </select>
                    <select defaultValue={item.paymentStatus || "unpaid"} onChange={(e)=>onPaymentChange(item._id,"paymentStatus",e.target.value)} className="p-2 border border-slate-300 rounded-lg text-xs bg-white">
                      {PAY_STATUSES.filter(Boolean).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-600">
                    <input type="checkbox" checked={!!item.insuranceVerified} onChange={(e)=>updateAppointment({appointmentId:item._id, insuranceVerified:e.target.checked})} className="rounded border-slate-300" />
                    Insurance verified
                  </label>
                  <div className="flex gap-2">
                    {item.userId && <button onClick={() => messagePatient(item.userId)} className="flex-1 px-3 py-2 rounded-lg border border-blue-200 text-primary hover:bg-blue-50 text-xs font-medium">Message patient</button>}
                  </div>
                  {!item.cancelled && !item.isComplete && item.status !== "completed" && item.status !== "cancelled" && (
                    <div className="flex gap-2">
                      <button onClick={() => completeAppointment(item._id)} className="flex-1 px-3 py-2 rounded-lg border border-green-200 text-green-700 hover:bg-green-50 text-xs font-medium">Mark completed</button>
                      <button onClick={() => { if (window.confirm("Cancel this appointment?")) cancelAppointment(item._id); }} className="flex-1 px-3 py-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium">Cancel</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
};

export default DoctorAppointments;
