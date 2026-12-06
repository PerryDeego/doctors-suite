import React from "react";
import Header from "../components/Header";
import Banner from "../components/Banner";
import Services from "../components/Services";
import TopSpecialist from "../components/TopSpecialist";
import StatsStrip from "../components/StatsStrip";
import HowItWorks from "../components/HowItWorks";
import WhyChooseUs from "../components/WhyChooseUs";
import Testimonials from "../components/Testimonials";

const Home = () => {
  return (
    <div className="home">
      <Header />
      <StatsStrip />
      <Services />
      <TopSpecialist />
      <HowItWorks />
      <WhyChooseUs />
      <Testimonials />
      <Banner />
    </div>
  );
};

export default Home;
