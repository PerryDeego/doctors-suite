import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { DoctorContext } from "../../context/DoctorContext";

const DoctorChat = () => {
  const { dToken, backendURL, doctorProfile, doctorConversations, getDoctorConversations } = useContext(DoctorContext);
  const [activeId, setActiveId] = useState("");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [startDoctorId, setStartDoctorId] = useState("");
  const bottomRef = useRef(null);
  const auth = useMemo(() => ({ headers: { Authorization: `Bearer ${dToken}` } }), [dToken]);

  useEffect(() => { if (dToken) getDoctorConversations(); }, [dToken, getDoctorConversations]);

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const { data } = await axios.get(`${backendURL}/api/doctor/doctors-list`);
        if (data.success) setDoctors((data.doctors || []).filter((d) => d._id !== doctorProfile?._id));
      } catch { /* ignore */ }
    };
    loadDoctors();
  }, [backendURL, doctorProfile?._id]);

  const active = useMemo(() => doctorConversations.find((c) => c._id === activeId) || null, [doctorConversations, activeId]);

  const loadMessages = async (id) => {
    if (!id) return;
    try {
      setLoading(true);
      const { data } = await axios.get(`${backendURL}/api/doctor/chat/conversations/${id}/messages`, auth);
      if (data.success) setMessages(data.messages || []);
    } catch (e) { toast.error(e?.response?.data?.message || "Unable to load messages."); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (activeId) loadMessages(activeId); }, [activeId]); // eslint-disable-line
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const startChat = async (type, participantId) => {
    try {
      const { data } = await axios.post(`${backendURL}/api/doctor/chat/conversations`, { type, participantId }, auth);
      if (data.success) {
        await getDoctorConversations();
        setActiveId(data.conversation._id);
        await loadMessages(data.conversation._id);
      } else toast.error(data.message || "Unable to start chat.");
    } catch (e) { toast.error(e?.response?.data?.message || "Unable to start chat."); }
  };

  const send = async () => {
    const t = text.trim();
    if (!t || !activeId) return;
    try {
      setText("");
      const { data } = await axios.post(`${backendURL}/api/doctor/chat/conversations/${activeId}/messages`, { text: t }, auth);
      if (data.success) {
        setMessages((prev) => [...prev, data.message, ...(data.aiReply ? [data.aiReply] : [])]);
        getDoctorConversations();
      } else { toast.error(data.message || "Unable to send."); setText(t); }
    } catch (e) { toast.error(e?.response?.data?.message || "Unable to send."); setText(t); }
  };

  const labelFor = (conv) => {
    if (conv.type === "ai") return "AI Assistant";
    const other = (conv.participants || []).find((p) => String(p.participantId) !== String(doctorProfile?._id));
    return other ? `${other.name} (${other.role === "doctor" ? "Doctor" : "Patient"})` : "Conversation";
  };

  return (
    <div className="m-1 sm:m-2">
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">Messages</h1>
      <p className="text-slate-500 text-sm mb-6">Chat with patients, other doctors, or the AI assistant.</p>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-4 min-h-[70vh]">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="space-y-2 mb-4">
            <button onClick={() => startChat("ai")} className="w-full px-3 py-2 rounded-lg bg-blue-50 text-primary text-sm font-medium hover:bg-blue-100">Chat with AI assistant</button>
            <div className="flex gap-2 min-w-0">
              <select value={startDoctorId} onChange={(e)=>setStartDoctorId(e.target.value)} className="flex-1 min-w-0 w-full p-2 border border-slate-300 rounded-lg text-sm bg-white">
                <option value="">Start doctor chat...</option>
                {doctors.map((d) => <option key={d._id} value={d._id}>{d.name} ({d.speciality})</option>)}
              </select>
              <button onClick={() => startDoctorId && startChat("doctor-doctor", startDoctorId)} className="px-3 py-2 border border-slate-300 rounded-lg text-sm hover:bg-slate-50 shrink-0 whitespace-nowrap">Start</button>
            </div>
          </div>

          <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Conversations</p>
          <div className="space-y-1 max-h-[55vh] overflow-y-auto">
            {doctorConversations.length === 0 ? <p className="text-sm text-slate-500">No conversations yet.</p> :
              doctorConversations.map((c) => (
                <button key={c._id} onClick={() => setActiveId(c._id)} className={`w-full text-left p-3 rounded-lg border ${activeId===c._id ? "bg-blue-50 border-blue-200" : "border-transparent hover:bg-slate-50"}`}>
                  <p className="text-sm font-medium text-slate-800 truncate">{labelFor(c)}</p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{c.lastMessage || (c.type === "ai" ? "AI assistant" : "No messages yet")}</p>
                </button>
              ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl flex flex-col min-h-[55vh]">
          <div className="px-4 py-3 border-b border-slate-100">
            <p className="font-medium text-slate-800">{active ? labelFor(active) : "Select a conversation"}</p>
            <p className="text-xs text-slate-500">{active ? (active.type === "ai" ? "Automated assistant for common questions" : "Secure in-app messaging") : "Choose a conversation or start a new one."}</p>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50">
            {!activeId ? <p className="text-sm text-slate-500">No conversation selected.</p> :
             loading ? <p className="text-sm text-slate-500">Loading messages...</p> :
             messages.length === 0 ? <p className="text-sm text-slate-500">No messages yet. Say hello.</p> :
             messages.map((m) => {
               const mine = String(m.senderId) === String(doctorProfile?._id);
               return (
                 <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                   <div className={`max-w-[85%] sm:max-w-[70%] px-3 py-2 rounded-2xl text-sm ${mine ? "bg-primary text-white rounded-br-md" : "bg-white border border-slate-200 text-slate-800 rounded-bl-md"}`}>
                     {!mine && <p className="text-[11px] font-medium mb-1 opacity-70">{m.senderName || m.senderRole}</p>}
                     <p className="whitespace-pre-wrap break-words">{m.text}</p>
                   </div>
                 </div>
               );
             })}
            <div ref={bottomRef} />
          </div>

          <div className="p-3 border-t border-slate-100 flex gap-2">
            <input value={text} onChange={(e)=>setText(e.target.value)} onKeyDown={(e)=>{ if(e.key==="Enter" && !e.shiftKey){ e.preventDefault(); send(); } }} placeholder={activeId ? "Type a message..." : "Select a conversation first"} disabled={!activeId} className="flex-1 p-2.5 border border-slate-300 rounded-lg text-sm disabled:bg-slate-50" />
            <button onClick={send} disabled={!activeId || !text.trim()} className="px-4 py-2.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50">Send</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorChat;
