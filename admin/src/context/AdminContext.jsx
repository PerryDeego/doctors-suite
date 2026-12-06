import { createContext, useState, useEffect, useCallback } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import { toast } from "react-toastify";
import { assets } from "../assets/assets_admin/assets";

export const AdminContext = createContext();

const AdminContextProvider = ({ children }) => {
  const [accessToken, setAccessTokenState] = useState(localStorage.getItem("accessToken") || "");
  const [portalRole, setPortalRole] = useState(localStorage.getItem("portalRole") || "admin");
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [dashData, setDashData] = useState(null);
  const [roles, setRoles] = useState([]);
  const endpoint = "/api/admin";
  const backendURL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";

  const setAccessToken = (token, role) => {
    if (token) localStorage.setItem("accessToken", token);
    else localStorage.removeItem("accessToken");
    if (role) { localStorage.setItem("portalRole", role); setPortalRole(role); }
    if (!token) { localStorage.removeItem("portalRole"); setPortalRole("admin"); }
    setAccessTokenState(token || "");
  };

  const auth = useCallback(() => ({ headers: { Authorization: `Bearer ${accessToken}` } }), [accessToken]);

  const apiError = (error, fallback) => {
    if (!error?.response) return "Unable to connect to server. Please make sure the backend is running.";
    if (error?.response?.status === 404) return "Requested endpoint was not found. Please restart/update the backend server.";
    return error?.response?.data?.message || fallback;
  };

  const getDoctorList = useCallback(async () => {
    if (!accessToken) return;
    try {
      const { data } = await axios.get(`${backendURL}${endpoint}/doctor-list`, auth());
      if (data.success) setDoctors(data.doctors || []);
      else toast.error(data.message || "Failed to load doctors.");
    } catch (error) {
      console.error("Error retrieving doctor list:", error);
      toast.error(apiError(error, "Unable to load doctors."));
      if (error?.response?.status === 401) setAccessToken("");
    }
  }, [accessToken, backendURL, auth]);

  const getDashData = useCallback(async () => {
    if (!accessToken) return;
    try {
      const { data } = await axios.get(`${backendURL}${endpoint}/dashboard`, auth());
      if (data.success) setDashData(data.dashData);
    } catch (error) {
      console.error("getDashData error:", error);
    }
  }, [accessToken, backendURL, auth]);

  const getAllAppointments = useCallback(async () => {
    if (!accessToken) return;
    try {
      const { data } = await axios.get(`${backendURL}${endpoint}/appointments`, auth());
      if (data.success) setAppointments(data.appointments || []);
      else toast.error(data.message || "Failed to load appointments.");
    } catch (error) {
      console.error("getAllAppointments error:", error);
      toast.error(apiError(error, "Unable to load appointments."));
    }
  }, [accessToken, backendURL, auth]);

  const getPatients = useCallback(async () => {
    if (!accessToken) return { success: false, message: "Not authenticated." };
    const fetchPatients = (path) => axios.get(`${backendURL}${endpoint}${path}`, auth());
    try {
      let data;
      try {
        ({ data } = await fetchPatients('/patients'));
      } catch (err) {
        // Backward compatibility if backend is older/newer route naming.
        if (err?.response?.status === 404) {
          try {
            ({ data } = await fetchPatients('/patient-list'));
          } catch (err2) {
            if (err2?.response?.status === 404) {
              // Fallback for stale backend process: derive unique patients from appointments.
              const apptRes = await axios.get(`${backendURL}${endpoint}/appointments`, auth());
              const appts = apptRes?.data?.appointments || [];
              const seen = new Set();
              const derived = [];
              for (const a of appts) {
                const id = String(a.userId || a.userData?._id || "");
                if (!id || seen.has(id)) continue;
                seen.add(id);
                derived.push({
                  _id: id,
                  name: a.userData?.name || "Patient",
                  email: a.userData?.email || "",
                  phone: a.userData?.phone || "",
                  image: a.userData?.image || "",
                  gender: a.userData?.gender || "",
                });
              }
              setPatients(derived);
              return {
                success: true,
                patients: derived,
                derived: true,
                message: "Patients endpoint missing on the running backend (stale server). Showing patients derived from appointments. Restart the backend to load full patient records.",
              };
            }
            throw err2;
          }
        } else {
          throw err;
        }
      }
      if (data.success) {
        setPatients(data.patients || []);
        return { success: true, patients: data.patients || [] };
      } else {
        const message = data.message || "Failed to load patients.";
        toast.error(message);
        return { success: false, message };
      }
    } catch (error) {
      console.error("getPatients error:", error);
      const message = apiError(error, "Unable to load patients.");
      toast.error(message);
      if (error?.response?.status === 401) setAccessToken("");
      return { success: false, message };
    }
  }, [accessToken, backendURL, auth]);

  useEffect(() => {
    if (accessToken) {
      getDoctorList();
      getDashData();
      getAllAppointments();
      getPatients();
    } else {
      setDoctors([]); setAppointments([]); setPatients([]); setDashData(null);
    }
  }, [accessToken, getDoctorList, getDashData, getAllAppointments, getPatients]);

  const changeDoctorAvailability = async (doctorId) => {
    try {
      const { data } = await axios.post(`${backendURL}${endpoint}/change-availability`, { doctorId }, auth());
      if (data.success) {
        toast.success(data.message || "Availability updated.");
        getDoctorList();
        getDashData();
      } else {
        toast.error(data.message || "Unable to update availability.");
      }
    } catch (error) {
      toast.error(apiError(error, "Unable to update availability."));
    }
  };

  const cancelAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(`${backendURL}${endpoint}/cancel-appointment`, { appointmentId }, auth());
      if (data.success) {
        toast.success(data.message);
        getAllAppointments();
        getDashData();
      } else {
        toast.error(data.message || "Unable to cancel appointment.");
      }
    } catch (error) {
      toast.error(apiError(error, "Unable to cancel appointment."));
    }
  };

  const completeAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(`${backendURL}${endpoint}/complete-appointment`, { appointmentId }, auth());
      if (data.success) {
        toast.success(data.message);
        getAllAppointments();
        getDashData();
      } else {
        toast.error(data.message || "Unable to update appointment.");
      }
    } catch (error) {
      toast.error(apiError(error, "Unable to update appointment."));
    }
  };

  const updateAppointment = async (payload) => {
    try {
      const { data } = await axios.post(`${backendURL}${endpoint}/update-appointment`, payload, auth());
      if (data.success) { toast.success(data.message); getAllAppointments(); getDashData(); }
      else toast.error(data.message || "Unable to update appointment.");
      return data;
    } catch (error) { toast.error(apiError(error, "Unable to update appointment.")); }
  };

  const updatePayment = async (payload) => {
    try {
      const { data } = await axios.post(`${backendURL}${endpoint}/update-payment`, payload, auth());
      if (data.success) { toast.success(data.message); getAllAppointments(); getDashData(); }
      else toast.error(data.message || "Unable to update payment.");
      return data;
    } catch (error) { toast.error(apiError(error, "Unable to update payment.")); }
  };

  const setPatientStatus = async (userId, isActive) => {
    try {
      const { data } = await axios.post(`${backendURL}${endpoint}/set-patient-status`, { userId, isActive }, auth());
      if (data.success) {
        toast.success(data.message);
        setPatients((prev) => prev.map((p) => (String(p._id) === String(userId) ? { ...p, isActive } : p)));
      } else {
        toast.error(data.message || "Unable to update patient status.");
      }
      return data;
    } catch (error) {
      const msg = apiError(error, "Unable to update patient status.");
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  const updatePatient = async (payload) => {
    try {
      const { data } = await axios.post(`${backendURL}${endpoint}/update-patient`, payload, auth());
      if (data.success) {
        toast.success(data.message || "User updated.");
        const updated = data.user || data.patient;
        if (updated?._id) setPatients((prev) => prev.map((p) => (String(p._id) === String(updated._id) ? { ...p, ...updated } : p)));
        else getPatients();
      } else {
        toast.error(data.message || "Unable to update user.");
      }
      return data;
    } catch (error) {
      const msg = apiError(error, "Unable to update user.");
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  const setPatientRole = async (userId, role) => {
    try {
      const { data } = await axios.post(`${backendURL}${endpoint}/set-patient-role`, { userId, role }, auth());
      if (data.success) {
        toast.success(data.message || "Role updated.");
        setPatients((prev) => prev.map((p) => (String(p._id) === String(userId) ? { ...p, role } : p)));
      } else {
        toast.error(data.message || "Unable to update role.");
      }
      return data;
    } catch (error) {
      const msg = apiError(error, "Unable to update role.");
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  const getRoles = useCallback(async () => {
    if (!accessToken) return;
    try {
      const { data } = await axios.get(`${backendURL}${endpoint}/roles`, auth());
      if (data.success) setRoles(data.roles || []);
      return data;
    } catch (error) {
      const msg = error?.response?.data?.message || "Unable to load roles.";
      return { success: false, message: msg };
    }
  }, [accessToken, backendURL, endpoint, auth]);

  const addRole = async (payload) => {
    try {
      const { data } = await axios.post(`${backendURL}${endpoint}/add-role`, payload, auth());
      if (data.success) { toast.success(data.message || "Role created."); getRoles(); }
      else toast.error(data.message || "Unable to create role.");
      return data;
    } catch (error) {
      const msg = apiError(error, "Unable to create role.");
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  const updateRole = async (payload) => {
    try {
      const { data } = await axios.post(`${backendURL}${endpoint}/update-role`, payload, auth());
      if (data.success) { toast.success(data.message || "Role updated."); getRoles(); getPatients(); }
      else toast.error(data.message || "Unable to update role.");
      return data;
    } catch (error) {
      const msg = apiError(error, "Unable to update role.");
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  const deleteRole = async (payload) => {
    try {
      const { data } = await axios.post(`${backendURL}${endpoint}/delete-role`, payload, auth());
      if (data.success) { toast.success(data.message || "Role deleted."); getRoles(); getPatients(); }
      else toast.error(data.message || "Unable to delete role.");
      return data;
    } catch (error) {
      const msg = apiError(error, "Unable to delete role.");
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  const addUser = async (payload) => {
    try {
      const { data } = await axios.post(`${backendURL}${endpoint}/add-user`, payload, auth());
      if (data.success) { toast.success(data.message || "User created."); getPatients(); }
      else toast.error(data.message || "Unable to create user.");
      return data;
    } catch (error) {
      const msg = apiError(error, "Unable to create user.");
      toast.error(msg);
      return { success: false, message: msg };
    }
  };

  const value = {
    accessToken, portalRole, assets, backendURL, endpoint, setAccessToken,
    doctors, getDoctorList, changeDoctorAvailability,
    appointments, getAllAppointments, cancelAppointment, completeAppointment, updatePayment,
    patients, getPatients, setPatientStatus, updatePatient, setPatientRole, addUser,
    roles, getRoles, addRole, updateRole, deleteRole,
    dashData, getDashData, authHeaders: auth(),
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
};

AdminContextProvider.propTypes = { children: PropTypes.node.isRequired };

export default AdminContextProvider;
