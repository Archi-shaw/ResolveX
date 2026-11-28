"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Landing/Navbar";
import Hero from "@/components/Landing/Hero";
import Features from "@/components/Landing/Features";
import LaunchSteps from "@/components/Landing/LaunchSteps";
import FAQ from "@/components/Landing/FAQ";
import Footer from "@/components/Landing/Footer";
import SigninModal from "@/components/auth/SigninModal";
import SignupModal from "@/components/auth/SignupModal";

export default function Page() {
  const [isSigninOpen, setIsSigninOpen] = useState(false);
  const [isSignupOpen, setIsSignupOpen] = useState(false);

  // `/?signin=1` (used after logout or an expired session) opens the sign-in dialog.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("signin")) {
      const id = window.setTimeout(() => setIsSigninOpen(true), 0);
      return () => window.clearTimeout(id);
    }
  }, []);

  return (
    <main className="min-h-screen bg-[#0B090F] text-white">
      <Navbar onLoginClick={() => setIsSigninOpen(true)} onSignupClick={() => setIsSignupOpen(true)} />
      <Hero onLoginClick={() => setIsSigninOpen(true)} onSignupClick={() => setIsSignupOpen(true)} />
      <Features />
      <LaunchSteps />
      <FAQ />
      <Footer />

      <SigninModal isOpen={isSigninOpen} onClose={() => setIsSigninOpen(false)} onOpenSignup={() => setIsSignupOpen(true)} />
      <SignupModal isOpen={isSignupOpen} onClose={() => setIsSignupOpen(false)} />
    </main>
  );
}
