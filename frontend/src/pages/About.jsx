import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { assets } from "../assets/assets_frontend/assets";

const faqs = [
  {
    q: "How do I book an appointment?",
    a: "Browse doctors by speciality, open a doctor profile, choose an available day and time slot, then confirm your booking. You can manage your appointments from the My Appointments page.",
  },
  {
    q: "Can I pay online?",
    a: "Yes. Depending on the appointment, you can choose a payment method such as card, mobile money, bank transfer, cash, or insurance. Some methods are marked as pending confirmation until reviewed.",
  },
  {
    q: "How does insurance billing work?",
    a: "When insurance is selected, the payment is split 80/20: 80% is assigned to insurance (pending confirmation) and 20% is recorded as the patient copay. A receipt shows the split for transparency.",
  },
  {
    q: "Can I chat with a doctor or get help?",
    a: "Yes. Patients can use Messages to chat with doctors for appointment-related questions. You can also use the AI assistant for general guidance and contact support for help using the platform.",
  },
  {
    q: "Is my information safe?",
    a: "We use account-based access controls and authenticated sessions for patient actions. Only share medical information you are comfortable providing, and contact support if you notice unusual account activity.",
  },
];

const About = () => {
  const images = [
    { src: assets.about_image_1, alt: "Doctors Suite clinic care" },
    { src: assets.about_image_2, alt: "Medical consultation" },
    { src: assets.about_image_3, alt: "Patient support" },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [showMoreWhatWeDo, setShowMoreWhatWeDo] = useState(false);
  const [showMoreAbout, setShowMoreAbout] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 3500);
    return () => clearInterval(intervalId);
  }, [images.length]);

  return (
    <div id="about" className="py-10 text-slate-800">
      <div className="container mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-sm text-primary font-medium uppercase tracking-wide">About us</p>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 mt-2">
            Welcome to <span className="text-primary">Doctors Suite</span>
          </h1>
          <p className="text-lg text-slate-600 mt-4 max-w-3xl mx-auto">
            Doctors Suite brings trusted specialists, easy booking, secure account access, and patient support into one place.
          </p>
        </div>

        {/* Intro / What we do */}
        <div className="flex flex-col lg:flex-row items-center gap-8 mb-14">
          <div className="lg:w-1/2 w-full">
            <div className="border border-slate-200 shadow-sm overflow-hidden rounded-2xl bg-white">
              <div className="relative h-[380px] sm:h-[450px]">
                <img
                  src={images[currentIndex].src}
                  alt={images[currentIndex].alt}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                  {images.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentIndex(i)}
                      aria-label={`Show image ${i + 1}`}
                      className={`w-2.5 h-2.5 rounded-full ${i === currentIndex ? "bg-white" : "bg-white/50"}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:w-1/2 w-full">
            <p className="text-sm text-primary font-medium uppercase tracking-wide">What we do</p>
            <h2 className="text-3xl font-semibold mt-2 mb-4 text-slate-900">Care that’s easier to access</h2>
            <p className="mb-4 text-slate-600 leading-7">
              Doctors Suite connects patients with medical specialists across key areas of care. From finding the right doctor to booking a visit and managing appointments, we make the process simple and transparent.
            </p>
            <p className="text-slate-600 leading-7">
              Our platform supports coordinated care by helping patients choose the right speciality, view doctor profiles, and communicate through the right channels.
            </p>

            {showMoreWhatWeDo && (
              <div className="mt-4 space-y-3 text-slate-600 leading-7" id="what-we-do-more">
                <p>
                  <span className="font-medium text-slate-800">For patients:</span> search specialists, book available slots, track appointments, review payment/receipt details, and get support when you need it.
                </p>
                <p>
                  <span className="font-medium text-slate-800">For doctors and admins:</span> manage profiles, availability, appointments, and patient communications through dedicated portal tools.
                </p>
                <p>
                  <span className="font-medium text-slate-800">Our goal:</span> reduce friction in healthcare access while keeping the experience clear, respectful, and reliable.
                </p>
              </div>
            )}

            <button
              onClick={() => setShowMoreWhatWeDo((p) => !p)}
              className="mt-5 inline-flex items-center px-5 py-2.5 border border-primary text-primary rounded-lg hover:bg-primary hover:text-white transition duration-300 text-sm font-medium"
              aria-expanded={showMoreWhatWeDo}
              aria-controls="what-we-do-more"
            >
              {showMoreWhatWeDo ? "Show less" : "Read more"}
            </button>
          </div>
        </div>

        {/* Mission / Vision / Values */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-14">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <p className="text-sm font-semibold text-primary mb-2">Our mission</p>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Make quality care accessible</h3>
            <p className="text-sm text-slate-600 leading-6">
              To help patients find the right specialist and book care confidently, with clear information at every step.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <p className="text-sm font-semibold text-primary mb-2">Our vision</p>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">A connected care experience</h3>
            <p className="text-sm text-slate-600 leading-6">
              To create a trusted digital space where patients and healthcare providers connect smoothly and efficiently.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <p className="text-sm font-semibold text-primary mb-2">Our values</p>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Trust, clarity, compassion</h3>
            <p className="text-sm text-slate-600 leading-6">
              We prioritize patient respect, clear communication, and dependable service in every interaction.
            </p>
          </div>
        </div>

        {/* Why choose us / detailed about */}
        <div id="why-choose-us" className="py-10">
          <div className="text-center mb-8">
            <p className="text-sm text-primary font-medium uppercase tracking-wide">Why choose us</p>
            <h2 className="text-3xl font-semibold text-slate-900 mt-2">Built for patients and care teams</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 bg-white p-6 border border-slate-200 rounded-2xl shadow-sm">
              <h3 className="text-xl font-bold text-slate-900 mb-3">About Doctors Suite</h3>
              <p className="text-slate-600 text-sm leading-7 mb-4">
                Doctors Suite is a healthcare appointment platform designed to simplify how patients discover specialists and manage visits. We focus on a practical experience: clear doctor profiles, simple booking, and helpful support.
              </p>
              {showMoreAbout && (
                <div id="about-more" className="text-slate-600 text-sm leading-7 space-y-3 mb-4">
                  <p>
                    We support a wide range of specialities so patients can find care for common and specialized needs in one place.
                  </p>
                  <p>
                    Our platform also includes tools for appointment management, payment/receipt visibility, and communication features that help patients stay informed.
                  </p>
                  <p>
                    As we grow, we continue improving the experience based on real patient and clinic workflows.
                  </p>
                </div>
              )}
              <button
                onClick={() => setShowMoreAbout((p) => !p)}
                className="inline-block border border-primary rounded-full text-primary font-semibold px-5 py-2 text-sm hover:bg-primary hover:text-white transition duration-300"
                aria-expanded={showMoreAbout}
                aria-controls="about-more"
              >
                {showMoreAbout ? "Show less" : "Read more"}
              </button>
            </div>

            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  title: "Trusted specialists",
                  description: "Browse doctors by speciality, review profiles, and choose the right provider for your needs.",
                },
                {
                  title: "Simple booking",
                  description: "See available slots and book appointments in a few steps, with clear confirmation and appointment tracking.",
                },
                {
                  title: "Transparent payments",
                  description: "View payment method, status, and receipts. Insurance appointments show an 80/20 split for clarity.",
                },
                {
                  title: "Support when you need it",
                  description: "Use messages, AI assistance for general guidance, or contact support for help with the platform.",
                },
              ].map((feature) => (
                <div key={feature.title} className="p-5 border border-slate-200 rounded-2xl shadow-sm bg-white">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-primary flex items-center justify-center font-bold mb-3">✓</div>
                  <h4 className="text-slate-900 font-semibold">{feature.title}</h4>
                  <p className="text-slate-600 text-sm leading-6 mt-2">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* How it works */}
        <div className="py-10" id="how-it-works">
          <div className="text-center mb-8">
            <p className="text-sm text-primary font-medium uppercase tracking-wide">How it works</p>
            <h2 className="text-3xl font-semibold text-slate-900 mt-2">Your care journey, step by step</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { step: "1", title: "Find a doctor", text: "Choose a speciality and compare doctor profiles." },
              { step: "2", title: "Book a slot", text: "Select a convenient date and available time." },
              { step: "3", title: "Confirm & pay", text: "Manage payment method and view receipt details." },
              { step: "4", title: "Get support", text: "Message your doctor or use support when needed." },
            ].map((item) => (
              <div key={item.step} className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
                <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-semibold mb-3">{item.step}</div>
                <h3 className="font-semibold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-6">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Safety / trust */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 mb-14">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-primary font-medium uppercase tracking-wide">Patient trust & safety</p>
              <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 mt-2">Clear, respectful, and secure care access</h2>
              <p className="text-slate-600 mt-3 leading-7">
                We aim to make healthcare interactions straightforward and safe. Doctors Suite uses authenticated accounts for patient actions and provides clear appointment and payment information so you know what to expect.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                "Account-based access for patient features",
                "Appointment status and booking visibility",
                "Payment and receipt transparency",
                "Support channels for help and questions",
              ].map((item) => (
                <div key={item} className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-sm text-slate-700">
                  {item}
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4">
            Note: Doctors Suite provides appointment and communication support. For medical emergencies, contact your local emergency services immediately.
          </p>
        </div>

        {/* CTA */}
        <div className="bg-primary-gradient rounded-2xl p-8 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold">Ready to book your next visit?</h2>
            <p className="text-blue-100 mt-2">Find a trusted specialist and schedule an appointment in minutes.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/doctors" onClick={() => window.scrollTo(0,0)} className="px-5 py-3 bg-white text-primary rounded-lg font-medium hover:bg-blue-50 transition-colors">
              Find doctors
            </Link>
            <Link to="/contact" onClick={() => window.scrollTo(0,0)} className="px-5 py-3 border border-white/40 text-white rounded-lg font-medium hover:bg-white/10 transition-colors">
              Contact us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
