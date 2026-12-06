import { createContext, useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import { toast } from "react-toastify";

export const DoctorContext = createContext();

const DoctorContextProvider = ({ children }) => {
  const [dToken, setDTokenState] = useState(localStorage.getItem("dToken") || "");
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [doctorAppointments, setDoctorAppointments] = useState([]);
  const [doctorDash, setDoctorDash] = useState(null);
  const [doctorConversations, setDoctorConversations] = useState([]);
  const backendURL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

  const setDToken = (token) => {
    if (token) localStorage.setItem("dToken", token);
    else localStorage.removeItem("dToken");
    setDTokenState(token || "");
  };

  const auth = useCallback(() => ({ headers: { Authorization: `Bearer ${dToken}` } }), [dToken]);
  const apiError = (e, fallback) => {
    if (!e?.response) return "Unable to connect to server. Please make sure the backend is running.";
    if (e?.response?.status === 404) return "Requested endpoint was not found. Please restart/update the backend server.";
    return e?.response?.data?.message || fallback;
  };

  const getDoctorProfile = useCallback(async () => {
    if (!dToken) return;
    try {
      const { data } = await axios.get(`${backendURL}/api/doctor/profile`, auth());
      if (data.success) setDoctorProfile(data.doctor);
    } catch (e) { if (e?.response?.status === 401) setDToken(""); }
  }, [dToken, backendURL, auth]);

  const getDoctorAppointments = useCallback(async () => {
    if (!dToken) return;
    try {
      const { data } = await axios.get(`${backendURL}/api/doctor/appointments`, auth());
      if (data.success) setDoctorAppointments(data.appointments || []);
    } catch (e) { console.error(e); }
  }, [dToken, backendURL, auth]);

  const getDoctorDash = useCallback(async () => {
    if (!dToken) return;
    try {
      const { data } = await axios.get(`${backendURL}/api/doctor/dashboard`, auth());
      if (data.success) setDoctorDash(data.dashData);
    } catch (e) { console.error(e); }
  }, [dToken, backendURL, auth]);

  const getDoctorConversations = useCallback(async () => {
    if (!dToken) return;
    try {
      const { data } = await axios.get(`${backendURL}/api/doctor/chat/conversations`, auth());
      if (data.success) setDoctorConversations(data.conversations || []);
    } catch (e) { console.error(e); }
  }, [dToken, backendURL, auth]);

  useEffect(() => {
    if (dToken) { getDoctorProfile(); getDoctorAppointments(); getDoctorDash(); getDoctorConversations(); }
    else { setDoctorProfile(null); setDoctorAppointments([]); setDoctorDash(null); setDoctorConversations([]); }
  }, [dToken, getDoctorProfile, getDoctorAppointments, getDoctorDash, getDoctorConversations]);

  const cancelAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(`${backendURL}/api/doctor/cancel-appointment`, { appointmentId }, auth());
      if (data.success) { toast.success(data.message); getDoctorAppointments(); getDoctorDash(); }
      else toast.error(data.message);
    } catch (e) { toast.error(apiError(e, "Unable to cancel.")); }
  };

  const completeAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(`${backendURL}/api/doctor/complete-appointment`, { appointmentId }, auth());
      if (data.success) { toast.success(data.message); getDoctorAppointments(); getDoctorDash(); }
      else toast.error(data.message);
    } catch (e) { toast.error(apiError(e, "Unable to update.")); }
  };

  const updatePayment = async (payload) => {
    try {
      const { data } = await axios.post(`${backendURL}/api/doctor/update-payment`, payload, auth());
      if (data.success) { toast.success(data.message); getDoctorAppointments(); getDoctorDash(); }
      else toast.error(data.message);
      return data;
    } catch (e) { toast.error(apiError(e, "Unable to update payment.")); }
  };

  const updateAppointment = async (payload) => {
    try {
      const { data } = await axios.post(`${backendURL}/api/doctor/update-appointment`, payload, auth());
      if (data.success) { toast.success(data.message); getDoctorAppointments(); getDoctorDash(); }
      else toast.error(data.message || "Unable to update appointment.");
      return data;
    } catch (e) { toast.error(apiError(e, "Unable to update appointment.")); }
  };

  const value = { dToken, setDToken, backendURL, authHeaders: auth(), doctorProfile, setDoctorProfile, getDoctorProfile,
    doctorAppointments, getDoctorAppointments, doctorDash, getDoctorDash, cancelAppointment, completeAppointment, updatePayment, updateAppointment,
    doctorConversations, getDoctorConversations };
  return <DoctorContext.Provider value={value}>{children}</DoctorContext.Provider>;
};

DoctorContextProvider.propTypes = { children: PropTypes.node.isRequired };
export default DoctorContextProvider;
