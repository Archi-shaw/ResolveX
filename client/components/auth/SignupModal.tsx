"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";

type SignupModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function SignupModal({ isOpen, onClose }: SignupModalProps) {
  const [mode, setMode] = useState<"create-org" | "join-org">("create-org");
  const router = useRouter();
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
  const [orgName, setOrgName] = useState("");
  const [orgSlug, setOrgSlug] = useState("");
  const [teamSize, setTeamSize] = useState<number | "">("");

  const [fullName, setFullName] = useState("");
  const [personalEmail, setPersonalEmail] = useState("");
  const [orgEmail, setOrgEmail] = useState("");
  const [password, setPassword] = useState("");

  const generateSlug = (value: string) => {
    setOrgName(value);
    setOrgSlug(
      value
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "")
    );
  };

const redirectByRole = (role?: string) => {
  if (role === "ADMIN") {
    router.push("/admin");
  } else if (role === "MANAGER") {
    router.push("/manager");
  } else if (role === "AGENT") {
    router.push("/agent");
  } else {
    router.push("/user");
  }
};

const handleSubmit = async () => {
  setError("");

  try {
    setLoading(true);

    const url =
      mode === "create-org"
        ? "http://localhost:8000/api/v1/auth/create-org/"
        : "http://localhost:8000/api/v1/auth/register-user/";

    const body =
      mode === "create-org"
        ? {
            org_name: orgName,
            full_name: fullName,
            org_email: orgEmail,
            personal_email: personalEmail,
            password,
            org_slug: orgSlug,
            team_size: teamSize === "" ? null : Number(teamSize),
          }
        : {
            full_name: fullName,
            email: personalEmail,
            password,
            org_slug: orgSlug,
          };

    const res = await fetch(url, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.detail || "Something went wrong");
      return;
    }

    localStorage.setItem("access_token", data.res.access);
    localStorage.setItem("refresh_token", data.res.refresh);
    localStorage.setItem("role", data.res.role);
    localStorage.setItem("org_slug", data.res.org_slug);
    localStorage.setItem("email", data.res.email);

    onClose();
    redirectByRole(data.res.role);
  } catch {
    setError("Backend server is not reachable");
  } finally {
    setLoading(false);
  }
};

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-black/80 p-8 backdrop-blur-xl"
          >
            <h1 className="text-xl font-semibold text-center mb-1 text-white">
              Signup
            </h1>

            <p className="text-sm text-gray-500 text-center mb-6">
              Create a new organisation or join an existing one
            </p>

            <div className="flex gap-3 mb-6">
              <button
                onClick={() => setMode("create-org")}
                className={`flex-1 py-3 rounded-lg ${
                  mode === "create-org"
                    ? "bg-blue-600 text-white"
                    : "bg-white/5 text-gray-400"
                }`}
              >
                Create Organisation
              </button>

              <button
                onClick={() => setMode("join-org")}
                className={`flex-1 py-3 rounded-lg ${
                  mode === "join-org"
                    ? "bg-blue-600 text-white"
                    : "bg-white/5 text-gray-400"
                }`}
              >
                Join Organisation
              </button>
            </div>
             {error && (
  <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
    {error}
  </div>
)}
            {mode === "create-org" && (
              <>
                <label className="text-xs text-gray-400">Organisation Name</label>
                <input
                  value={orgName}
                  onChange={(e) => generateSlug(e.target.value)}
                  placeholder="Enter company name"
                  className="w-full mt-2 mb-4 px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white"
                />

                <label className="text-xs text-gray-400">Organisation Email</label>
                <input
                  value={orgEmail}
                  onChange={(e) => setOrgEmail(e.target.value)}
                  type="email"
                  placeholder="company@example.com"
                  className="w-full mt-2 mb-4 px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white"
                />

                <label className="text-xs text-gray-400">Team Size</label>
                <input
                  value={teamSize}
                  onChange={(e) =>
                    setTeamSize(e.target.value === "" ? "" : Number(e.target.value))
                  }
                  type="number"
                  placeholder="10"
                  className="w-full mt-2 mb-4 px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white"
                />
              </>
            )}

            <label className="text-xs text-gray-400">Organisation Slug</label>
            <div className="flex items-center mt-2 mb-4">
              <span className="text-gray-500 text-sm">resolvex.com/</span>
              <input
                value={orgSlug}
                onChange={(e) => setOrgSlug(e.target.value)}
                placeholder="acme-inc"
                className="flex-1 ml-2 px-3 py-3 rounded-lg bg-white/5 border border-white/10 text-white"
              />
            </div>

            <label className="text-xs text-gray-400">Full Name</label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="John Doe"
              className="w-full mt-2 mb-4 px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white"
            />

            <label className="text-xs text-gray-400">Email</label>
            <input
              value={personalEmail}
              onChange={(e) => setPersonalEmail(e.target.value)}
              type="email"
              placeholder="you@example.com"
              className="w-full mt-2 mb-4 px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white"
            />

            <label className="text-xs text-gray-400">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="••••••••"
              className="w-full mt-2 mb-6 px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white"
            />

            <div className="flex gap-3">
              <button
  onClick={handleSubmit}
  disabled={loading}
  className="flex-1 py-3 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-400 font-medium text-white disabled:opacity-50"
>
  {loading
    ? "Please wait..."
    : mode === "create-org"
    ? "Create Organisation"
    : "Join Organisation"}
</button>

              <button
                onClick={onClose}
                className="px-6 py-3 rounded-lg border border-white/10 text-gray-300"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}