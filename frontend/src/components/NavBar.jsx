import React, { useContext, useEffect, useRef, useState } from "react";
import { AppContext } from "../context/AppContext";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { FaHome } from "react-icons/fa";
import { MdSupport, MdLocationOn, MdCall, MdTimer } from "react-icons/md";

const NavBar = () => {
  const { assets, token, userData, logout } = useContext(AppContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const profileRef = useRef(null);

  const handleLogout = () => {
    logout();
    setShowProfileMenu(false);
    setShowMobileMenu(false);
    navigate("/");
  };

  useEffect(() => {
    setShowProfileMenu(false);
    setShowMobileMenu(false);
  }, [location.pathname]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfileMenu(false);
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div>
      <div className="hidden md:flex items-center justify-between px-4 py-2 text-sm text-slate-600 bg-slate-50 border-b border-slate-100">
           <span className="flex items-center gap-2"><MdTimer className="text-primary" /><span>Mon - Sat: 9:00 AM - 6:00 PM</span></span>
        <a href="mailto:support@doctorsuites.com" className="flex items-center hover:text-primary">
          <MdSupport className="mr-2 text-primary" />
          support@doctorsuites.com
        </a>
        <a href="tel:+1823456513456" className="flex items-center hover:text-primary">
          <MdCall className="mr-2 text-primary" />
          <span className="ml-1">+1 823-4565-13456</span>
        </a>
        <span className="flex items-center">
          <MdLocationOn className="mr-2 text-primary" />
          145 NW Ave, New York, USA
        </span>
      </div>
      <nav className="flex items-center justify-between text-sm py-4 mb-5 border-b border-slate-200">
        <img
          className="w-44 cursor-pointer"
          src={assets.logo}
          alt="Doctors Suite logo"
          onClick={() => navigate("/")}
        />

        <ul className="hidden md:flex items-center gap-2 font-medium">
          {[
            { path: "/", label: "HOME" },
            { path: "/doctors", label: "DOCTORS" },
            { path: "/about", label: "ABOUT" },
            { path: "/contact", label: "CONTACT" },
            ...(token ? [{ path: "/chat", label: "MESSAGES" }] : []),
          ].map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `relative flex items-center px-3 py-2 rounded-md transition ${
                  isActive ? "bg-blue-50 text-primary" : "text-slate-700 hover:bg-slate-100"
                }`
              }
            >
              {item.path === "/" ? <FaHome className="mr-2 text-primary" /> : null}
              {item.label}
            </NavLink>
          ))}
        </ul>

        <div className="flex items-center gap-4">
          {token ? (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => setShowProfileMenu((p) => !p)}
                aria-haspopup="menu"
                aria-expanded={showProfileMenu}
              >
                <img
                  className="w-9 h-9 rounded-full object-cover border border-slate-200 bg-slate-100"
                  src={userData?.image || assets.profile_pic}
                  alt="Profile"
                  onError={(e) => { e.currentTarget.src = assets.profile_pic; }}
                />
                <span className="hidden sm:block text-slate-700 max-w-28 truncate">
                  {userData?.name?.split(" ")[0] || "Account"}
                </span>
              </button>
              {showProfileMenu && (
                <div className="absolute top-full right-0 mt-2 min-w-48 bg-white rounded-lg shadow-lg border border-slate-100 p-2 z-30">
                  <button className="w-full text-left px-3 py-2 rounded hover:bg-slate-50 text-slate-700" onClick={() => { navigate("/my-profile"); setShowProfileMenu(false); }}>My Profile</button>
                  <button className="w-full text-left px-3 py-2 rounded hover:bg-slate-50 text-slate-700" onClick={() => { navigate("/my-appointments"); setShowProfileMenu(false); }}>My Appointments</button>
                  <button className="w-full text-left px-3 py-2 rounded hover:bg-slate-50 text-slate-700" onClick={() => { navigate("/chat"); setShowProfileMenu(false); }}>Messages</button>
                  <button className="w-full text-left px-3 py-2 rounded hover:bg-red-50 text-red-600" onClick={handleLogout}>Logout</button>
                </div>
              )}
            </div>
          ) : (
            <button
              className="bg-primary text-white px-6 py-2.5 rounded-full font-medium hover:bg-blue-700 transition hidden md:block"
              onClick={() => navigate("/login")}
            >
              Create account
            </button>
          )}

          <button className="md:hidden p-1" onClick={() => setShowMobileMenu((p) => !p)} aria-label="Toggle menu">
            <img className="w-6" src={assets.menu_icon} alt="" />
          </button>
        </div>
      </nav>

      {showMobileMenu && (
        <div className="md:hidden bg-white shadow-lg rounded-lg border border-slate-100 p-4 mb-4">
          <ul className="flex flex-col gap-1">
            {[
              { path: "/", label: "HOME" },
              { path: "/doctors", label: "DOCTORS" },
              { path: "/about", label: "ABOUT" },
              { path: "/contact", label: "CONTACT" },
              ...(token ? [{ path: "/chat", label: "MESSAGES" }] : []),
            ].map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center px-3 py-2 rounded ${
                    isActive ? "bg-blue-50 text-primary" : "text-slate-700 hover:bg-slate-100"
                  }`
                }
                onClick={() => setShowMobileMenu(false)}
              >
                {item.path === "/" ? <FaHome className="mr-2 text-primary" /> : null}
                {item.label}
              </NavLink>
            ))}
            {!token && (
              <button
                className="mt-2 bg-primary text-white px-4 py-2 rounded-md"
                onClick={() => { navigate("/login"); setShowMobileMenu(false); }}
              >
                Create account
              </button>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default NavBar;
