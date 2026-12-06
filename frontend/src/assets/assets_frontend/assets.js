// Asset imports
import about_image from "./about_image.png";
import about_image_1 from "./about_img_1.jpg";
import about_image_2 from "./about_img_2.jpg";
import about_image_3 from "./about_img_3.jpg";

import appointment_img from "./appointment_img.png";
import arrow_icon from "./arrow_icon.svg";
import chats_icon from "./chats_icon.svg";
import contact_image from "./contact_image.png";
import cross_icon from "./cross_icon.png";
import dropdown_icon from "./dropdown_icon.svg";
import header_img from "./header_img.png";
import info_icon from "./info_icon.svg";
import logo from "./logo.svg";
import menu_icon from "./menu_icon.svg";
import profile_pic from "./profile_pic.png";
import razorpay_logo from "./razorpay_logo.png";
import section_img from "./section_img.png";
import stripe_logo from "./stripe_logo.png";
import upload_icon from "./upload_icon.png";
import verified_icon from "./verified_icon.svg";
import group_profiles from "./group_profiles.png";

import doc1 from "./doc1.png";
import doc2 from "./doc2.png";
import doc3 from "./doc3.png";
import doc4 from "./doc4.png";
import doc5 from "./doc5.png";
import doc6 from "./doc6.png";
import doc7 from "./doc7.png";
import doc8 from "./doc8.png";
import doc9 from "./doc9.png";
import doc10 from "./doc10.png";
import doc11 from "./doc11.png";
import doc12 from "./doc12.png";
import doc13 from "./doc13.png";
import doc14 from "./doc14.png";
import doc15 from "./doc15.png";

import Dermatologist from "./Dermatologist.svg";
import Gastroenterologist from "./Gastroenterologist.svg";
import General_physician from "./General_physician.svg";
import Gynecologist from "./Gynecologist.svg";
import Neurologist from "./Neurologist.svg";
import Pediatricians from "./Pediatricians.svg";

// Exporting assets
export const assets = {
  about_image,
  about_image_1,
  about_image_2,
  about_image_3,
  appointment_img,
  arrow_icon,

  chats_icon,

  contact_image,

  cross_icon,

  dropdown_icon,

  group_profiles,

  header_img,

  info_icon,

  logo,

  menu_icon,

  profile_pic,

  razorpay_logo,

  section_img,

  stripe_logo,

  upload_icon,

  verified_icon,
};

// Exporting specialty data
export const specialityData = [
  {
    speciality: "General physician",
    image: General_physician,
    description: "Provides primary care, routine checkups, diagnosis, and treatment for a wide range of common health conditions.",
  },
  {
    speciality: "Dermatologist",
    image: Dermatologist,
    description: "Diagnoses and treats skin, hair, and nail conditions, including acne, eczema, and infections.",
  },
  {
    speciality: "Gynecologist",
    image: Gynecologist,
    description: "Specializes in women's reproductive health, pregnancy care, and related conditions.",
  },
  {
    speciality: "Pediatricians",
    image: Pediatricians,
    description: "Provides medical care for infants, children, and adolescents, including growth and development monitoring.",
  },
  {
    speciality: "Neurologist",
    image: Neurologist,
    description: "Diagnoses and treats disorders of the brain, spinal cord, nerves, and nervous system.",
  },
  {
    speciality: "Gastroenterologist",
    image: Gastroenterologist,
    description: "Specializes in digestive system disorders, including stomach, intestines, liver, and pancreas.",
  },
  {
    speciality: "Cardiologist",
    image: General_physician,
    description: "Diagnoses and treats heart and blood vessel conditions, including hypertension and heart disease.",
  },
  {
    speciality: "Orthopedic Surgeon",
    image: General_physician,
    description: "Treats bone, joint, muscle, ligament, and spine conditions, including injuries and arthritis.",
  },
  {
    speciality: "ENT Specialist",
    image: General_physician,
    description: "Treats ear, nose, throat, sinus, and related head and neck conditions.",
  },
  {
    speciality: "Ophthalmologist",
    image: General_physician,
    description: "Provides medical and surgical eye care, including vision problems and eye diseases.",
  },
  {
    speciality: "Psychiatrist",
    image: General_physician,
    description: "Diagnoses and treats mental health conditions, including anxiety, depression, and mood disorders.",
  },
  {
    speciality: "Endocrinologist",
    image: General_physician,
    description: "Treats hormone-related conditions such as diabetes, thyroid disorders, and metabolic issues.",
  },
  {
    speciality: "Pulmonologist",
    image: General_physician,
    description: "Specializes in lung and respiratory conditions such as asthma, COPD, and infections.",
  },
  {
    speciality: "Urologist",
    image: General_physician,
    description: "Treats urinary tract and male reproductive system conditions.",
  },
  {
    speciality: "Dentist",
    image: General_physician,
    description: "Provides oral health care, including teeth, gums, and mouth diagnosis and treatment.",
  },
  {
    speciality: "Oncologist",
    image: General_physician,
    description: "Diagnoses and treats cancer, and coordinates cancer care and treatment plans.",
  },
];


// Exporting doctors data
export const doctors = [
  {
    id: "doc1",
    name: "Dr. Richard James",
    image: doc1,
    speciality: "General physician",
    degree: "MBBS",
    experience: "4 Years",
    about:
      "Dr. Davis has a strong commitment to delivering comprehensive medical care, focusing on preventive medicine, early diagnosis, and effective treatment strategies.",
    fees: 50,
    address: {
      line1: "17th Cross, Richmond",
      line2: "Circle, Ring Road, London",
    },
  },
  {
    id: "doc2",
    name: "Dr. Emily Larson",
    image: doc2,
    speciality: "Gynecologist",
    degree: "MBBS",
    experience: "3 Years",
    about:
      "Dr. Davis focuses on preventive medicine and effective treatment strategies.",
    fees: 60,
    address: {
      line1: "27th Cross, Richmond",
      line2: "Circle, Ring Road, London",
    },
  },
  {
    id: "doc3",
    name: "Dr. Sarah Patel",
    image: doc3,
    speciality: "Dermatologist",
    degree: "MBBS",
    experience: "1 Year",
    about:
      "Dr. Davis has a strong commitment to delivering comprehensive medical care.",
    fees: 30,
    address: {
      line1: "37th Cross, Richmond",
      line2: "Circle, Ring Road, London",
    },
  },
  {
    id: "doc4",
    name: "Dr. Christopher Lee",
    image: doc4,
    speciality: "Pediatricians",
    degree: "MBBS",
    experience: "2 Years",
    about:
      "Dr. Davis has a strong commitment to delivering comprehensive medical care, focusing on preventive medicine, early diagnosis, and effective treatment strategies.",
    fees: 40,
    address: {
      line1: "47th Cross, Richmond",
      line2: "Circle, Ring Road, London",
    },
  },
  {
    id: "doc5",
    name: "Dr. Jennifer Garcia",
    image: doc5,
    speciality: "Gastroenterologist",
    degree: "MBBS",
    experience: "4 Years",
    about:
      "Dr. Davis has a strong commitment to delivering comprehensive medical care.",
    fees: 50,
    address: {
      line1: "57th Cross, Richmond",
      line2: "Circle, Ring Road, London",
    },
  },
  {
    id: "doc6",
    name: "Dr. Andrew Williams",
    image: doc6,
    speciality: "Neurologist",
    degree: "MBBS",
    experience: "4 Years",
    about:
      "Dr. Davis focuses on preventive medicine and effective treatment strategies.",
    fees: 50,
    address: {
      line1: "57th Cross, Richmond",
      line2: "Circle, Ring Road, London",
    },
  },
  {
    id: "doc7",
    name: "Dr. Christopher Davis",
    image: doc7,
    speciality: "Gastroenterologist",
    degree: "MBBS",
    experience: "4 Years",
    about:
      "Dr. Davis focuses on preventive medicine and effective treatment strategies.",
    fees: 50,
    address: {
      line1: "17th Cross, Richmond",
      line2: "Circle, Ring Road, London",
    },
  },
  {
    id: "doc8",
    name: "Dr. Timothy White",
    image: doc8,
    speciality: "Gynecologist",
    degree: "MBBS",
    experience: "3 Years",
    about:
      "Dr. Davis has a strong commitment to delivering comprehensive medical care.",
    fees: 60,
    address: {
      line1: "27th Cross, Richmond",
      line2: "Circle, Ring Road, London",
    },
  },
  {
    id: "doc9",
    name: "Dr. Ava Mitchell",
    image: doc9,
    speciality: "Dermatologist",
    degree: "MBBS",
    experience: "1 Year",
    about:
      "Dr. Davis focuses on preventive medicine and effective treatment strategies.",
    fees: 30,
    address: {
      line1: "37th Cross, Richmond",
      line2: "Circle, Ring Road, London",
    },
  },
  {
    id: "doc10",
    name: "Dr. Jeffrey King",
    image: doc10,
    speciality: "Pediatricians",
    degree: "MBBS",
    experience: "2 Years",
    about:
      "Dr. Davis has a strong commitment to delivering comprehensive medical care.",
    fees: 40,
    address: {
      line1: "47th Cross, Richmond",
      line2: "Circle, Ring Road, London",
    },
  },
  {
    id: "doc11",
    name: "Dr. Zoe Kelly",
    image: doc11,
    speciality: "Neurologist",
    degree: "MBBS",
    experience: "4 Years",
    about:
      "Dr. Davis focuses on preventive medicine and effective treatment strategies.",
    fees: 50,
    address: {
      line1: "57th Cross, Richmond",
      line2: "Circle, Ring Road, London",
    },
  },
  {
    id: "doc12",
    name: "Dr. Patrick Harris",
    image: doc12,
    speciality: "Neurologist",
    degree: "MBBS",
    experience: "4 Years",
    about:
      "Dr. Davis has a strong commitment to delivering comprehensive medical care.",
    fees: 50,
    address: {
      line1: "57th Cross, Richmond",
      line2: "Circle, Ring Road, London",
    },
  },
  {
    id: "doc13",
    name: "Dr. Chloe Evans",
    image: doc13,
    speciality: "General physician",
    degree: "MBBS",
    experience: "4 Years",
    about:
      "Dr. Davis focuses on preventive medicine and effective treatment strategies.",
    fees: 50,
    address: {
      line1: "17th Cross, Richmond",
      line2: "Circle, Ring Road, London",
    },
  },
  {
    id: "doc14",
    name: "Dr. Ryan Martinez",
    image: doc14,
    speciality: "Gynecologist",
    degree: "MBBS",
    experience: "3 Years",
    about:
      "Dr. Davis has a strong commitment to delivering comprehensive medical care.",
    fees: 60,
    address: {
      line1: "27th Cross, Richmond",
      line2: "Circle, Ring Road, London",
    },
  },
  {
    id: "doc15",
    name: "Dr. Amelia Hill",
    image: doc15,
    speciality: "Dermatologist",
    degree: "MBBS",
    experience: "1 Year",
    about:
      "Dr. Davis focuses on preventive medicine and effective treatment strategies.",
    fees: 30,
    address: {
      line1: "37th Cross, Richmond",
      line2: "Circle, Ring Road, London",
    },
  },
];
