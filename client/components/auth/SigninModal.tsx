// // // "use client";

// // // import { useState } from "react";
// // // import { motion, AnimatePresence } from "framer-motion";
// // // import { useRouter } from "next/navigation";
// // // import { GoogleLogin } from "@react-oauth/google";

// // // type SigninModalProps = {
// // //   isOpen: boolean;
// // //   onClose: () => void;
// // //   onOpenSignup: () => void;
// // // };

// // // export default function SigninModal({
// // //   isOpen,
// // //   onClose,
// // //   onOpenSignup,
// // // }: SigninModalProps) {
// // //   const router = useRouter();

// // //   const [email, setEmail] = useState("");
// // //   const [password, setPassword] = useState("");

// // //   const [loading, setLoading] = useState(false);
// // //   const [error, setError] = useState("");

// // //   const handleLogin = async () => {
// // //     setError("");

// // //     if (!email || !password) {
// // //       setError("Email and password are required");
// // //       return;
// // //     }

// // //     try {
// // //       setLoading(true);

// // //       const res = await fetch("http://localhost:8000/api/v1/auth/login/", {
// // //         method: "POST",
// // //         headers: {
// // //           "Content-Type": "application/json",
// // //         },
// // //         credentials: "include",
// // //         body: JSON.stringify({
// // //           email,
// // //           password,
// // //         }),
// // //       });

// // //       const data = await res.json();

// // //       if (!res.ok) {
// // //         setError(data.detail || "Invalid email or password");
// // //         return;
// // //       }

// // //       localStorage.setItem("access_token", data.res.access);
// // //       localStorage.setItem("refresh_token", data.res.refresh);
// // //       localStorage.setItem("role", data.res.role);
// // //       localStorage.setItem("org_slug", data.res.org_slug);
// // //       localStorage.setItem("email", data.res.email);

// // //       onClose();

// // //       if (data.res.role === "ADMIN") {
// // //         router.push("/admin");
// // //       } else if (data.res.role === "MANAGER") {
// // //         router.push("/manager");
// // //       } else if (data.res.role === "AGENT") {
// // //         router.push("/agent");
// // //       } else {
// // //         router.push("/user");
// // //       }
// // //     } catch {
// // //       setError("Backend server is not reachable");
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   };

// // //   return (
// // //     <AnimatePresence>
// // //       {isOpen && (
// // //         <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
// // //           <motion.div
// // //             className="absolute inset-0 bg-black/70 backdrop-blur-md"
// // //             initial={{ opacity: 0 }}
// // //             animate={{ opacity: 1 }}
// // //             exit={{ opacity: 0 }}
// // //             onClick={onClose}
// // //           />

// // //           <motion.div
// // //             onClick={(e) => e.stopPropagation()}
// // //             initial={{ opacity: 0, scale: 0.92, y: 30 }}
// // //             animate={{
// // //               opacity: 1,
// // //               scale: 1,
// // //               y: 0,
// // //               transition: {
// // //                 type: "spring",
// // //                 stiffness: 220,
// // //                 damping: 20,
// // //               },
// // //             }}
// // //             exit={{ opacity: 0, scale: 0.92, y: 20 }}
// // //             className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-black/90 p-8 shadow-2xl"
// // //           >
// // //             <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-60 h-60 bg-white/10 blur-[120px] rounded-full" />

// // //             <h2 className="text-xl font-semibold text-center mb-6 bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
// // //               ResolveX Pro
// // //             </h2>

// // //             {error && (
// // //               <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
// // //                 {error}
// // //               </div>
// // //             )}

// // //             <label className="text-xs text-gray-400">Email</label>
// // //             <input
// // //               type="email"
// // //               placeholder="you@example.com"
// // //               value={email}
// // //               onChange={(e) => setEmail(e.target.value)}
// // //               className="w-full mt-2 mb-5 px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder:text-gray-500 outline-none focus:border-white/30 transition"
// // //             />

// // //             <label className="text-xs text-gray-400">Password</label>
// // //             <input
// // //               type="password"
// // //               placeholder="••••••••"
// // //               value={password}
// // //               onChange={(e) => setPassword(e.target.value)}
// // //               onKeyDown={(e) => {
// // //                 if (e.key === "Enter") handleLogin();
// // //               }}
// // //               className="w-full mt-2 mb-6 px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-sm text-white placeholder:text-gray-500 outline-none focus:border-white/30 transition"
// // //             />

// // //             <motion.button
// // //               onClick={handleLogin}
// // //               disabled={loading}
// // //               whileHover={{ scale: loading ? 1 : 1.02 }}
// // //               whileTap={{ scale: loading ? 1 : 0.98 }}
// // //               className="w-full py-3 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium hover:opacity-90 transition disabled:opacity-50"
// // //             >
// // //               {loading ? "Signing in..." : "Continue"}
// // //             </motion.button>

// // //             <p className="text-xs text-gray-500 mt-5 text-center">
// // //               Only invited users allowed
// // //             </p>

// // //             <div className="mt-6 text-center">
// // //               <p className="text-sm text-gray-400">
// // //                 Don&apos;t have an account?
// // //               </p>

// // //               <button
// // //                 onClick={() => {
// // //                   onClose();
// // //                   onOpenSignup();
// // //                 }}
// // //                 className="mt-2 text-sm font-medium text-blue-400 hover:text-blue-300 transition"
// // //               >
// // //                 Create one
// // //               </button>
// // //             </div>
// // //           </motion.div>
// // //         </div>
// // //       )}
// // //     </AnimatePresence>
// // //   );
// // // }

// // "use client";

// // import { useState } from "react";
// // import { motion, AnimatePresence } from "framer-motion";
// // import { useRouter } from "next/navigation";
// // import { GoogleLogin, CredentialResponse } from "@react-oauth/google";

// // type SigninModalProps = {
// //   isOpen: boolean;
// //   onClose: () => void;
// //   onOpenSignup: () => void;
// // };

// // type AuthResponse = {
// //   res: {
// //     access: string;
// //     refresh: string;
// //     role: "ADMIN" | "MANAGER" | "AGENT" | string;
// //     org_slug?: string;
// //     email: string;
// //   };
// // };

// // const API_BASE_URL =
// //   process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

// // export default function SigninModal({
// //   isOpen,
// //   onClose,
// //   onOpenSignup,
// // }: SigninModalProps) {
// //   const router = useRouter();

// //   const [email, setEmail] = useState("");
// //   const [password, setPassword] = useState("");
// //   const [forgotEmail, setForgotEmail] = useState("");

// //   const [showForgotPassword, setShowForgotPassword] = useState(false);
// //   const [loading, setLoading] = useState(false);
// //   const [googleLoading, setGoogleLoading] = useState(false);
// //   const [forgotLoading, setForgotLoading] = useState(false);
// //   const [error, setError] = useState("");
// //   const [success, setSuccess] = useState("");

// //   const finishAuth = (data: AuthResponse) => {
// //     localStorage.setItem("access_token", data.res.access);
// //     localStorage.setItem("refresh_token", data.res.refresh);
// //     localStorage.setItem("role", data.res.role);
// //     localStorage.setItem("org_slug", data.res.org_slug || "");
// //     localStorage.setItem("email", data.res.email);

// //     onClose();

// //     if (data.res.role === "ADMIN") router.push("/admin");
// //     else if (data.res.role === "MANAGER") router.push("/manager");
// //     else if (data.res.role === "AGENT") router.push("/agent");
// //     else router.push("/user");
// //   };

// //   const handleLogin = async () => {
// //     setError("");
// //     setSuccess("");

// //     if (!email || !password) {
// //       setError("Email and password are required");
// //       return;
// //     }

// //     try {
// //       setLoading(true);

// //       const res = await fetch(`${API_BASE_URL}/api/v1/auth/login/`, {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         credentials: "include",
// //         body: JSON.stringify({ email, password }),
// //       });

// //       const data = await res.json();

// //       if (!res.ok) {
// //         setError(data.detail || "Invalid email or password");
// //         return;
// //       }

// //       finishAuth(data);
// //     } catch {
// //       setError("Backend server is not reachable");
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const handleGoogleLogin = async (credentialResponse: CredentialResponse) => {
// //     setError("");
// //     setSuccess("");

// //     if (!credentialResponse.credential) {
// //       setError("Google sign in failed. Please try again.");
// //       return;
// //     }

// //     try {
// //       setGoogleLoading(true);

// //       const res = await fetch(`${API_BASE_URL}/api/v1/auth/google/`, {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         credentials: "include",
// //         body: JSON.stringify({
// //           credential: credentialResponse.credential,
// //         }),
// //       });

// //       const data = await res.json();

// //       if (!res.ok) {
// //         setError(data.detail || "Google sign in failed");
// //         return;
// //       }

// //       finishAuth(data);
// //     } catch {
// //       setError("Backend server is not reachable");
// //     } finally {
// //       setGoogleLoading(false);
// //     }
// //   };

// //   const handleForgotPassword = async () => {
// //     setError("");
// //     setSuccess("");

// //     if (!forgotEmail) {
// //       setError("Email is required");
// //       return;
// //     }

// //     try {
// //       setForgotLoading(true);

// //       const res = await fetch(`${API_BASE_URL}/api/v1/auth/forgot-password/`, {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({ email: forgotEmail }),
// //       });

// //       const data = await res.json().catch(() => ({}));

// //       if (!res.ok) {
// //         setError(data.detail || "Unable to send reset link");
// //         return;
// //       }

// //       setSuccess("Password reset link sent. Please check your email.");
// //       setForgotEmail("");
// //     } catch {
// //       setError("Backend server is not reachable");
// //     } finally {
// //       setForgotLoading(false);
// //     }
// //   };

// //   return (
// //     <AnimatePresence>
// //       {isOpen && (
// //         <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
// //           <motion.div
// //             className="absolute inset-0 bg-black/70 backdrop-blur-md"
// //             initial={{ opacity: 0 }}
// //             animate={{ opacity: 1 }}
// //             exit={{ opacity: 0 }}
// //             onClick={onClose}
// //           />

// //           <motion.div
// //             onClick={(e) => e.stopPropagation()}
// //             initial={{ opacity: 0, scale: 0.92, y: 30 }}
// //             animate={{ opacity: 1, scale: 1, y: 0 }}
// //             exit={{ opacity: 0, scale: 0.92, y: 20 }}
// //             className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-black/90 p-8 shadow-2xl"
// //           >
// //             <h2 className="mb-6 bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-center text-xl font-semibold text-transparent">
// //               ResolveX Pro
// //             </h2>

// //             {error && (
// //               <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
// //                 {error}
// //               </div>
// //             )}

// //             {success && (
// //               <div className="mb-4 rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-300">
// //                 {success}
// //               </div>
// //             )}

// //             {showForgotPassword ? (
// //               <>
// //                 <p className="mb-5 text-center text-sm text-gray-400">
// //                   Enter your email and we&apos;ll send you a password reset link.
// //                 </p>

// //                 <label className="text-xs text-gray-400">Email</label>
// //                 <input
// //                   type="email"
// //                   placeholder="you@example.com"
// //                   value={forgotEmail}
// //                   onChange={(e) => setForgotEmail(e.target.value)}
// //                   onKeyDown={(e) => {
// //                     if (e.key === "Enter") handleForgotPassword();
// //                   }}
// //                   className="mb-6 mt-2 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-white/30"
// //                 />

// //                 <motion.button
// //                   onClick={handleForgotPassword}
// //                   disabled={forgotLoading}
// //                   whileHover={{ scale: forgotLoading ? 1 : 1.02 }}
// //                   whileTap={{ scale: forgotLoading ? 1 : 0.98 }}
// //                   className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 py-3 font-medium text-white disabled:opacity-50"
// //                 >
// //                   {forgotLoading ? "Sending..." : "Send reset link"}
// //                 </motion.button>

// //                 <button
// //                   onClick={() => {
// //                     setShowForgotPassword(false);
// //                     setError("");
// //                     setSuccess("");
// //                   }}
// //                   className="mt-5 w-full text-sm font-medium text-blue-400 hover:text-blue-300"
// //                 >
// //                   Back to sign in
// //                 </button>
// //               </>
// //             ) : (
// //               <>
// //                 <label className="text-xs text-gray-400">Email</label>
// //                 <input
// //                   type="email"
// //                   placeholder="you@example.com"
// //                   value={email}
// //                   onChange={(e) => setEmail(e.target.value)}
// //                   className="mb-5 mt-2 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-white/30"
// //                 />

// //                 <div className="mb-2 flex items-center justify-between">
// //                   <label className="text-xs text-gray-400">Password</label>
// //                   <button
// //                     type="button"
// //                     onClick={() => {
// //                       setForgotEmail(email);
// //                       setShowForgotPassword(true);
// //                       setError("");
// //                       setSuccess("");
// //                     }}
// //                     className="text-xs font-medium text-blue-400 hover:text-blue-300"
// //                   >
// //                     Forgot password?
// //                   </button>
// //                 </div>

// //                 <input
// //                   type="password"
// //                   placeholder="••••••••"
// //                   value={password}
// //                   onChange={(e) => setPassword(e.target.value)}
// //                   onKeyDown={(e) => {
// //                     if (e.key === "Enter") handleLogin();
// //                   }}
// //                   className="mb-6 mt-2 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-white/30"
// //                 />

// //                 <motion.button
// //                   onClick={handleLogin}
// //                   disabled={loading || googleLoading}
// //                   whileHover={{ scale: loading ? 1 : 1.02 }}
// //                   whileTap={{ scale: loading ? 1 : 0.98 }}
// //                   className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 py-3 font-medium text-white disabled:opacity-50"
// //                 >
// //                   {loading ? "Signing in..." : "Continue"}
// //                 </motion.button>

// //                 <div className="my-5 flex items-center gap-3">
// //                   <div className="h-px flex-1 bg-white/10" />
// //                   <span className="text-xs text-gray-500">or</span>
// //                   <div className="h-px flex-1 bg-white/10" />
// //                 </div>

// //                 <div className="flex justify-center">
// //                   {googleLoading ? (
// //                     <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-gray-300">
// //                       Signing in with Google...
// //                     </div>
// //                   ) : (
// //                       {isOpen && (
// //   <GoogleLogin
// //     onSuccess={handleGoogleLogin}
// //     onError={() =>
// //       setError("Google sign in failed. Please try again.")
// //     }
// //     theme="filled_black"
// //     size="large"
// //     width="304"
// //   />
// // )}
// //                   )}
// //                 </div>

// //                 <p className="mt-5 text-center text-xs text-gray-500">
// //                   Only invited users allowed
// //                 </p>

// //                 <div className="mt-6 text-center">
// //                   <p className="text-sm text-gray-400">
// //                     Don&apos;t have an account?
// //                   </p>

// //                   <button
// //                     onClick={() => {
// //                       onClose();
// //                       onOpenSignup();
// //                     }}
// //                     className="mt-2 text-sm font-medium text-blue-400 hover:text-blue-300"
// //                   >
// //                     Create one
// //                   </button>
// //                 </div>
// //               </>
// //             )}
// //           </motion.div>
// //         </div>
// //       )}
// //     </AnimatePresence>
// //   );
// // }

// "use client";

// import { useState, useEffect } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { useRouter } from "next/navigation";
// import { GoogleLogin, CredentialResponse } from "@react-oauth/google";

// type SigninModalProps = {
//   isOpen: boolean;
//   onClose: () => void;
//   onOpenSignup: () => void;
// };

// type AuthResponse = {
//   res: {
//     access: string;
//     refresh: string;
//     role: "ADMIN" | "MANAGER" | "AGENT" | string;
//     org_slug?: string;
//     email: string;
//   };
// };

// const API_BASE_URL =
//   process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

// export default function SigninModal({
//   isOpen,
//   onClose,
//   onOpenSignup,
// }: SigninModalProps) {
//   const router = useRouter();

//   const [mounted, setMounted] = useState(false);

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [forgotEmail, setForgotEmail] = useState("");

//   const [showForgotPassword, setShowForgotPassword] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [googleLoading, setGoogleLoading] = useState(false);
//   const [forgotLoading, setForgotLoading] = useState(false);

//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   useEffect(() => {
//     setMounted(true);
//   }, []);

//   const finishAuth = (data: AuthResponse) => {
//     localStorage.setItem("access_token", data.res.access);
//     localStorage.setItem("refresh_token", data.res.refresh);
//     localStorage.setItem("role", data.res.role);
//     localStorage.setItem("org_slug", data.res.org_slug || "");
//     localStorage.setItem("email", data.res.email);

//     onClose();

//     if (data.res.role === "ADMIN") router.push("/admin");
//     else if (data.res.role === "MANAGER") router.push("/manager");
//     else if (data.res.role === "AGENT") router.push("/agent");
//     else router.push("/user");
//   };

//   const handleLogin = async () => {
//     setError("");
//     setSuccess("");

//     if (!email || !password) {
//       setError("Email and password are required");
//       return;
//     }

//     try {
//       setLoading(true);

//       const res = await fetch(`${API_BASE_URL}/api/v1/auth/login/`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         credentials: "include",
//         body: JSON.stringify({ email, password }),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         setError(data.detail || "Invalid email or password");
//         return;
//       }

//       finishAuth(data);
//     } catch {
//       setError("Backend server is not reachable");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleGoogleLogin = async (
//     credentialResponse: CredentialResponse
//   ) => {
//     setError("");
//     setSuccess("");

//     if (!credentialResponse.credential) {
//       setError("Google sign in failed. Please try again.");
//       return;
//     }

//     try {
//       setGoogleLoading(true);

//       const res = await fetch(`${API_BASE_URL}/api/v1/auth/google/`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         credentials: "include",
//         body: JSON.stringify({
//           credential: credentialResponse.credential,
//         }),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         setError(data.detail || "Google sign in failed");
//         return;
//       }

//       finishAuth(data);
//     } catch {
//       setError("Backend server is not reachable");
//     } finally {
//       setGoogleLoading(false);
//     }
//   };

//   return (
//     <AnimatePresence>
//       {isOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
//           <motion.div
//             className="absolute inset-0 bg-black/70 backdrop-blur-md"
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             onClick={onClose}
//           />

//           <motion.div
//             onClick={(e) => e.stopPropagation()}
//             initial={{ opacity: 0, scale: 0.92, y: 30 }}
//             animate={{ opacity: 1, scale: 1, y: 0 }}
//             exit={{ opacity: 0, scale: 0.92, y: 20 }}
//             className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-black/90 p-8 shadow-2xl"
//           >
//             <h2 className="mb-6 bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-center text-xl font-semibold text-transparent">
//               ResolveX Pro
//             </h2>

//             {error && (
//               <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
//                 {error}
//               </div>
//             )}

//             {success && (
//               <div className="mb-4 rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-300">
//                 {success}
//               </div>
//             )}

//             <label className="text-xs text-gray-400">Email</label>

//             <input
//               type="email"
//               placeholder="you@example.com"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               className="mb-5 mt-2 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-white/30"
//             />

//             <label className="text-xs text-gray-400">Password</label>

//             <input
//               type="password"
//               placeholder="••••••••"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               onKeyDown={(e) => {
//                 if (e.key === "Enter") handleLogin();
//               }}
//               className="mb-6 mt-2 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-white/30"
//             />

//             <motion.button
//               onClick={handleLogin}
//               disabled={loading || googleLoading}
//               whileHover={{ scale: loading ? 1 : 1.02 }}
//               whileTap={{ scale: loading ? 1 : 0.98 }}
//               className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 py-3 font-medium text-white disabled:opacity-50"
//             >
//               {loading ? "Signing in..." : "Continue"}
//             </motion.button>

//             <div className="my-5 flex items-center gap-3">
//               <div className="h-px flex-1 bg-white/10" />
//               <span className="text-xs text-gray-500">or</span>
//               <div className="h-px flex-1 bg-white/10" />
//             </div>

//             <div className="flex justify-center">
//               {mounted && !googleLoading ? (
//                 <GoogleLogin
//                   onSuccess={handleGoogleLogin}
//                   onError={() =>
//                     setError("Google sign in failed. Please try again.")
//                   }
//                   theme="filled_black"
//                   size="large"
//                   width="304"
//                 />
//               ) : (
//                 <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-gray-300">
//                   Signing in with Google...
//                 </div>
//               )}
//             </div>

//             <p className="mt-5 text-center text-xs text-gray-500">
//               Only invited users allowed
//             </p>

//             <div className="mt-6 text-center">
//               <p className="text-sm text-gray-400">
//                 Don&apos;t have an account?
//               </p>

//               <button
//                 onClick={() => {
//                   onClose();
//                   onOpenSignup();
//                 }}
//                 className="mt-2 text-sm font-medium text-blue-400 hover:text-blue-300"
//               >
//                 Create one
//               </button>
//             </div>
//           </motion.div>
//         </div>
//       )}
//     </AnimatePresence>
//   );
// }


"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { GoogleLogin, CredentialResponse } from "@react-oauth/google";

type SigninModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onOpenSignup: () => void;
};

type AuthResponse = {
  res: {
    access: string;
    refresh: string;
    role: "ADMIN" | "MANAGER" | "AGENT" | string;
    org_slug?: string;
    email: string;
  };
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

export default function SigninModal({
  isOpen,
  onClose,
  onOpenSignup,
}: SigninModalProps) {
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const finishAuth = (data: AuthResponse) => {
    localStorage.setItem("access_token", data.res.access);
    localStorage.setItem("refresh_token", data.res.refresh);
    localStorage.setItem("role", data.res.role);
    localStorage.setItem("org_slug", data.res.org_slug || "");
    localStorage.setItem("email", data.res.email);

    onClose();

    if (data.res.role === "ADMIN") router.push("/admin");
    else if (data.res.role === "MANAGER") router.push("/manager");
    else if (data.res.role === "AGENT") router.push("/agent");
    else router.push("/user");
  };

  const handleLogin = async () => {
    setError("");
    setSuccess("");

    if (!email || !password) {
      setError("Email and password are required");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(`${API_BASE_URL}/api/v1/auth/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.detail || "Invalid email or password");
        return;
      }

      finishAuth(data);
    } catch {
      setError("Backend server is not reachable");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async (
    credentialResponse: CredentialResponse
  ) => {
    setError("");
    setSuccess("");

    if (!credentialResponse.credential) {
      setError("Google sign in failed. Please try again.");
      return;
    }

    try {
      setGoogleLoading(true);

      const res = await fetch(`${API_BASE_URL}/api/v1/auth/google/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          credential: credentialResponse.credential,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.detail || "Google sign in failed");
        return;
      }

      finishAuth(data);
    } catch {
      setError("Backend server is not reachable");
    } finally {
      setGoogleLoading(false);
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
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.92, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-black/90 p-8 shadow-2xl"
          >
            <h2 className="mb-6 bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-center text-xl font-semibold text-transparent">
              ResolveX Pro
            </h2>

            {error && (
              <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-300">
                {success}
              </div>
            )}

            <label className="text-xs text-gray-400">Email</label>

            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mb-5 mt-2 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-white/30"
            />

            <label className="text-xs text-gray-400">Password</label>

            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleLogin();
              }}
              className="mb-6 mt-2 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-white/30"
            />

            <motion.button
              onClick={handleLogin}
              disabled={loading || googleLoading}
              whileHover={{ scale: loading || googleLoading ? 1 : 1.02 }}
              whileTap={{ scale: loading || googleLoading ? 1 : 0.98 }}
              className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 py-3 font-medium text-white disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Continue"}
            </motion.button>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs text-gray-500">or</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <div className="flex justify-center">
              {mounted && !googleLoading ? (
                <GoogleLogin
                  onSuccess={handleGoogleLogin}
                  onError={() =>
                    setError("Google sign in failed. Please try again.")
                  }
                  theme="filled_black"
                  size="large"
                  width="304"
                />
              ) : (
                <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-gray-300">
                  Signing in with Google...
                </div>
              )}
            </div>

            <p className="mt-5 text-center text-xs text-gray-500">
              Only invited users allowed
            </p>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-400">
                Don&apos;t have an account?
              </p>

              <button
                onClick={() => {
                  onClose();
                  onOpenSignup();
                }}
                className="mt-2 text-sm font-medium text-blue-400 hover:text-blue-300"
              >
                Create one
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}