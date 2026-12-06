import React from "react";
import { assets } from "../assets/assets_frontend/assets";
import { useNavigate } from "react-router-dom";

const Banner = () => {
  const navigate = useNavigate();

  return (
    <div className="flex bg-primary-gradient rounded-2xl px-6 sm:px-10 md:px-14 lg:px-12 my-20 overflow-hidden">
      <div className="flex-1 py-10 sm:py-12 md:py-16 lg:py-20">
        <p className="text-blue-100 text-sm font-medium uppercase tracking-wide">Ready to get started?</p>
        <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold text-white leading-tight mt-3">
          <p>Book appointments with</p>
          <p className="mt-2">trusted specialists</p>
        </div>
        <p className="text-white/90 mt-4 max-w-lg text-sm sm:text-base leading-7">
          Create an account to manage appointments, view receipts, and message your doctor in one place.
        </p>
        <div className="flex flex-wrap gap-3 mt-6">
          <button
            className="bg-white text-sm sm:text-base text-slate-700 px-8 py-3 rounded-full hover:scale-105 transition-all font-medium"
            onClick={() => { navigate("/doctors"); window.scrollTo(0, 0); }}
          >
            Browse doctors
          </button>
          <button
            className="border border-white/40 text-white text-sm sm:text-base px-8 py-3 rounded-full hover:bg-white/10 transition-colors font-medium"
            onClick={() => { navigate("/login"); window.scrollTo(0, 0); }}
          >
            Create account
          </button>
        </div>
      </div>
      <div className="hidden md:flex md:w-1/2 lg:w-[360px] items-end justify-end">
        <img className="w-full max-w-sm" src={assets.appointment_img} alt="Doctor appointment" loading="lazy" />
      </div>
    </div>
  );
};

export default Banner;
