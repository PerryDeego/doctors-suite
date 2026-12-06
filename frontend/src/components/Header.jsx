import React from "react";
import { Link } from "react-router-dom";
import { assets } from "../assets/assets_frontend/assets";

const Header = () => {
  const { group_profiles, arrow_icon, header_img } = assets;

  return (
    <header className="flex flex-col md:flex-row flex-wrap bg-primary-gradient rounded-2xl px-6 md:px-10 lg:px-20 overflow-hidden">
      {/* Left Section */}
      <div className="md:w-1/2 flex flex-col items-start justify-center gap-5 py-10 md:py-[8vw]">
        <p className="inline-flex items-center gap-2 text-blue-100 text-sm bg-white/10 px-3 py-1 rounded-full border border-white/20">
          Trusted care, made simple
        </p>
        <h1 className="text-3xl md:text-4xl lg:text-5xl text-white font-semibold leading-tight">
          Book appointments <br /> with trusted doctors
        </h1>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 text-white/90 text-sm font-light">
          <img
            className="w-28"
            src={group_profiles}
            alt="Group of doctors"
            loading="lazy"
          />
          <p className="max-w-md leading-6">
            Browse specialists, check availability, and schedule your visit in minutes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/doctors"
            onClick={() => window.scrollTo(0, 0)}
            className="flex items-center gap-2 bg-white px-7 py-3 rounded-full text-slate-700 text-sm hover:scale-105 transition-all duration-300 font-medium"
          >
            Book appointment
            <img className="w-3" src={arrow_icon} alt="" loading="lazy" />
          </Link>
          <a
            href="#speciality"
            className="px-7 py-3 rounded-full border border-white/40 text-white text-sm hover:bg-white/10 transition-colors"
          >
            Browse specialities
          </a>
        </div>
      </div>

      {/* Right Section */}
      <div className="md:w-1/2 relative min-h-[260px] md:min-h-0">
        <img
          className="w-full md:absolute bottom-0 h-auto rounded-lg"
          src={header_img}
          alt="Doctor consultation"
          loading="lazy"
        />
      </div>
    </header>
  );
};

export default Header;
