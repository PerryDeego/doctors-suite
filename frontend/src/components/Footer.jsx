import React, { useContext } from "react";
import { AppContext } from "../context/AppContext";
import { MdLocationOn, MdCall, MdEmail, MdTimer } from "react-icons/md";
import { Link } from "react-router-dom";

const Footer = () => {
  const { assets } = useContext(AppContext);
  const currentDate = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-slate-200 pt-10 pb-6">
      <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr] gap-10 text-sm">
        <div>
          <img className="mb-5 w-40" src={assets.logo} alt="Doctors Suite logo" />
          <p className="text-slate-600 leading-7 max-w-md">
            Doctors Suite makes it easy to find trusted specialists, book appointments, and manage your care in one place.
          </p>
        </div>

        <div>
          <p className="text-base text-slate-900 font-semibold mb-4">Company</p>
          <ul className="flex flex-col gap-2 text-slate-600">
            <li><Link to="/" className="hover:text-primary">Home</Link></li>
            <li><Link to="/doctors" className="hover:text-primary">Doctors</Link></li>
            <li><Link to="/about" className="hover:text-primary">About</Link></li>
            <li><Link to="/contact" className="hover:text-primary">Contact</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-base text-slate-900 font-semibold mb-4">Get in touch</p>
          <ul className="flex flex-col gap-3 text-slate-600">
            <li className="flex items-start gap-2"><MdLocationOn className="text-primary mt-0.5" /><span>145 NW Ave, New York, USA</span></li>
            <li className="flex items-center gap-2"><MdCall className="text-primary" /><a href="tel:+1823456513456" className="hover:text-primary">+1 823-4565-13456</a></li>
            <li className="flex items-center gap-2"><MdEmail className="text-primary" /><a href="mailto:support@doctorsuites.com" className="hover:text-primary">support@doctorsuites.com</a></li>
            <li className="flex items-center gap-2"><MdTimer className="text-primary" /><span>Mon - Sat: 9:00 AM - 6:00 PM</span></li>
          </ul>
        </div>
      </div>

      <p className="pt-6 mt-8 border-t border-slate-100 text-sm text-center text-slate-500">
        &copy; {currentDate} Doctors Suite. All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;
