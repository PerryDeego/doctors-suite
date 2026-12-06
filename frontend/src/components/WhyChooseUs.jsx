import React from "react";
import { Link } from "react-router-dom";

const items = [
  {
    title: "Trusted specialists",
    text: "Browse doctor profiles by speciality, experience, and consultation details.",
  },
  {
    title: "Easy online booking",
    text: "See available slots and book appointments in minutes—no phone calls needed.",
  },
  {
    title: "Transparent payments",
    text: "Choose a payment method, view receipts, and see clear insurance 80/20 split details.",
  },
  {
    title: "Support & messaging",
    text: "Message doctors, get AI assistance for guidance, and contact support when you need help.",
  },
];

const WhyChooseUs = () => {
  return (
    <section className="py-14 border-t border-slate-200">
      <div className="flex flex-col lg:flex-row gap-10 items-start">
        <div className="lg:w-5/12">
          <p className="text-sm text-primary font-medium uppercase tracking-wide">Why choose Doctors Suite</p>
          <h2 className="text-3xl font-bold text-slate-900 mt-2">Everything you need to manage care</h2>
          <p className="text-slate-600 mt-3 leading-7">
            Doctors Suite makes healthcare access simple and transparent—from finding a doctor to booking, payment, and follow-up.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/doctors" onClick={() => window.scrollTo(0,0)} className="px-5 py-2.5 bg-primary text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
              Find a doctor
            </Link>
            <Link to="/contact" onClick={() => window.scrollTo(0,0)} className="px-5 py-2.5 border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
              Contact support
            </Link>
          </div>
        </div>

        <div className="lg:w-7/12 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
          {items.map((item) => (
            <div key={item.title} className="flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-primary flex items-center justify-center font-bold flex-shrink-0">✓</div>
              <div>
                <h3 className="font-semibold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-6">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
