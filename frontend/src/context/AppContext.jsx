import React, { createContext, useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import { toast } from "react-toastify";
import { assets, specialityData } from "../assets/assets_frontend/assets";

export const AppContext = createContext(null);

const AppContextProvider = ({ children }) => {
  const backendURL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
  const currencySymbol = "$";
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [doctors, setDoctors] = useState([]);
  const [userData, setUserData] = useState(null);
  const [loadingDoctors, setLoadingDoctors] = useState(false);

  const specialties = useMemo(() => specialityData.map((s) => s.speciality), []);

  const authHeaders = useMemo(
    () => (token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
    [token]
  );

  const saveToken = (newToken) => {
    if (newToken) {
      localStorage.setItem("token", newToken);
      setToken(newToken);
    } else {
      localStorage.removeItem("token");
      setToken("");
    }
  };

  const logout = useCallback(() => {
    saveToken("");
    setUserData(null);
    toast.info("Logged out.");
  }, []);

  const getApiErrorMessage = (error, fallback) => {
    if (!error?.response) return "Unable to connect to server. Please make sure the backend is running.";
    if (error?.response?.status === 404) return "Requested service is unavailable (route not found). Please restart/update the backend server.";
    return error?.response?.data?.message || fallback;
  };

  const fetchDoctorsData = useCallback(async () => {
    try {
      setLoadingDoctors(true);
      const { data } = await axios.get(`${backendURL}/api/doctor/doctors-list`);
      if (data.success) {
        setDoctors(data.doctors || []);
      } else {
        toast.error(data.message || "Failed to load doctors.");
      }
    } catch (error) {
      console.error("Error retrieving doctor list:", error);
      toast.error(getApiErrorMessage(error, "Unable to load doctors."));
    } finally {
      setLoadingDoctors(false);
    }
  }, [backendURL]);

  const loadUserProfile = useCallback(async () => {
    if (!token) {
      setUserData(null);
      return;
    }
    try {
      const { data } = await axios.get(`${backendURL}/api/user/get-profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (data.success) {
        setUserData(data.user);
      } else {
        setUserData(null);
        if (data.message) toast.error(data.message);
      }
    } catch (error) {
      console.error("loadUserProfile error:", error);
      // if token invalid, clear it
      if (error?.response?.status === 401) {
        localStorage.removeItem("token");
        setToken("");
        setUserData(null);
      } else if (!error?.response) {
        // keep silent on background load except console; pages will show their own errors when acted on
      }
    }
  }, [backendURL, token]);

  useEffect(() => {
    fetchDoctorsData();
  }, [fetchDoctorsData]);

  // Keep doctor availability in sync with admin updates (e.g. availability toggles).
  useEffect(() => {
    const refresh = () => fetchDoctorsData();
    const onVisibility = () => { if (document.visibilityState === "visible") refresh(); };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisibility);
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, 15000);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearInterval(id);
    };
  }, [fetchDoctorsData]);

  useEffect(() => {
    loadUserProfile();
  }, [loadUserProfile]);

  const value = {
    assets,
    backendURL,
    currencySymbol,
    doctors,
    loadingDoctors,
    specialties,
    specialityData,
    token,
    setToken: saveToken,
    userData,
    setUserData,
    loadUserProfile,
    fetchDoctorsData,
    logout,
    authHeaders,
    getApiErrorMessage,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

AppContextProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export default AppContextProvider;
