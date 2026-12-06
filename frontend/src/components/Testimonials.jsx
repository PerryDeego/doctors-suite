import React from "react";
import { Link } from "react-router-dom";

const testimonials = [
  {
    name: "Regina Miles",
    role: "Patient",
    image: "https://randomuser.me/api/portraits/women/44.jpg",
    quote: "Booking was simple and fast. I found a specialist, chose a time slot, and got confirmation without any hassle.",
  },
  {
    name: "James Carter",
    role: "Patient",
    image: "https://randomuser.me/api/portraits/men/32.jpg",
    quote: "I liked being able to see my appointments and payment details in one place. The process felt clear and organized.",
  },
  {
    name: "Amina Yusuf",
    role: "Patient",
    image: "https://randomuser.me/api/portraits/women/68.jpg",
    quote: "The messaging and support options made it easy to get help when I had questions. It saved me time and gave me confidence.",
  },
];

const Testimonials = () => {
  return (
    <section className="py-14 border-t border-slate-200">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-primary font-medium uppercase tracking-wide">Testimonials</p>
          <h2 className="text-3xl font-bold text-slate-900 mt-2">Patients value a simpler experience</h2>
          <p className="text-slate-600 mt-3 max-w-2xl">A smoother way to book care, manage appointments, and stay informed.</p>
        </div>
        <Link to="/about#testimonials" onClick={() => window.scrollTo(0,0)} className="text-sm text-primary font-medium hover:underline">
          Learn more about Doctors Suite
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {testimonials.map((t, i) => (
          <div key={t.name} className={i < testimonials.length - 1 ? "md:border-r md:border-slate-200 md:pr-8" : ""}>
            <div className="text-amber-400 text-lg mb-3" aria-label="5 star rating">★★★★★</div>
            <p className="text-slate-600 text-sm leading-7 mb-5">“{t.quote}”</p>
            <div className="flex items-center gap-3">
              <img src={t.image} alt={t.name} className="w-11 h-11 rounded-full object-cover bg-slate-100" loading="lazy" />
              <div>
                <p className="font-semibold text-slate-900 text-sm">{t.name}</p>
                <p className="text-slate-500 text-xs">{t.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Testimonials;
