import React, { useContext, useState } from "react";
import { AdminContext } from "../../context/AdminContext";
import { toast } from "react-toastify";
import axios from "axios";

const initialState = {
  name: "",
  email: "",
  password: "",
  speciality: "",
  degree: "",
  experience: "",
  about: "",
  address: { line1: "", line2: "", city: "", state: "", zipcode: "" },
  available: true,
  fees: "",
  doctorImg: null,
};

const AddDoctor = () => {
  const { accessToken, assets, backendURL, endpoint, getDoctorList } = useContext(AdminContext);
  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!formData.doctorImg) {
      setLoading(false);
      return toast.error("Doctor image is required.");
    }

    const dataToSend = new FormData();
    dataToSend.append("image", formData.doctorImg);
    dataToSend.append("name", formData.name);
    dataToSend.append("email", formData.email);
    dataToSend.append("password", formData.password);
    dataToSend.append("speciality", formData.speciality);
    dataToSend.append("degree", formData.degree);
    dataToSend.append("experience", formData.experience);
    dataToSend.append("about", formData.about);
    dataToSend.append("available", String(formData.available));
    dataToSend.append("fees", formData.fees);
    Object.entries(formData.address).forEach(([k, v]) => dataToSend.append(`address[${k}]`, v));

    try {
      const { data } = await axios.post(`${backendURL}${endpoint}/add-doctor`, dataToSend, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (data.success) {
        toast.success(data.message || "Doctor added successfully.");
        setFormData(initialState);
        getDoctorList?.();
        window.scrollTo(0, 0);
      } else {
        toast.error(data.message || "Failed to add doctor.");
      }
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || "An error occurred while adding the doctor.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) setFormData((prev) => ({ ...prev, doctorImg: file }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name in formData.address) {
      setFormData((prev) => ({ ...prev, address: { ...prev.address, [name]: value } }));
    } else if (name === "available") {
      setFormData((prev) => ({ ...prev, available: type === "checkbox" ? checked : value === "true" }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="m-5 w-full max-w-4xl">
      <p className="mb-4 text-xl font-semibold text-slate-800">Add doctor</p>
      <div className="bg-white px-6 py-8 border border-slate-200 rounded-xl w-full max-h-[80vh] overflow-y-auto">
        <div className="flex items-center gap-4 mb-8 text-slate-500">
          <label htmlFor="doc-img" className="cursor-pointer">
            <img
              src={formData.doctorImg ? URL.createObjectURL(formData.doctorImg) : assets.upload_area}
              alt="Upload doctor"
              className="w-24 h-24 object-cover rounded-lg bg-slate-100 border border-slate-200"
            />
          </label>
          <input type="file" id="doc-img" hidden accept="image/*" onChange={handleImageUpload} />
          <div>
            <p className="font-medium text-slate-700">Upload doctor photo</p>
            <p className="text-sm">JPG/PNG. Clear headshot recommended.</p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 text-slate-700">
          <div className="w-full lg:flex-1 flex flex-col gap-4">
            <div>
              <label className="block mb-1 text-sm font-medium" htmlFor="name">Doctor name</label>
              <input id="name" name="name" value={formData.name} onChange={handleChange} required className="w-full p-2.5 border border-slate-300 rounded-lg" placeholder="Dr. Jane Smith" />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium" htmlFor="email">Email</label>
              <input id="email" type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full p-2.5 border border-slate-300 rounded-lg" placeholder="doctor@example.com" />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium" htmlFor="password">Password</label>
              <input id="password" type="password" name="password" value={formData.password} onChange={handleChange} required minLength={8} className="w-full p-2.5 border border-slate-300 rounded-lg" placeholder="Min 8 characters" />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium" htmlFor="experience">Experience</label>
              <select id="experience" name="experience" value={formData.experience} onChange={handleChange} required className="w-full p-2.5 border border-slate-300 rounded-lg bg-white">
                <option value="">Select experience</option>
                <option value="1 Year">1 Year</option>
                <option value="2 Years">2 Years</option>
                <option value="3 Years">3 Years</option>
                <option value="4 Years">4 Years</option>
                <option value="5+ Years">5+ Years</option>
                <option value="10+ Years">10+ Years</option>
              </select>
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium" htmlFor="fees">Consultation fee (USD)</label>
              <input id="fees" type="number" min="1" name="fees" value={formData.fees} onChange={handleChange} required className="w-full p-2.5 border border-slate-300 rounded-lg" placeholder="50" />
            </div>
          </div>

          <div className="w-full lg:flex-1 flex flex-col gap-4">
            <div>
              <label className="block mb-1 text-sm font-medium" htmlFor="speciality">Speciality</label>
              <select id="speciality" name="speciality" value={formData.speciality} onChange={handleChange} required className="w-full p-2.5 border border-slate-300 rounded-lg bg-white">
                <option value="">Select speciality</option>
                {["General physician","Dermatologist","Gynecologist","Pediatricians","Neurologist","Gastroenterologist","Cardiologist","Orthopedic Surgeon","ENT Specialist","Ophthalmologist","Psychiatrist","Endocrinologist","Pulmonologist","Urologist","Dentist","Oncologist"].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium" htmlFor="degree">Degree / qualification</label>
              <input id="degree" name="degree" value={formData.degree} onChange={handleChange} required className="w-full p-2.5 border border-slate-300 rounded-lg" placeholder="MBBS, MD" />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium" htmlFor="line1">Address line 1</label>
              <input id="line1" name="line1" value={formData.address.line1} onChange={handleChange} required className="w-full p-2.5 border border-slate-300 rounded-lg" placeholder="Street address" />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium" htmlFor="line2">Address line 2</label>
              <input id="line2" name="line2" value={formData.address.line2} onChange={handleChange} className="w-full p-2.5 border border-slate-300 rounded-lg" placeholder="Suite, building (optional)" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block mb-1 text-sm font-medium" htmlFor="city">City</label>
                <input id="city" name="city" value={formData.address.city} onChange={handleChange} required className="w-full p-2.5 border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block mb-1 text-sm font-medium" htmlFor="state">State</label>
                <input id="state" name="state" value={formData.address.state} onChange={handleChange} required className="w-full p-2.5 border border-slate-300 rounded-lg" />
              </div>
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium" htmlFor="zipcode">Zip code</label>
              <input id="zipcode" name="zipcode" value={formData.address.zipcode} onChange={handleChange} required className="w-full p-2.5 border border-slate-300 rounded-lg" />
            </div>
          </div>
        </div>

        <div className="mt-4">
          <label className="block mb-1 text-sm font-medium" htmlFor="about">About</label>
          <textarea id="about" name="about" value={formData.about} onChange={handleChange} required rows={5} className="w-full p-2.5 border border-slate-300 rounded-lg" placeholder="Describe the doctor's background and approach to care." />
        </div>

        <label className="mt-4 flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" name="available" checked={formData.available} onChange={handleChange} className="h-4 w-4" />
          Available for booking
        </label>

        <button
          type="submit"
          disabled={loading}
          className={`mt-6 px-8 py-3 rounded-full text-white font-medium ${loading ? "bg-slate-400" : "bg-primary hover:bg-blue-700"} transition`}
        >
          {loading ? "Adding..." : "Add doctor"}
        </button>
      </div>
    </form>
  );
};

export default AddDoctor;
