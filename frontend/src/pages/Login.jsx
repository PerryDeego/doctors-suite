import React, { useContext, useEffect, useState } from "react";
import { AppContext } from "../context/AppContext";
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  const { token, setToken, backendURL, loadUserProfile } = useContext(AppContext);

  const [mode, setMode] = useState("login"); // login | register | forgot | reset
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [devResetToken, setDevResetToken] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => { if (token) navigate("/"); }, [token, navigate]);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      if (mode === "forgot") {
        const { data } = await axios.post(`${backendURL}/api/user/forgot-password`, { email });
        if (data.success) {
          toast.success(data.message || "If an account exists, reset instructions are available.");
          if (data.devResetToken) { setDevResetToken(data.devResetToken); setResetToken(data.devResetToken); setMode("reset"); }
        } else toast.error(data.message || "Unable to process request.");
        return;
      }
      if (mode === "reset") {
        const { data } = await axios.post(`${backendURL}/api/user/reset-password`, { token: resetToken, password });
        if (data.success) {
          toast.success(data.message || "Password reset successful. Please log in.");
          setPassword(""); setResetToken(""); setDevResetToken(""); setMode("login");
        } else toast.error(data.message || "Unable to reset password.");
        return;
      }

      const isLogin = mode === "login";
      const endpoint = isLogin ? "/api/user/login" : "/api/user/register";
      const payload = isLogin ? { email, password } : { name, email, password };
      const { data } = await axios.post(`${backendURL}${endpoint}`, payload);

      if (data.success && data.token) {
        setToken(data.token);
        toast.success(data.message || (isLogin ? "Logged in." : "Account created."));
        await loadUserProfile();
        navigate("/");
      } else {
        toast.error(data.message || "Something went wrong.");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Unable to complete request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const title = mode === "login" ? "Welcome back" : mode === "register" ? "Create your account" : mode === "forgot" ? "Reset your password" : "Set a new password";
  const subtitle = mode === "login" ? "Log in to manage appointments and your profile."
    : mode === "register" ? "Sign up to book appointments with trusted specialists."
    : mode === "forgot" ? "Enter your email. In this local/dev setup, a reset token will be shown if email delivery is not configured."
    : "Enter the reset token and choose a new password.";

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
        <div className="mb-6 text-center">
          <p className="text-sm font-medium text-primary tracking-wide uppercase">Doctors Suite</p>
          <h1 className="text-3xl font-bold text-slate-900 mt-2">{title}</h1>
          <p className="text-slate-500 mt-2 text-sm">{subtitle}</p>
        </div>

        <form onSubmit={onSubmitHandler} className="space-y-4">
          {mode === "register" && (
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Full name</span>
              <div className="relative mt-1">
                <FaUser className="absolute left-3 top-3.5 text-slate-400" />
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3 pl-10 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500" placeholder="Jane Doe" autoComplete="name" />
              </div>
            </label>
          )}

          {(mode === "login" || mode === "register" || mode === "forgot") && (
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Email</span>
              <div className="relative mt-1">
                <FaEnvelope className="absolute left-3 top-3.5 text-slate-400" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 pl-10 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500" placeholder="you@example.com" autoComplete="email" />
              </div>
            </label>
          )}

          {mode === "reset" && (
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Reset token</span>
              <input type="text" required value={resetToken} onChange={(e) => setResetToken(e.target.value)} className="mt-1 w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500" placeholder="Paste reset token" />
              {devResetToken && <p className="text-xs text-amber-700 mt-2 bg-amber-50 border border-amber-100 rounded p-2">Dev token: <span className="font-mono break-all">{devResetToken}</span></p>}
            </label>
          )}

          {(mode === "login" || mode === "register" || mode === "reset") && (
            <label className="block">
              <span className="text-sm font-medium text-slate-700">{mode === "reset" ? "New password" : "Password"}</span>
              <div className="relative mt-1">
                <FaLock className="absolute left-3 top-3.5 text-slate-400" />
                <input type={showPassword ? "text" : "password"} required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 pl-10 pr-10 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-500" placeholder={mode === "login" ? "Enter your password" : "At least 8 characters"} autoComplete={mode === "login" ? "current-password" : "new-password"} />
                <button type="button" onClick={() => setShowPassword((p) => !p)} className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600" aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </label>
          )}

          {mode === "login" && (
            <div className="text-right">
              <button type="button" onClick={() => setMode("forgot")} className="text-sm text-primary hover:underline">Forgot password?</button>
            </div>
          )}

          <button type="submit" disabled={isSubmitting} className={`w-full h-12 bg-primary text-white rounded-lg font-medium hover:bg-blue-700 transition ${isSubmitting ? "opacity-60 cursor-not-allowed" : ""}`}>
            {isSubmitting ? "Please wait..." : mode === "login" ? "Log in" : mode === "register" ? "Create account" : mode === "forgot" ? "Send reset token" : "Reset password"}
          </button>
        </form>

        <p className="mt-6 text-sm text-center text-slate-600">
          {mode === "login" ? "Don't have an account?" : mode === "register" ? "Already have an account?" : "Remembered your password?"}{" "}
          <button type="button" className="text-primary font-medium hover:underline" onClick={() => { setMode(mode === "login" ? "register" : "login"); setDevResetToken(""); }}>
            {mode === "login" ? "Sign up" : "Log in"}
          </button>
        </p>
        {mode === "forgot" && (
          <p className="text-center text-xs text-slate-500 mt-3">
            Have a token already? <button type="button" onClick={() => setMode("reset")} className="text-primary hover:underline">Enter reset token</button>
          </p>
        )}
      </div>
    </div>
  );
};

export default Login;
