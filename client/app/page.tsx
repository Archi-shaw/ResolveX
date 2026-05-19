"use client";

import { useState } from "react";
import Navbar from "@/components/Landing/Navbar";
import Hero from "@/components/Landing/Hero";
import Features from "@/components/Landing/Features";
import LaunchSteps from "@/components/Landing/LaunchSteps";
import Pricing from "@/components/Landing/Pricing";
import Testimonials from "@/components/Landing/Testimonials";
import FAQ from "@/components/Landing/FAQ";
import Footer from "@/components/Landing/Footer";
import SigninModal from "@/components/auth/SigninModal";
import SignupModal from "@/components/auth/SignupModal";

export default function Page() {
  const [isSigninOpen, setIsSigninOpen] = useState(false);
const [isSignupOpen, setIsSignupOpen] = useState(false);

  return (
    <main className="min-h-screen bg-[#0B090F] text-white">
<Navbar
  onLoginClick={() => setIsSigninOpen(true)}
  onSignupClick={() => setIsSignupOpen(true)} />     
 <Hero 
    onLoginClick={() => setIsSigninOpen(true)}   />
      <Features />
      <LaunchSteps />
      <Pricing      onLoginClick={() => setIsSigninOpen(true)}/>
      <Testimonials />
      <FAQ />
      <Footer />

      <SigninModal
  isOpen={isSigninOpen}
  onClose={() => setIsSigninOpen(false)}
  onOpenSignup={() => setIsSignupOpen(true)}
/>

<SignupModal
  isOpen={isSignupOpen}
  onClose={() => setIsSignupOpen(false)}
/>
    </main>
  );
}