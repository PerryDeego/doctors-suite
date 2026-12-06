import React from "react";

const steps = [
  {
    title: "Find the right doctor",
    text: "Browse by speciality, compare profiles, and choose a doctor that fits your needs.",
  },
  {
    title: "Book a time slot",
    text: "Pick an available day and time, add visit details, and confirm in a few clicks.",
  },
  {
    title: "Manage your visit",
    text: "Track appointments, reschedule when needed, view receipts, and message for support.",
  },
];

const HowItWorks = () => {
  return (
    <section className="py-14 border-t border-slate-200">
      <div className="max-w-2xl mb-10">
        <p className="text-sm text-primary font-medium uppercase tracking-wide">How it works</p>
        <h2 className="text-3xl font-bold text-slate-900 mt-2">Book care in 3 simple steps</h2>
        <p className="text-slate-600 mt-3">
          A clear experience from finding a specialist to managing your appointment.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {steps.map((step, index) => (
          <div key={step.title} className="relative">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-10 h-10 rounded-full bg-blue-50 text-primary flex items-center justify-center font-semibold border border-blue-100">
                {index + 1}
              </div>
              {index < steps.length - 1 && <div className="hidden md:block h-px bg-slate-200 flex-1" />}
            </div>
            <h3 className="text-lg font-semibold text-slate-900">{step.title}</h3>
            <p className="text-sm text-slate-600 mt-2 leading-6 max-w-sm">{step.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default HowItWorks;
