import React, { useContext, useState } from "react";
import { AdminContext } from "../context/AdminContext";
import { DoctorContext } from "../context/DoctorContext";
import { toast } from "react-toastify";
import { FaEnvelope, FaLock } from "react-icons/fa";
import axios from "axios";

const Login = () => {
  const { setAccessToken, backendURL } = useContext(AdminContext);
  const { setDToken } = useContext(DoctorContext);
  const [mode, setMode] = useState("Admin"); // Admin | Doctor | HR
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const url = mode === "Doctor" ? `${backendURL}/api/doctor/login` : `${backendURL}/api/admin/login`;
      const { data } = await axios.post(url, { email, password });
      if (data.success && data.token) {
        if (mode === "Doctor") {
          setDToken(data.token);
        } else {
          // HR uses admin portal session (configure HR_EMAIL/HR_PASSWORD on backend)
          setAccessToken(data.token, mode === "HR" ? "hr" : "admin");
        }
        toast.success(data.message || "Login successful.");
      } else {
        toast.error(data.message || "Login failed.");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Unable to login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-100 flex items-center justify-center min-h-screen px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
        <p className="text-sm font-medium text-primary text-center">Doctors Suite</p>
        <h2 className="text-2xl font-bold text-center mt-2 mb-2 text-slate-900">{mode} login</h2>
        <p className="text-center text-sm text-slate-500 mb-6">{mode === "Doctor" ? "Access your appointments and messages." : mode === "HR" ? "Access HR and financial summaries." : "Manage the platform."}</p>

        <div className="flex mb-5 bg-slate-100 rounded-lg p-1">
          {["Admin","HR","Doctor"].map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)} className={`flex-1 py-2 text-sm rounded-md font-medium transition ${mode===m ? "bg-white text-primary shadow-sm" : "text-slate-600 hover:text-slate-900"}`}>
              {m}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmitHandler} className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Email</span>
            <div className="relative mt-1">
              <FaEnvelope className="absolute left-3 top-3.5 text-slate-400" />
              <input type="email" placeholder={mode==="Doctor" ? "doctor@example.com" : mode==="HR" ? "hr@doctorssuite.com" : "admin@doctorssuite.com"} required value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 pl-10 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-primary" autoComplete="email" />
            </div>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Password</span>
            <div className="relative mt-1">
              <FaLock className="absolute left-3 top-3.5 text-slate-400" />
              <input type="password" placeholder="Password" required value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 pl-10 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-primary" autoComplete="current-password" />
            </div>
          </label>

          <button type="submit" disabled={loading}
            className={`w-full h-12 bg-primary text-white rounded-lg font-medium hover:bg-blue-700 transition ${loading ? "opacity-60 cursor-not-allowed" : ""}`}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="mt-6 text-xs text-slate-500 text-center">
          {mode === "Doctor" ? "Use the doctor account created by the admin." : mode === "HR" ? "Use HR credentials configured on the server (HR_EMAIL/HR_PASSWORD)." : "Use admin credentials configured on the server."}
        </p>
      </div>
    </div>
  );
};

export default Login;
