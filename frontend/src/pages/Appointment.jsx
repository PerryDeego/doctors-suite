import React, { useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { AppContext } from "../context/AppContext";
import { assets } from "../assets/assets_frontend/assets";
import DoctorsDivision from "../components/DoctorsDivision";

const Appointment = () => {
  const { docId } = useParams();
  const navigate = useNavigate();
  const { doctors, currencySymbol, backendURL, token, loadingDoctors } = useContext(AppContext);

  const [docInfo, setDocInfo] = useState(null);
  const [docSlots, setDocSlots] = useState([]);
  const [slotIndex, setSlotIndex] = useState(0);
  const [slotTime, setSlotTime] = useState("");
  const [booking, setBooking] = useState(false);
  const [intake, setIntake] = useState({
    visitType: "new_consultation",
    consultationMode: "in_person",
    reason: "",
    symptoms: "",
    medicalHistory: "",
    medications: "",
    allergies: "",
    insuranceProvider: "",
    insurancePolicyNumber: "",
    consentToTreatment: false,
  });

  const daysOfWeek = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

  useEffect(() => {
    if (!docId) { setDocInfo(null); return; }
    const found = doctors.find((doc) => doc._id === docId);
    setDocInfo(found || null);
  }, [doctors, docId]);

  useEffect(() => {
    if (!docInfo) return;

    const buildSlots = () => {
      const allSlots = [];
      const today = new Date();

      for (let i = 0; i < 7; i++) {
        const currentDate = new Date(today);
        currentDate.setDate(today.getDate() + i);

        const endTime = new Date(currentDate);
        endTime.setHours(18, 0, 0, 0);

        const startTime = new Date(currentDate);
        if (i === 0) {
          const now = new Date();
          startTime.setHours(Math.max(9, now.getHours()), now.getMinutes() > 30 ? 30 : 0, 0, 0);
          if (now.getMinutes() > 30) startTime.setHours(startTime.getHours() + 1, 0, 0, 0);
          else if (now.getMinutes() > 0 && now.getMinutes() <= 30) startTime.setMinutes(30);
          else if (now.getMinutes() === 0 && now.getHours() >= 9) startTime.setMinutes(0);
          if (startTime < new Date(today.getFullYear(), today.getMonth(), today.getDate(), 9, 0, 0)) {
            startTime.setHours(9, 0, 0, 0);
          }
        } else {
          startTime.setHours(9, 0, 0, 0);
        }

        const daySlots = [];
        const cursor = new Date(startTime);
        while (cursor < endTime) {
          const slotDate = `${cursor.getDate()}_${cursor.getMonth() + 1}_${cursor.getFullYear()}`;
          const formattedTime = cursor.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
          const isBooked = docInfo.slots_booked?.[slotDate]?.includes(formattedTime);
          const isPast = cursor <= new Date();
          if (!isBooked && !isPast) {
            daySlots.push({
              datetime: new Date(cursor),
              time: formattedTime,
              slotDate,
            });
          }
          cursor.setMinutes(cursor.getMinutes() + 30);
        }
        allSlots.push(daySlots);
      }
      setDocSlots(allSlots);
      setSlotIndex(0);
      setSlotTime("");
    };

    buildSlots();
  }, [docInfo]);

  const selectedSlot = useMemo(() => {
    const day = docSlots[slotIndex] || [];
    return day.find((s) => s.time === slotTime) || null;
  }, [docSlots, slotIndex, slotTime]);

  const availableDaysCount = useMemo(() => docSlots.filter((d) => d.length > 0).length, [docSlots]);

  const bookAppointment = async () => {
    if (!token) {
      toast.info("Please log in to book an appointment.");
      navigate("/login");
      return;
    }
    if (!selectedSlot) {
      toast.error("Please select a time slot.");
      return;
    }
    if (!intake.reason.trim()) {
      toast.error("Please provide a reason for your visit.");
      return;
    }
    if (!intake.consentToTreatment) {
      toast.error("Please confirm consent to treatment/privacy acknowledgement.");
      return;
    }
    try {
      setBooking(true);
      const { data } = await axios.post(
        `${backendURL}/api/user/book-appointment`,
        {
          docId,
          slotDate: selectedSlot.slotDate,
          slotTime: selectedSlot.time,
          ...intake,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data.success) {
        toast.success(data.message || "Appointment booked.");
        navigate("/my-appointments");
      } else {
        toast.error(data.message || "Unable to book appointment.");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Unable to book appointment.");
    } finally {
      setBooking(false);
    }
  };

  if (!docId || (!docInfo && !loadingDoctors && doctors.length > 0)) {
    const suggestions = (doctors || []).filter((d) => d.available).slice(0, 6);
    return (
      <div className="py-8">
        <p className="text-sm text-primary font-medium uppercase tracking-wide">Appointments</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-2">Book an appointment</h1>
        <p className="text-slate-500 mt-2 max-w-2xl">
          Choose a doctor to see their profile, available time slots, and consultation fee.
        </p>

        <div className="mt-6 bg-white border border-slate-200 rounded-2xl p-6">
          <p className="font-medium text-slate-900">{!docId ? "No doctor selected." : "Doctor not found."}</p>
          <p className="text-sm text-slate-500 mt-1">Select a specialist below or browse all doctors.</p>
          <div className="mt-4 flex gap-3">
            <button onClick={() => navigate('/doctors')} className="px-5 py-2.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-blue-700">Browse all doctors</button>
            <Link to="/" className="px-5 py-2.5 border border-slate-300 text-slate-700 rounded-lg text-sm hover:bg-slate-50">Go home</Link>
          </div>
        </div>

        {suggestions.length > 0 && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">Available doctors</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {suggestions.map((item) => (
                <button key={item._id} className="text-left border border-slate-200 rounded-2xl overflow-hidden bg-white hover:-translate-y-1 hover:shadow-lg transition-all duration-300" onClick={() => navigate(`/appointment/${item._id}`)}>
                  <img className="bg-blue-50 w-full h-48 object-cover object-top" src={item.image} alt={item.name} loading="lazy" />
                  <div className="p-4">
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <p className="text-sm text-slate-500">{item.speciality}</p>
                    <p className="text-sm text-primary font-medium mt-3">View availability →</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (!docInfo) {
    return (
      <div className="py-16 text-center text-slate-600">
        <p className="text-lg font-medium">Loading doctor details...</p>
        <p className="text-sm mt-2">Please wait a moment.</p>
      </div>
    );
  }

  const addressLine = [docInfo.address?.line1, docInfo.address?.line2, docInfo.address?.city, docInfo.address?.state].filter(Boolean).join(", ");

  return (
    <div className="py-6">
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-5">
        <Link to="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <Link to="/doctors" className="hover:text-primary">Doctors</Link>
        <span>/</span>
        <Link to={`/doctors/${encodeURIComponent(docInfo.speciality)}`} className="hover:text-primary">{docInfo.speciality}</Link>
        <span>/</span>
        <span className="text-slate-700 truncate">{docInfo.name}</span>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-72 w-full">
          <img
            className="bg-primary-gradient w-full rounded-2xl object-cover object-top aspect-[4/5] border border-slate-200"
            src={docInfo.image}
            alt={`Dr. ${docInfo.name}`}
          />
        </div>

        <div className="flex-1 border border-slate-200 rounded-2xl p-6 bg-white shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-2xl font-semibold text-slate-900">
                {docInfo.name}
                <img className="w-5" src={assets.verified_icon} alt="Verified" />
              </p>
              <div className="flex flex-wrap items-center gap-2 text-sm mt-2 text-slate-600">
                <p>{docInfo.degree} · {docInfo.speciality}</p>
                <span className="py-0.5 px-2 border border-slate-200 text-xs rounded-full bg-slate-50">
                  {docInfo.experience}
                </span>
                <span className={`py-0.5 px-2 text-xs rounded-full ${docInfo.available ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>
                  {docInfo.available ? "Available" : "Unavailable"}
                </span>
              </div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 min-w-[160px]">
              <p className="text-xs text-slate-500">Consultation fee</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{currencySymbol}{docInfo.fees}</p>
              <p className="text-xs text-slate-500 mt-1">per visit</p>
            </div>
          </div>

          <div className="mt-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              About <img src={assets.info_icon} alt="" className="w-4" />
            </p>
            <p className="text-sm text-slate-600 leading-6 mt-2 max-w-3xl">{docInfo.about}</p>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
              <p className="font-medium text-slate-900 mb-1">Clinic location</p>
              <p className="text-slate-600">{addressLine || "Address not provided"}</p>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
              <p className="font-medium text-slate-900 mb-1">Booking info</p>
              <p className="text-slate-600">30-minute slots · Next 7 days · Local time</p>
              <p className="text-slate-600 mt-1">{availableDaysCount > 0 ? `${availableDaysCount} day(s) with available slots` : "No slots currently available"}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Book an appointment</h3>
          <p className="text-sm text-slate-500 mt-1">Select a day and an available time slot. Slots are shown in your local time.</p>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Visit type</label>
              <select value={intake.visitType} onChange={(e)=>setIntake(p=>({...p, visitType:e.target.value, consultationMode: e.target.value==="telehealth" ? "video" : p.consultationMode}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm bg-white">
                <option value="new_consultation">New consultation</option>
                <option value="follow_up">Follow-up</option>
                <option value="telehealth">Telehealth (video)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Consultation mode</label>
              <select value={intake.visitType==="telehealth" ? "video" : intake.consultationMode} disabled={intake.visitType==="telehealth"} onChange={(e)=>setIntake(p=>({...p, consultationMode:e.target.value}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm bg-white disabled:bg-slate-50">
                <option value="in_person">In-person</option>
                <option value="video">Video</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Reason for visit <span className="text-red-500">*</span></label>
              <textarea value={intake.reason} onChange={(e)=>setIntake(p=>({...p, reason:e.target.value}))} rows="2" className="w-full p-3 border border-slate-300 rounded-lg text-sm" placeholder="Briefly describe your concern..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Symptoms (optional)</label>
              <textarea value={intake.symptoms} onChange={(e)=>setIntake(p=>({...p, symptoms:e.target.value}))} rows="2" className="w-full p-3 border border-slate-300 rounded-lg text-sm" placeholder="e.g. fever, pain, rash..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Medical history (optional)</label>
              <textarea value={intake.medicalHistory} onChange={(e)=>setIntake(p=>({...p, medicalHistory:e.target.value}))} rows="2" className="w-full p-3 border border-slate-300 rounded-lg text-sm" placeholder="Relevant conditions or past procedures" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Current medications (optional)</label>
              <input value={intake.medications} onChange={(e)=>setIntake(p=>({...p, medications:e.target.value}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm" placeholder="Medication names / doses" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Allergies (optional)</label>
              <input value={intake.allergies} onChange={(e)=>setIntake(p=>({...p, allergies:e.target.value}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm" placeholder="Drug/food allergies" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Insurance provider (optional)</label>
              <input value={intake.insuranceProvider} onChange={(e)=>setIntake(p=>({...p, insuranceProvider:e.target.value}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm" placeholder="Provider name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Policy / member number (optional)</label>
              <input value={intake.insurancePolicyNumber} onChange={(e)=>setIntake(p=>({...p, insurancePolicyNumber:e.target.value}))} className="w-full p-3 border border-slate-300 rounded-lg text-sm" placeholder="Policy number" />
            </div>
            <label className="md:col-span-2 flex items-start gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={intake.consentToTreatment} onChange={(e)=>setIntake(p=>({...p, consentToTreatment:e.target.checked}))} className="mt-1 rounded border-slate-300" />
              <span>I confirm the information provided is accurate and I consent to treatment and privacy policy terms for this appointment. <span className="text-red-500">*</span></span>
            </label>
          </div>

          <div className="mt-6">
            <p className="text-sm font-medium text-slate-700 mb-3">Select day</p>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {docSlots.map((day, index) => {
                const first = day[0]?.datetime;
                const dateObj = first || (() => { const d = new Date(); d.setDate(d.getDate() + index); return d; })();
                const isActive = slotIndex === index;
                const hasSlots = day.length > 0;
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => { setSlotIndex(index); setSlotTime(""); }}
                    className={`min-w-16 py-4 rounded-full border text-center transition ${isActive ? "bg-primary text-white border-primary" : hasSlots ? "border-slate-200 text-slate-700 hover:border-blue-300" : "border-slate-100 text-slate-300 bg-slate-50"}`}
                  >
                    <p className="text-xs font-medium">{daysOfWeek[dateObj.getDay()]}</p>
                    <p className="text-lg font-semibold">{dateObj.getDate()}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6">
            <p className="text-sm font-medium text-slate-700 mb-3">Select time</p>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {(docSlots[slotIndex] || []).length > 0 ? (
                (docSlots[slotIndex] || []).map((slot, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSlotTime(slot.time)}
                    className={`flex-shrink-0 px-5 py-2 rounded-full text-sm border transition ${slot.time === slotTime ? "bg-primary text-white border-primary" : "text-slate-600 border-slate-200 hover:border-blue-300"}`}
                  >
                    {slot.time.toLowerCase()}
                  </button>
                ))
              ) : (
                <p className="text-sm text-slate-500">No available slots for this day. Please choose another day.</p>
              )}
            </div>
          </div>

          {!token && (
            <div className="mt-6 p-3 rounded-lg bg-amber-50 border border-amber-100 text-sm text-amber-800">
              Please <button onClick={() => navigate('/login')} className="font-medium underline">log in</button> to book this appointment.
            </div>
          )}
          {!docInfo.available && <p className="mt-4 text-sm text-red-600">This doctor is currently unavailable for new bookings.</p>}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-fit">
          <h4 className="font-semibold text-slate-900">Booking summary</h4>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-3"><span className="text-slate-500">Doctor</span><span className="text-slate-800 font-medium text-right">{docInfo.name}</span></div>
            <div className="flex justify-between gap-3"><span className="text-slate-500">Speciality</span><span className="text-slate-800 text-right">{docInfo.speciality}</span></div>
            <div className="flex justify-between gap-3"><span className="text-slate-500">Date</span><span className="text-slate-800 text-right">{selectedSlot ? selectedSlot.datetime.toDateString() : "Select a slot"}</span></div>
            <div className="flex justify-between gap-3"><span className="text-slate-500">Time</span><span className="text-slate-800 text-right">{slotTime || "Select a slot"}</span></div>
            <div className="flex justify-between gap-3"><span className="text-slate-500">Visit type</span><span className="text-slate-800 text-right capitalize">{intake.visitType.replaceAll("_"," ")}</span></div>
            <div className="flex justify-between gap-3"><span className="text-slate-500">Mode</span><span className="text-slate-800 text-right">{intake.visitType==="telehealth" ? "Video" : (intake.consultationMode === "video" ? "Video" : "In-person")}</span></div>
            <div className="flex justify-between gap-3"><span className="text-slate-500">Fee</span><span className="text-slate-800 font-medium">{currencySymbol}{docInfo.fees}</span></div>
          </div>
          <button
            onClick={bookAppointment}
            disabled={booking || !docInfo.available}
            className={`mt-6 w-full bg-primary text-white px-6 py-3 rounded-lg font-medium transition ${booking || !docInfo.available ? "opacity-60 cursor-not-allowed" : "hover:bg-blue-700"}`}
          >
            {booking ? "Booking..." : "Confirm booking"}
          </button>
          <p className="text-xs text-slate-400 mt-3">You can manage payment and cancellation from My Appointments after booking.</p>
        </div>
      </div>

      <DoctorsDivision docId={docId} speciality={docInfo.speciality} />
    </div>
  );
};

export default Appointment;
