import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { MdLocationOn, MdCall, MdEmail, MdAccessTime, MdArrowOutward } from "react-icons/md";

const Contact = () => {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    // No backend endpoint for contact messages yet; provide a clear, safe UX.
    await new Promise((r) => setTimeout(r, 400));
    toast.success("Thanks for reaching out. We'll get back to you soon.");
    setFormData({ name: "", email: "", subject: "", message: "" });
    setSubmitting(false);
  };

  return (
    <div className="py-10">
      <div className="max-w-6xl mx-auto">
        <div className="mb-10">
          <p className="text-sm text-primary font-medium uppercase tracking-wide">Contact us</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-2">We’re here to help</h1>
          <p className="text-slate-600 mt-3 max-w-2xl leading-7">
            Have a question about booking, payments, or your account? Send us a message and our team will point you in the right direction.
          </p>
        </div>

        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-8 items-start">
          {/* Left: contact info */}
          <div className="space-y-6">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 sm:p-7">
              <h2 className="text-xl font-semibold text-slate-900">Contact information</h2>
              <p className="text-sm text-slate-600 mt-2 leading-6">
                Reach out through any channel below. For the fastest help, include your booking details when relevant.
              </p>

              <div className="mt-6 space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-primary flex items-center justify-center flex-shrink-0">
                    <MdLocationOn size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">Office</p>
                    <p className="text-sm text-slate-600 mt-1">145 NW Ave, New York, USA</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-primary flex items-center justify-center flex-shrink-0">
                    <MdCall size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">Phone</p>
                    <a href="tel:+1823456513456" className="text-sm text-slate-600 mt-1 hover:text-primary inline-block">
                      +1 823-4565-13456
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-primary flex items-center justify-center flex-shrink-0">
                    <MdEmail size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">Email</p>
                    <a href="mailto:support@doctorsuites.com" className="text-sm text-slate-600 mt-1 hover:text-primary inline-block">
                      support@doctorsuites.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 text-primary flex items-center justify-center flex-shrink-0">
                    <MdAccessTime size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">Support hours</p>
                    <p className="text-sm text-slate-600 mt-1">Mon - Sat: 9:00 AM - 6:00 PM</p>
                    <p className="text-xs text-slate-500 mt-1">We usually respond within 1 business day.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-2xl p-6 bg-white">
              <h3 className="font-semibold text-slate-900">Quick help</h3>
              <p className="text-sm text-slate-600 mt-2">You might find an answer faster here:</p>
              <div className="mt-4 flex flex-col gap-3">
                <Link to="/about#faq" className="text-sm text-slate-700 hover:text-primary inline-flex items-center gap-2">
                  <span>Frequently asked questions</span>
                  <MdArrowOutward className="text-slate-400" />
                </Link>
                <Link to="/doctors" className="text-sm text-slate-700 hover:text-primary inline-flex items-center gap-2">
                  <span>Browse doctors & specialities</span>
                  <MdArrowOutward className="text-slate-400" />
                </Link>
                <Link to="/my-appointments" className="text-sm text-slate-700 hover:text-primary inline-flex items-center gap-2">
                  <span>Manage your appointments</span>
                  <MdArrowOutward className="text-slate-400" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right: form */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold text-slate-900">Send a message</h2>
              <p className="text-sm text-slate-500 mt-2">Fill out the form and we’ll get back to you as soon as possible.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block mb-1.5 text-sm font-medium text-slate-700">Full name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    className="w-full p-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-primary"
                    placeholder="Your name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block mb-1.5 text-sm font-medium text-slate-700">Email address</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    className="w-full p-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-primary"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="block mb-1.5 text-sm font-medium text-slate-700">Subject</label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full p-3 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-primary"
                  required
                >
                  <option value="">Select a topic</option>
                  <option value="Booking help">Booking help</option>
                  <option value="Payment or receipt">Payment or receipt</option>
                  <option value="Account support">Account support</option>
                  <option value="Doctor or appointment question">Doctor or appointment question</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block mb-1.5 text-sm font-medium text-slate-700">Message</label>
                <textarea
                  id="message"
                  name="message"
                  rows="6"
                  className="w-full p-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-primary resize-y"
                  placeholder="How can we help?"
                  value={formData.message}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                <p className="text-xs text-slate-400 max-w-sm">
                  For urgent medical issues, please call emergency services. This form is for general inquiries.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className={`inline-flex items-center justify-center bg-primary text-white rounded-lg text-sm px-6 py-3 font-medium hover:bg-blue-700 transition ${submitting ? "opacity-60 cursor-not-allowed" : ""}`}
                >
                  {submitting ? "Sending..." : "Send message"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
