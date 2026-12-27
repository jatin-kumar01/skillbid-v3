// import React, { useState, useEffect, useMemo } from "react";
// import axios from "axios";
//
// const API_BASE = "http://localhost:8080";
//
// // ---------------------------------------------------------------------------
// // 100% Isolated Per-Tab Session Storage
// // - Uses BOTH window.name + URL query (?tab=...) so even duplicated tabs
// //   keep completely separate auth sessions (Admin in Tab 1, Client in Tab 2).
// // - Zero localStorage / cookies for auth so tabs never overwrite each other.
// // ---------------------------------------------------------------------------
// function initIsolatedTabId() {
//   const params = new URLSearchParams(window.location.search);
//   const urlTab = params.get("tab");
//   if (urlTab && urlTab.startsWith("sb_")) {
//     window.name = urlTab;
//     return urlTab;
//   }
//   if (!window.name || !window.name.startsWith("sb_")) {
//     const unique = `sb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
//     window.name = unique;
//   }
//   return window.name;
// }
//
// const TAB_ID = initIsolatedTabId();
// const STORAGE_KEYS = {
//   token: `${TAB_ID}_token`,
//   user: `${TAB_ID}_user`,
//   demo: `${TAB_ID}_demo`,
// };
//
// const api = axios.create({
//   baseURL: API_BASE,
//   headers: { "Content-Type": "application/json" },
// });
//
// api.interceptors.request.use((config) => {
//   const token = sessionStorage.getItem(STORAGE_KEYS.token);
//   if (token) config.headers.Authorization = `Bearer ${token}`;
//   return config;
// });
//
// // ---------------------------------------------------------------------------
// // Real-time Cross-Tab Shared State Hook (Demo Mode Sync)
// // - Syncs data (notifications, projects, proposals, contracts, chat, users)
// //   across all open tabs instantly via localStorage + storage event.
// // ---------------------------------------------------------------------------
// function useSyncedState(key, initialValue) {
//   const [state, setState] = useState(() => {
//     try {
//       const saved = localStorage.getItem(key);
//       return saved ? JSON.parse(saved) : initialValue;
//     } catch {
//       return initialValue;
//     }
//   });
//
//   useEffect(() => {
//     try {
//       localStorage.setItem(key, JSON.stringify(state));
//     } catch {
//       // Ignore storage quota errors
//     }
//   }, [key, state]);
//
//   useEffect(() => {
//     const handleStorage = (e) => {
//       if (e.key === key && e.newValue) {
//         try {
//           setState(JSON.parse(e.newValue));
//         } catch {
//           // Ignore malformed JSON
//         }
//       }
//     };
//     window.addEventListener("storage", handleStorage);
//     return () => window.removeEventListener("storage", handleStorage);
//   }, [key]);
//
//   return [state, setState];
// }
//
// function SkillBidLogo({ size = 34 }) {
//   return (
//       <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
//         <defs>
//           <linearGradient id="sbGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
//             <stop offset="0%" stopColor="#6366f1" />
//             <stop offset="50%" stopColor="#8b5cf6" />
//             <stop offset="100%" stopColor="#06b6d4" />
//           </linearGradient>
//         </defs>
//         <rect width="40" height="40" rx="11" fill="url(#sbGrad)" fillOpacity="0.16" stroke="url(#sbGrad)" strokeWidth="1.6" />
//         <path d="M20 7L31 18L20 33L9 18L20 7Z" fill="url(#sbGrad)" fillOpacity="0.25" stroke="url(#sbGrad)" strokeWidth="2" strokeLinejoin="round" />
//         <path d="M20 7L20 33M9 18L31 18" stroke="#e0e7ff" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.85" />
//         <circle cx="20" cy="18" r="2.8" fill="#22d3ee" />
//       </svg>
//   );
// }
//
// const DEMO_USERS = [
//   { id: 1, name: "Jatin Admin", email: "admin@skillbid.com", role: "ADMIN", status: "ACTIVE", joined: "12 Nov 2026" },
//   { id: 2, name: "Aarav Tech Client", email: "client@skillbid.com", role: "CLIENT", status: "ACTIVE", joined: "18 Nov 2026" },
//   { id: 3, name: "Priya Dev Freelancer", email: "freelancer@skillbid.com", role: "FREELANCER", status: "ACTIVE", joined: "21 Nov 2026" },
//   { id: 4, name: "Rohan Verma", email: "rohan@skillbid.com", role: "CLIENT", status: "ACTIVE", joined: "02 Dec 2026" },
//   { id: 5, name: "Sneha Kapoor", email: "sneha@skillbid.com", role: "FREELANCER", status: "SUSPENDED", joined: "09 Dec 2026" },
// ];
//
// const INITIAL_PROJECTS = [
//   {
//     id: 101,
//     title: "Spring Boot Microservices API Gateway",
//     client: "Aarav Tech Client",
//     budget: 45000,
//     deadline: "2027-01-20",
//     status: "OPEN",
//     skills: ["Java 21", "Spring Boot", "JWT"],
//     proposals: 3,
//     description: "Need a production-ready Spring Cloud Gateway with Eureka discovery, rate limiting, and JWT validation.",
//   },
//   {
//     id: 102,
//     title: "React Dark Dashboard UI Kit",
//     client: "Rohan Verma",
//     budget: 28000,
//     deadline: "2027-01-12",
//     status: "IN_PROGRESS",
//     skills: ["React", "Tailwind CSS", "Vite"],
//     proposals: 5,
//     description: "Responsive dark-mode admin and client dashboards with reusable chart/table components.",
//   },
//   {
//     id: 103,
//     title: "PostgreSQL Schema Optimization",
//     client: "Aarav Tech Client",
//     budget: 18000,
//     deadline: "2027-01-08",
//     status: "COMPLETED",
//     skills: ["PostgreSQL", "Flyway"],
//     proposals: 2,
//     description: "Indexing strategy, slow query fixes, and clean Flyway migration scripts.",
//   },
// ];
//
// const INITIAL_PROPOSALS = [
//   {
//     id: 201,
//     projectId: 101,
//     projectTitle: "Spring Boot Microservices API Gateway",
//     freelancer: "Priya Dev Freelancer",
//     bidAmount: 42000,
//     coverNote: "Experienced with Spring Cloud Gateway, Eureka, and JWT refresh token rotation.",
//     status: "PENDING",
//     date: "26 Dec 2026",
//   },
// ];
//
// const INITIAL_CONTRACTS = [
//   {
//     id: 301,
//     projectTitle: "React Dark Dashboard UI Kit",
//     client: "Rohan Verma",
//     freelancer: "Priya Dev Freelancer",
//     amount: 28000,
//     escrowStatus: "HELD",
//     contractStatus: "ACTIVE",
//     submissionNote: "",
//   },
// ];
//
// const INITIAL_MESSAGES = [
//   { id: 1, sender: "Aarav Tech Client", text: "Hi, can we finalize the JWT refresh flow today?", time: "10:15 AM" },
//   { id: 2, sender: "Priya Dev Freelancer", text: "Yes! I will push the API Gateway config shortly.", time: "10:18 AM" },
// ];
//
// const INITIAL_NOTIFICATIONS = [
//   "Welcome to SkillBid — strict per-tab session isolation is active.",
//   "Tip: Open a new tab to log in as Admin, Client, or Freelancer simultaneously.",
// ];
//
// export default function App() {
//   const [user, setUser] = useState(null);
//   const [demoMode, setDemoMode] = useState(false);
//   const [activeTab, setActiveTab] = useState("overview");
//
//   // Auth state
//   const [authMode, setAuthMode] = useState("login"); // "login" | "register"
//   const [fullName, setFullName] = useState("");
//   const [regRole, setRegRole] = useState("ROLE_FREELANCER");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [authError, setAuthError] = useState("");
//   const [authSuccess, setAuthSuccess] = useState("");
//   const [loading, setLoading] = useState(false);
//
//   // Synced app data state (shared live across all tabs in Demo Mode)
//   const [users, setUsers] = useSyncedState("skillbid_shared_users", DEMO_USERS);
//   const [projects, setProjects] = useSyncedState("skillbid_shared_projects", INITIAL_PROJECTS);
//   const [proposals, setProposals] = useSyncedState("skillbid_shared_proposals", INITIAL_PROPOSALS);
//   const [contracts, setContracts] = useSyncedState("skillbid_shared_contracts", INITIAL_CONTRACTS);
//   const [messages, setMessages] = useSyncedState("skillbid_shared_messages", INITIAL_MESSAGES);
//   const [notifications, setNotifications] = useSyncedState(
//       "skillbid_shared_notifications",
//       INITIAL_NOTIFICATIONS
//   );
//
//   // UI state
//   const [userSearch, setUserSearch] = useState("");
//   const [projectSearch, setProjectSearch] = useState("");
//   const [chatInput, setChatInput] = useState("");
//   const [showNotif, setShowNotif] = useState(false);
//   const [announceSent, setAnnounceSent] = useState(false);
//
//   // Profile state
//   const [profile, setProfile] = useState({
//     title: "Full-Stack Java & React Developer",
//     hourlyRate: "1200",
//     skills: "Java 21, Spring Boot, React, PostgreSQL, REST APIs",
//     bio: "Building scalable microservices and clean dark-mode dashboards.",
//   });
//   const [profileSaved, setProfileSaved] = useState(false);
//
//   // Modals
//   const [newProjectModal, setNewProjectModal] = useState(false);
//   const [projectForm, setProjectForm] = useState({ title: "", budget: "", deadline: "", skills: "", description: "" });
//   const [proposalModal, setProposalModal] = useState(null);
//   const [proposalForm, setProposalForm] = useState({ bidAmount: "", coverNote: "" });
//   const [submitWorkModal, setSubmitWorkModal] = useState(null);
//   const [workNote, setWorkNote] = useState("");
//   const [announcement, setAnnouncement] = useState("");
//
//   // useEffect(() => {
//   //   const savedUser = sessionStorage.getItem(STORAGE_KEYS.user);
//   //   const savedDemo = sessionStorage.getItem(STORAGE_KEYS.demo) === "true";
//   //   if (savedUser) {
//   //     setUser(JSON.parse(savedUser));
//   //     setDemoMode(savedDemo);
//   //   }
//   // }, []);
//
//   useEffect(() => {
//     const savedUser = sessionStorage.getItem(STORAGE_KEYS.user);
//     const savedDemo = sessionStorage.getItem(STORAGE_KEYS.demo) === "true";
//     if (savedUser) {
//       setUser(JSON.parse(savedUser));
//       setDemoMode(savedDemo);
//     }
//   }, []);
//
//   // <-- YAHAN PASTE KAREIN -->
//   useEffect(() => {
//     if (!user || demoMode || user.role !== "ADMIN") return;
//
//     const fetchBackendUsers = async () => {
//       try {
//         const res = await api.get("/api/admin/users"); // apna exact endpoint URL yahan dalein
//         const list = Array.isArray(res.data) ? res.data : res.data?.users || [];
//         if (list.length > 0) {
//           const formatted = list.map((u) => ({
//             id: u.id,
//             name: u.fullName || u.name || u.email?.split("@")[0],
//             email: u.email,
//             role: String(u.role || "FREELANCER").replace(/^ROLE_/, "").toUpperCase(),
//             status: u.status || (u.enabled === false ? "SUSPENDED" : "ACTIVE"),
//             joined: u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN") : "—",
//           }));
//           setUsers(formatted);
//         }
//       } catch (err) {
//         console.error("Failed to fetch users from backend:", err);
//       }
//     };
//
//     fetchBackendUsers();
//   }, [user, demoMode]);
//
//   const persistSession = (userObj, token, isDemo) => {
//     sessionStorage.setItem(STORAGE_KEYS.token, token);
//     sessionStorage.setItem(STORAGE_KEYS.user, JSON.stringify(userObj));
//     sessionStorage.setItem(STORAGE_KEYS.demo, String(isDemo));
//     setUser(userObj);
//     setDemoMode(isDemo);
//     setActiveTab("overview");
//   };
//
//   // Strict Backend Login (no demo fallback)
//   // const handleLogin = async (e) => {
//   //   e.preventDefault();
//   //   setAuthError("");
//   //   setAuthSuccess("");
//   //   setLoading(true);
//   //   try {
//   //     const res = await api.post("/api/auth/login", { email, password });
//   //     const data = res.data;
//   //     const userObj = {
//   //       id: data.id || data.userId,
//   //       email: data.email || email,
//   //       role: (data.role || "FREELANCER").replace(/^ROLE_/, "").toUpperCase(),
//   //       name: data.fullName || data.name || email.split("@")[0],
//   //     };
//   //     persistSession(userObj, data.token, false);
//   //   } catch (err) {
//   //     const msg =
//   //         err.response?.data?.message ||
//   //         err.response?.data?.error ||
//   //         "Backend se connect nahi hua (localhost:8080) ya credentials galat hain. Demo ke liye niche ke 3 buttons use karein.";
//   //     setAuthError(msg);
//   //   } finally {
//   //     setLoading(false);
//   //   }
//   // };
//
//
//   const parseJwt = (token) => {
//     try {
//       const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
//       return JSON.parse(atob(base64));
//     } catch {
//       return {};
//     }
//   };
//
//   const handleLogin = async (e) => {
//     e.preventDefault();
//     setAuthError("");
//     setAuthSuccess("");
//     setLoading(true);
//     try {
//       const res = await api.post("/api/auth/login", { email, password });
//       const data = res.data;
//       const tokenPayload = data.token ? parseJwt(data.token) : {};
//
//       const rawRole =
//           data.role ||
//           data.user?.role ||
//           tokenPayload.role ||
//           (Array.isArray(tokenPayload.roles) ? tokenPayload.roles[0] : "") ||
//           (Array.isArray(tokenPayload.authorities) ? tokenPayload.authorities[0] : "") ||
//           "FREELANCER";
//
//       const userObj = {
//         id: data.id || data.userId || data.user?.id || tokenPayload.userId || tokenPayload.sub,
//         email: data.email || data.user?.email || tokenPayload.email || email,
//         role: String(rawRole).replace(/^ROLE_/, "").toUpperCase(),
//         name: data.fullName || data.name || data.user?.name || email.split("@")[0],
//       };
//       persistSession(userObj, data.token, false);
//     } catch (err) {
//       const msg =
//           err.response?.data?.message ||
//           err.response?.data?.error ||
//           "Backend se connect nahi hua (localhost:8080) ya credentials galat hain.";
//       setAuthError(msg);
//     } finally {
//       setLoading(false);
//     }
//   };
//
//   // Strict Backend Register
//   const handleRegister = async (e) => {
//     e.preventDefault();
//     setAuthError("");
//     setAuthSuccess("");
//     setLoading(true);
//     try {
//       await api.post("/api/auth/register", {
//         name: fullName,
//         fullName,
//         email,
//         password,
//         role: regRole,
//       });
//       setAuthSuccess("Account create ho gaya! Ab Sign In karein.");
//       setAuthMode("login");
//       setFullName("");
//       setPassword("");
//     } catch (err) {
//       const msg =
//           err.response?.data?.message ||
//           err.response?.data?.error ||
//           "Registration fail hua. Check karein ki localhost:8080 backend chal raha hai.";
//       setAuthError(msg);
//     } finally {
//       setLoading(false);
//     }
//   };
//
//   // 1-Click Demo Buttons (Demo Data Only)
//   const quickDemoLogin = (role) => {
//     const found = DEMO_USERS.find((u) => u.role === role);
//     if (found) persistSession(found, `demo-jwt-${role}-${TAB_ID}`, true);
//   };
//
//   const handleLogout = () => {
//     sessionStorage.removeItem(STORAGE_KEYS.token);
//     sessionStorage.removeItem(STORAGE_KEYS.user);
//     sessionStorage.removeItem(STORAGE_KEYS.demo);
//     setUser(null);
//     setDemoMode(false);
//   };
//
//   const openNewIsolatedTab = () => {
//     const newTabId = `sb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
//     const url = `${window.location.origin}${window.location.pathname}?tab=${newTabId}`;
//     window.open(url, "_blank");
//   };
//
//   const toggleUserStatus = (id) => {
//     setUsers((prev) =>
//         prev.map((u) => (u.id === id ? { ...u, status: u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" } : u))
//     );
//   };
//
//   const handleCreateProject = (e) => {
//     e.preventDefault();
//     const newProj = {
//       id: Date.now(),
//       title: projectForm.title,
//       client: user.name,
//       budget: Number(projectForm.budget),
//       deadline: projectForm.deadline || "2027-02-01",
//       status: "OPEN",
//       skills: projectForm.skills.split(",").map((s) => s.trim()).filter(Boolean),
//       proposals: 0,
//       description: projectForm.description || "New project posted via SkillBid Client workspace.",
//     };
//     setProjects((prev) => [newProj, ...prev]);
//     setNotifications((prev) => [`New project posted: ${newProj.title}`, ...prev]);
//     setProjectForm({ title: "", budget: "", deadline: "", skills: "", description: "" });
//     setNewProjectModal(false);
//   };
//
//   const handleSubmitProposal = (e) => {
//     e.preventDefault();
//     const newProp = {
//       id: Date.now(),
//       projectId: proposalModal.id,
//       projectTitle: proposalModal.title,
//       freelancer: user.name,
//       bidAmount: Number(proposalForm.bidAmount),
//       coverNote: proposalForm.coverNote,
//       status: "PENDING",
//       date: "Today",
//     };
//     setProposals((prev) => [newProp, ...prev]);
//     setProjects((prev) => prev.map((p) => (p.id === proposalModal.id ? { ...p, proposals: p.proposals + 1 } : p)));
//     setNotifications((prev) => [`Proposal submitted for ${proposalModal.title}`, ...prev]);
//     setProposalModal(null);
//     setProposalForm({ bidAmount: "", coverNote: "" });
//   };
//
//   const handleProposalAction = (id, action) => {
//     setProposals((prev) => prev.map((p) => (p.id === id ? { ...p, status: action } : p)));
//     if (action === "ACCEPTED") {
//       const prop = proposals.find((p) => p.id === id);
//       if (prop) {
//         setContracts((prev) => [
//           {
//             id: Date.now(),
//             projectTitle: prop.projectTitle,
//             client: user.name,
//             freelancer: prop.freelancer,
//             amount: prop.bidAmount,
//             escrowStatus: "HELD",
//             contractStatus: "ACTIVE",
//             submissionNote: "",
//           },
//           ...prev,
//         ]);
//         setNotifications((prev) => [
//           `Contract created for ${prop.projectTitle} (₹${prop.bidAmount.toLocaleString("en-IN")})`,
//           ...prev,
//         ]);
//       }
//     }
//   };
//
//   const handleWorkSubmit = (e) => {
//     e.preventDefault();
//     setContracts((prev) =>
//         prev.map((c) =>
//             c.id === submitWorkModal.id ? { ...c, contractStatus: "SUBMITTED", submissionNote: workNote } : c
//         )
//     );
//     setNotifications((prev) => [`Work submitted for ${submitWorkModal.projectTitle}`, ...prev]);
//     setSubmitWorkModal(null);
//     setWorkNote("");
//   };
//
//   const releaseEscrow = (id) => {
//     setContracts((prev) =>
//         prev.map((c) => (c.id === id ? { ...c, escrowStatus: "RELEASED", contractStatus: "COMPLETED" } : c))
//     );
//   };
//
//   const sendMessage = (e) => {
//     e.preventDefault();
//     if (!chatInput.trim()) return;
//     setMessages((prev) => [...prev, { id: Date.now(), sender: user.name, text: chatInput, time: "Just now" }]);
//     setChatInput("");
//   };
//
//   const sendAnnouncement = (e) => {
//     e.preventDefault();
//     if (!announcement.trim()) return;
//     setNotifications((prev) => [`Admin Broadcast: ${announcement.trim()}`, ...prev]);
//     setAnnouncement("");
//     setAnnounceSent(true);
//     setTimeout(() => setAnnounceSent(false), 3000);
//   };
//
//   const filteredUsers = useMemo(
//       () =>
//           users.filter(
//               (u) =>
//                   u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
//                   u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
//                   u.role.toLowerCase().includes(userSearch.toLowerCase())
//           ),
//       [users, userSearch]
//   );
//
//   const filteredProjects = useMemo(
//       () =>
//           projects.filter(
//               (p) =>
//                   p.title.toLowerCase().includes(projectSearch.toLowerCase()) ||
//                   p.skills.some((s) => s.toLowerCase().includes(projectSearch.toLowerCase()))
//           ),
//       [projects, projectSearch]
//   );
//
//   const escrowTotal = contracts.reduce((acc, c) => acc + c.amount, 0);
//
//   if (!user) {
//     return (
//         <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
//           <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
//             <div className="flex items-center justify-between mb-6">
//               <div className="flex items-center gap-3">
//                 <SkillBidLogo size={42} />
//                 <div>
//                   <h1 className="text-2xl font-bold tracking-tight text-white">SkillBid</h1>
//                   <p className="text-xs text-slate-400">Multi-Tab Isolated Workspace</p>
//                 </div>
//               </div>
//               <span className="px-2 py-1 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono text-indigo-300">
//               TAB: {TAB_ID.slice(-5)}
//             </span>
//             </div>
//
//             <div className="grid grid-cols-2 gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg mb-5">
//               <button
//                   type="button"
//                   onClick={() => {
//                     setAuthMode("login");
//                     setAuthError("");
//                     setAuthSuccess("");
//                   }}
//                   className={`py-1.5 rounded-md text-xs font-medium transition ${
//                       authMode === "login"
//                           ? "bg-indigo-600 text-white"
//                           : "text-slate-400 hover:text-slate-200"
//                   }`}
//               >
//                 Sign In
//               </button>
//               <button
//                   type="button"
//                   onClick={() => {
//                     setAuthMode("register");
//                     setAuthError("");
//                     setAuthSuccess("");
//                   }}
//                   className={`py-1.5 rounded-md text-xs font-medium transition ${
//                       authMode === "register"
//                           ? "bg-indigo-600 text-white"
//                           : "text-slate-400 hover:text-slate-200"
//                   }`}
//               >
//                 Create New Account
//               </button>
//             </div>
//
//             {authError && (
//                 <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
//                   {authError}
//                 </div>
//             )}
//             {authSuccess && (
//                 <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
//                   {authSuccess}
//                 </div>
//             )}
//
//             <form onSubmit={authMode === "login" ? handleLogin : handleRegister} className="space-y-4">
//               {authMode === "register" && (
//                   <div>
//                     <label className="block text-xs text-slate-400 mb-1">Full Name</label>
//                     <input
//                         type="text"
//                         required
//                         value={fullName}
//                         onChange={(e) => setFullName(e.target.value)}
//                         placeholder="Jatin Kumar"
//                         className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500 text-sm"
//                     />
//                   </div>
//               )}
//
//               <div>
//                 <label className="block text-xs text-slate-400 mb-1">Email Address</label>
//                 <input
//                     type="email"
//                     required
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     placeholder="ram@gmail.com"
//                     className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500 text-sm"
//                 />
//               </div>
//
//               <div>
//                 <label className="block text-xs text-slate-400 mb-1">Password</label>
//                 <input
//                     type="password"
//                     required
//                     value={password}
//                     onChange={(e) => setPassword(e.target.value)}
//                     placeholder="••••••••"
//                     className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500 text-sm"
//                 />
//               </div>
//
//               {authMode === "register" && (
//                   <div>
//                     <label className="block text-xs text-slate-400 mb-1">Account Role</label>
//                     <select
//                         value={regRole}
//                         onChange={(e) => setRegRole(e.target.value)}
//                         className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500 text-sm"
//                     >
//                       <option value="ROLE_FREELANCER">Freelancer</option>
//                       <option value="ROLE_CLIENT">Client</option>
//                     </select>
//                   </div>
//               )}
//
//               <button
//                   type="submit"
//                   disabled={loading}
//                   className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition"
//               >
//                 {loading
//                     ? authMode === "login"
//                         ? "Signing in..."
//                         : "Creating account..."
//                     : authMode === "login"
//                         ? "Sign In (Backend)"
//                         : "Create Account (Backend)"}
//               </button>
//             </form>
//
//             <div className="mt-6 pt-6 border-t border-slate-800">
//               <p className="text-xs text-slate-400 mb-3 text-center">
//                 1-Click Demo Login (Demo Data Only — Isolated per tab)
//               </p>
//               <div className="grid grid-cols-3 gap-2">
//                 <button
//                     onClick={() => quickDemoLogin("ADMIN")}
//                     className="py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 text-xs font-medium transition"
//                 >
//                   Admin
//                 </button>
//                 <button
//                     onClick={() => quickDemoLogin("CLIENT")}
//                     className="py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 text-xs font-medium transition"
//                 >
//                   Client
//                 </button>
//                 <button
//                     onClick={() => quickDemoLogin("FREELANCER")}
//                     className="py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20 text-xs font-medium transition"
//                 >
//                   Freelancer
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//     );
//   }
//
//   const navItems =
//       user.role === "ADMIN"
//           ? [
//             { id: "overview", label: "Overview" },
//             { id: "users", label: "Users Management" },
//             { id: "projects", label: "All Projects" },
//             { id: "contracts", label: "Contracts & Escrow" },
//             { id: "announcements", label: "Announcements" },
//           ]
//           : user.role === "CLIENT"
//               ? [
//                 { id: "overview", label: "Overview" },
//                 { id: "projects", label: "My Projects" },
//                 { id: "proposals", label: "Proposals" },
//                 { id: "contracts", label: "Contracts & Escrow" },
//                 { id: "chat", label: "Messages" },
//                 { id: "profile", label: "Profile" },
//               ]
//               : [
//                 { id: "overview", label: "Overview" },
//                 { id: "projects", label: "Browse Projects" },
//                 { id: "proposals", label: "My Proposals" },
//                 { id: "contracts", label: "Active Contracts" },
//                 { id: "chat", label: "Messages" },
//                 { id: "profile", label: "Profile" },
//               ];
//
//   const roleBadgeColor =
//       user.role === "ADMIN"
//           ? "text-amber-400"
//           : user.role === "CLIENT"
//               ? "text-cyan-400"
//               : "text-emerald-400";
//
//   return (
//       <div className="min-h-screen bg-slate-950 text-slate-100 flex">
//         <aside className="w-64 h-screen sticky top-0 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
//           <div className="p-5 flex items-center gap-3 border-b border-slate-800">
//             <SkillBidLogo size={34} />
//             <div className="min-w-0">
//               <h2 className="font-bold text-white leading-tight truncate">SkillBid</h2>
//               <span className={`text-[11px] uppercase tracking-wider font-semibold ${roleBadgeColor}`}>
//               {user.role}
//             </span>
//             </div>
//           </div>
//
//           <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
//             {navItems.map((item) => (
//                 <button
//                     key={item.id}
//                     onClick={() => setActiveTab(item.id)}
//                     className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
//                         activeTab === item.id
//                             ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30"
//                             : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
//                     }`}
//                 >
//                   {item.label}
//                 </button>
//             ))}
//           </nav>
//
//           <div className="p-4 border-t border-slate-800 bg-slate-900/90 space-y-2">
//             <div className="flex items-center justify-between text-[11px]">
//               <span className="text-slate-400 truncate max-w-[130px]">{user.email}</span>
//               <span className="font-mono text-indigo-300 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
//               {TAB_ID.slice(-5)}
//             </span>
//             </div>
//             <button
//                 onClick={openNewIsolatedTab}
//                 className="w-full py-1.5 rounded-lg bg-indigo-600/15 hover:bg-indigo-600/25 text-indigo-300 text-xs font-medium transition border border-indigo-500/30"
//             >
//               + Open New Role Tab
//             </button>
//             <button
//                 onClick={handleLogout}
//                 className="w-full py-2 rounded-lg bg-slate-800 hover:bg-rose-500/20 hover:text-rose-300 text-slate-200 text-xs font-medium transition border border-slate-700"
//             >
//               Sign Out (This Tab)
//             </button>
//           </div>
//         </aside>
//
//         <main className="flex-1 flex flex-col min-w-0">
//           <header className="h-16 px-6 border-b border-slate-800 bg-slate-900/60 backdrop-blur sticky top-0 z-30 flex items-center justify-between">
//             <div className="flex items-center gap-3">
//               <h1 className="text-lg font-semibold text-white capitalize">{activeTab}</h1>
//               {demoMode ? (
//                   <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-amber-500/15 text-amber-300 border border-amber-500/30">
//                 Demo Mode
//               </span>
//               ) : (
//                   <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
//                 Live Backend
//               </span>
//               )}
//             </div>
//             <div className="flex items-center gap-3 relative">
//             <span className="hidden sm:inline text-xs text-slate-400">
//               Signed in as <strong className="text-slate-200">{user.name}</strong>
//             </span>
//               <button
//                   onClick={() => setShowNotif(!showNotif)}
//                   className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 hover:bg-slate-700 transition"
//               >
//                 Notifications ({notifications.length})
//               </button>
//               {showNotif && (
//                   <div className="absolute right-0 top-11 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-3 z-50 space-y-2 max-h-80 overflow-y-auto">
//                     <div className="text-xs font-semibold text-white pb-1 border-b border-slate-800">Recent Alerts</div>
//                     {notifications.map((n, i) => (
//                         <div key={i} className="text-xs text-slate-300 p-2 rounded-lg bg-slate-950 border border-slate-800">
//                           {n}
//                         </div>
//                     ))}
//                   </div>
//               )}
//             </div>
//           </header>
//
//           <div className="p-6 flex-1 space-y-6">
//             {activeTab === "overview" && (
//                 <>
//                   <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
//                     <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
//                       <p className="text-xs text-slate-400">Total Users</p>
//                       <p className="text-2xl font-bold text-white mt-1">{users.length}</p>
//                       <p className="text-[11px] text-emerald-400 mt-1">
//                         {users.filter((u) => u.status === "ACTIVE").length} active accounts
//                       </p>
//                     </div>
//                     <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
//                       <p className="text-xs text-slate-400">Projects</p>
//                       <p className="text-2xl font-bold text-indigo-400 mt-1">{projects.length}</p>
//                       <p className="text-[11px] text-slate-400 mt-1">
//                         {projects.filter((p) => p.status === "OPEN").length} open for bidding
//                       </p>
//                     </div>
//                     <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
//                       <p className="text-xs text-slate-400">Active Contracts</p>
//                       <p className="text-2xl font-bold text-emerald-400 mt-1">{contracts.length}</p>
//                       <p className="text-[11px] text-cyan-400 mt-1">
//                         {contracts.filter((c) => c.escrowStatus === "HELD").length} escrow held
//                       </p>
//                     </div>
//                     <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
//                       <p className="text-xs text-slate-400">Escrow Volume</p>
//                       <p className="text-2xl font-bold text-amber-400 mt-1">₹{escrowTotal.toLocaleString("en-IN")}</p>
//                       <p className="text-[11px] text-slate-400 mt-1">{proposals.length} pending/recent bids</p>
//                     </div>
//                   </div>
//
//                   <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
//                     <div className="xl:col-span-2 space-y-6">
//                       {user.role === "ADMIN" && (
//                           <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
//                             <div className="flex items-center justify-between mb-4">
//                               <h3 className="font-semibold text-white">Recent Platform Users</h3>
//                               <button onClick={() => setActiveTab("users")} className="text-xs text-indigo-400 hover:text-indigo-300">
//                                 View All →
//                               </button>
//                             </div>
//                             <div className="overflow-x-auto">
//                               <table className="w-full text-sm text-left">
//                                 <thead className="text-slate-400 text-xs uppercase border-b border-slate-800">
//                                 <tr>
//                                   <th className="py-2 pr-3">Name</th>
//                                   <th className="py-2 pr-3">Role</th>
//                                   <th className="py-2 pr-3">Status</th>
//                                   <th className="py-2 text-right">Action</th>
//                                 </tr>
//                                 </thead>
//                                 <tbody className="divide-y divide-slate-800/80">
//                                 {users.slice(0, 4).map((u) => (
//                                     <tr key={u.id}>
//                                       <td className="py-2.5 pr-3">
//                                         <div className="text-white font-medium">{u.name}</div>
//                                         <div className="text-xs text-slate-500">{u.email}</div>
//                                       </td>
//                                       <td className="py-2.5 pr-3 text-indigo-300 text-xs font-medium">{u.role}</td>
//                                       <td className="py-2.5 pr-3">
//                                   <span
//                                       className={`px-2 py-0.5 rounded-full text-[11px] ${
//                                           u.status === "ACTIVE"
//                                               ? "bg-emerald-500/15 text-emerald-300"
//                                               : "bg-rose-500/15 text-rose-300"
//                                       }`}
//                                   >
//                                     {u.status}
//                                   </span>
//                                       </td>
//                                       <td className="py-2.5 text-right">
//                                         <button
//                                             onClick={() => toggleUserStatus(u.id)}
//                                             className="text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
//                                         >
//                                           {u.status === "ACTIVE" ? "Suspend" : "Activate"}
//                                         </button>
//                                       </td>
//                                     </tr>
//                                 ))}
//                                 </tbody>
//                               </table>
//                             </div>
//                           </div>
//                       )}
//
//                       {user.role === "CLIENT" && (
//                           <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
//                             <div className="flex items-center justify-between mb-4">
//                               <h3 className="font-semibold text-white">Proposals Requiring Action</h3>
//                               <button
//                                   onClick={() => setNewProjectModal(true)}
//                                   className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
//                               >
//                                 + Post Project
//                               </button>
//                             </div>
//                             <div className="space-y-3">
//                               {proposals.map((prop) => (
//                                   <div
//                                       key={prop.id}
//                                       className="p-4 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap justify-between items-center gap-3"
//                                   >
//                                     <div>
//                                       <h4 className="text-sm font-medium text-white">{prop.projectTitle}</h4>
//                                       <p className="text-xs text-slate-400">
//                                         {prop.freelancer} • Bid: ₹{prop.bidAmount.toLocaleString("en-IN")}
//                                       </p>
//                                     </div>
//                                     <div className="flex items-center gap-2">
//                                       {prop.status === "PENDING" ? (
//                                           <>
//                                             <button
//                                                 onClick={() => handleProposalAction(prop.id, "ACCEPTED")}
//                                                 className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs"
//                                             >
//                                               Accept
//                                             </button>
//                                             <button
//                                                 onClick={() => handleProposalAction(prop.id, "REJECTED")}
//                                                 className="px-3 py-1 rounded bg-rose-600/80 hover:bg-rose-500 text-white text-xs"
//                                             >
//                                               Reject
//                                             </button>
//                                           </>
//                                       ) : (
//                                           <span className="px-2.5 py-1 rounded-full text-xs bg-slate-800 text-slate-300">
//                                   {prop.status}
//                                 </span>
//                                       )}
//                                     </div>
//                                   </div>
//                               ))}
//                             </div>
//                           </div>
//                       )}
//
//                       {user.role === "FREELANCER" && (
//                           <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
//                             <div className="flex items-center justify-between mb-4">
//                               <h3 className="font-semibold text-white">Active Contracts</h3>
//                               <button onClick={() => setActiveTab("contracts")} className="text-xs text-indigo-400 hover:text-indigo-300">
//                                 View All →
//                               </button>
//                             </div>
//                             <div className="space-y-3">
//                               {contracts.map((c) => (
//                                   <div
//                                       key={c.id}
//                                       className="p-4 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap justify-between items-center gap-3"
//                                   >
//                                     <div>
//                                       <h4 className="text-sm font-medium text-white">{c.projectTitle}</h4>
//                                       <p className="text-xs text-slate-400">
//                                         Client: {c.client} • ₹{c.amount.toLocaleString("en-IN")} • {c.contractStatus}
//                                       </p>
//                                     </div>
//                                     {c.contractStatus === "ACTIVE" && (
//                                         <button
//                                             onClick={() => setSubmitWorkModal(c)}
//                                             className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
//                                         >
//                                           Submit Work
//                                         </button>
//                                     )}
//                                   </div>
//                               ))}
//                             </div>
//                           </div>
//                       )}
//
//                       <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
//                         <div className="flex items-center justify-between mb-4">
//                           <h3 className="font-semibold text-white">Recent Marketplace Projects</h3>
//                           <button onClick={() => setActiveTab("projects")} className="text-xs text-indigo-400 hover:text-indigo-300">
//                             Explore All →
//                           </button>
//                         </div>
//                         <div className="space-y-3">
//                           {projects.slice(0, 3).map((p) => (
//                               <div
//                                   key={p.id}
//                                   className="p-4 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap justify-between items-center gap-3"
//                               >
//                                 <div>
//                                   <h4 className="text-sm font-medium text-white">{p.title}</h4>
//                                   <p className="text-xs text-slate-400 mt-0.5">
//                                     ₹{p.budget.toLocaleString("en-IN")} • Due {p.deadline} • {p.proposals} bids
//                                   </p>
//                                 </div>
//                                 <div className="flex items-center gap-2">
//                             <span className="px-2.5 py-0.5 text-[11px] rounded-full bg-indigo-500/15 text-indigo-300">
//                               {p.status}
//                             </span>
//                                   {user.role === "FREELANCER" && p.status === "OPEN" && (
//                                       <button
//                                           onClick={() => setProposalModal(p)}
//                                           className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs"
//                                       >
//                                         Bid
//                                       </button>
//                                   )}
//                                 </div>
//                               </div>
//                           ))}
//                         </div>
//                       </div>
//                     </div>
//
//                     <div className="space-y-6">
//                       <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
//                         <h3 className="font-semibold text-white">Quick Actions</h3>
//                         {user.role === "ADMIN" && (
//                             <>
//                               <button
//                                   onClick={() => setActiveTab("announcements")}
//                                   className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition"
//                               >
//                                 Broadcast Announcement
//                               </button>
//                               <button
//                                   onClick={() => setActiveTab("users")}
//                                   className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
//                               >
//                                 Manage Accounts
//                               </button>
//                             </>
//                         )}
//                         {user.role === "CLIENT" && (
//                             <>
//                               <button
//                                   onClick={() => setNewProjectModal(true)}
//                                   className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition"
//                               >
//                                 + Post New Project
//                               </button>
//                               <button
//                                   onClick={() => setActiveTab("contracts")}
//                                   className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
//                               >
//                                 Review Escrow Contracts
//                               </button>
//                             </>
//                         )}
//                         {user.role === "FREELANCER" && (
//                             <>
//                               <button
//                                   onClick={() => setActiveTab("projects")}
//                                   className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition"
//                               >
//                                 Browse Open Projects
//                               </button>
//                               <button
//                                   onClick={() => setActiveTab("profile")}
//                                   className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
//                               >
//                                 Update Profile & Skills
//                               </button>
//                             </>
//                         )}
//                       </div>
//
//                       <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
//                         <h3 className="font-semibold text-white">Live Notifications</h3>
//                         <div className="space-y-2">
//                           {notifications.slice(0, 5).map((n, i) => (
//                               <div key={i} className="text-xs text-slate-300 p-2.5 rounded-lg bg-slate-950 border border-slate-800">
//                                 {n}
//                               </div>
//                           ))}
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </>
//             )}
//
//             {activeTab === "users" && user.role === "ADMIN" && (
//                 <div className="space-y-4">
//                   <input
//                       value={userSearch}
//                       onChange={(e) => setUserSearch(e.target.value)}
//                       placeholder="Search users by name, email, or role..."
//                       className="w-full max-w-md px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
//                   />
//                   <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
//                     <table className="w-full text-sm text-left">
//                       <thead className="bg-slate-950 text-slate-400 text-xs uppercase">
//                       <tr>
//                         <th className="px-4 py-3">Name</th>
//                         <th className="px-4 py-3">Email</th>
//                         <th className="px-4 py-3">Role</th>
//                         <th className="px-4 py-3">Joined</th>
//                         <th className="px-4 py-3">Status</th>
//                         <th className="px-4 py-3 text-right">Action</th>
//                       </tr>
//                       </thead>
//                       <tbody className="divide-y divide-slate-800">
//                       {filteredUsers.map((u) => (
//                           <tr key={u.id}>
//                             <td className="px-4 py-3 text-white font-medium">{u.name}</td>
//                             <td className="px-4 py-3 text-slate-400">{u.email}</td>
//                             <td className="px-4 py-3 text-indigo-300 text-xs font-medium">{u.role}</td>
//                             <td className="px-4 py-3 text-slate-400 text-xs">{u.joined}</td>
//                             <td className="px-4 py-3">
//                           <span
//                               className={`px-2 py-0.5 rounded-full text-xs ${
//                                   u.status === "ACTIVE"
//                                       ? "bg-emerald-500/15 text-emerald-300"
//                                       : "bg-rose-500/15 text-rose-300"
//                               }`}
//                           >
//                             {u.status}
//                           </span>
//                             </td>
//                             <td className="px-4 py-3 text-right">
//                               <button
//                                   onClick={() => toggleUserStatus(u.id)}
//                                   className="text-xs px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
//                               >
//                                 {u.status === "ACTIVE" ? "Suspend" : "Activate"}
//                               </button>
//                             </td>
//                           </tr>
//                       ))}
//                       </tbody>
//                     </table>
//                   </div>
//                 </div>
//             )}
//
//             {activeTab === "projects" && (
//                 <div className="space-y-4">
//                   <div className="flex flex-wrap items-center justify-between gap-3">
//                     <input
//                         value={projectSearch}
//                         onChange={(e) => setProjectSearch(e.target.value)}
//                         placeholder="Search projects or skills..."
//                         className="w-full max-w-md px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
//                     />
//                     {user.role === "CLIENT" && (
//                         <button
//                             onClick={() => setNewProjectModal(true)}
//                             className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium"
//                         >
//                           + Post New Project
//                         </button>
//                     )}
//                   </div>
//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     {filteredProjects.map((p) => (
//                         <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
//                           <div className="flex justify-between items-start gap-2">
//                             <h3 className="font-semibold text-white">{p.title}</h3>
//                             <span className="px-2 py-0.5 text-[11px] rounded-full bg-indigo-500/15 text-indigo-300 shrink-0">
//                         {p.status}
//                       </span>
//                           </div>
//                           <p className="text-xs text-slate-300 leading-relaxed">{p.description}</p>
//                           <p className="text-xs text-slate-400">
//                             Budget: <strong className="text-slate-200">₹{p.budget.toLocaleString("en-IN")}</strong> • Deadline: {p.deadline} • Proposals: {p.proposals}
//                           </p>
//                           <div className="flex flex-wrap gap-1.5">
//                             {p.skills.map((s, idx) => (
//                                 <span key={idx} className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-xs">
//                           {s}
//                         </span>
//                             ))}
//                           </div>
//                           {user.role === "FREELANCER" && p.status === "OPEN" && (
//                               <button
//                                   onClick={() => setProposalModal(p)}
//                                   className="mt-2 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium"
//                               >
//                                 Submit Proposal
//                               </button>
//                           )}
//                         </div>
//                     ))}
//                   </div>
//                 </div>
//             )}
//
//             {activeTab === "proposals" && (
//                 <div className="space-y-3">
//                   {proposals.map((prop) => (
//                       <div
//                           key={prop.id}
//                           className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-wrap justify-between items-center gap-4"
//                       >
//                         <div>
//                           <h4 className="font-medium text-white">{prop.projectTitle}</h4>
//                           <p className="text-xs text-slate-400 mt-1">
//                             {prop.freelancer} • Bid: ₹{prop.bidAmount.toLocaleString("en-IN")} • {prop.date}
//                           </p>
//                           <p className="text-xs text-slate-300 mt-1.5">{prop.coverNote}</p>
//                         </div>
//                         <div className="flex items-center gap-2">
//                           <span className="px-2.5 py-1 rounded-full text-xs bg-slate-800 text-slate-200">{prop.status}</span>
//                           {user.role === "CLIENT" && prop.status === "PENDING" && (
//                               <>
//                                 <button
//                                     onClick={() => handleProposalAction(prop.id, "ACCEPTED")}
//                                     className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs"
//                                 >
//                                   Accept
//                                 </button>
//                                 <button
//                                     onClick={() => handleProposalAction(prop.id, "REJECTED")}
//                                     className="px-3 py-1 rounded bg-rose-600/80 hover:bg-rose-500 text-white text-xs"
//                                 >
//                                   Reject
//                                 </button>
//                               </>
//                           )}
//                         </div>
//                       </div>
//                   ))}
//                 </div>
//             )}
//
//             {activeTab === "contracts" && (
//                 <div className="space-y-3">
//                   {contracts.map((c) => (
//                       <div key={c.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
//                         <div className="flex flex-wrap justify-between items-center gap-2">
//                           <h4 className="font-semibold text-white">{c.projectTitle}</h4>
//                           <div className="flex gap-2">
//                       <span className="px-2 py-0.5 rounded-full text-xs bg-cyan-500/15 text-cyan-300">
//                         Escrow: {c.escrowStatus}
//                       </span>
//                             <span className="px-2 py-0.5 rounded-full text-xs bg-indigo-500/15 text-indigo-300">
//                         {c.contractStatus}
//                       </span>
//                           </div>
//                         </div>
//                         <p className="text-xs text-slate-400">
//                           Amount: ₹{c.amount.toLocaleString("en-IN")} • Client: {c.client} • Freelancer: {c.freelancer}
//                         </p>
//                         {c.submissionNote && (
//                             <p className="text-xs text-emerald-300 bg-emerald-500/10 p-2 rounded">
//                               Submitted Work: {c.submissionNote}
//                             </p>
//                         )}
//                         <div className="pt-2 flex gap-2">
//                           {user.role === "FREELANCER" && c.contractStatus === "ACTIVE" && (
//                               <button
//                                   onClick={() => setSubmitWorkModal(c)}
//                                   className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-xs"
//                               >
//                                 Submit Work
//                               </button>
//                           )}
//                           {user.role === "CLIENT" && c.escrowStatus === "HELD" && (
//                               <button
//                                   onClick={() => releaseEscrow(c.id)}
//                                   className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs"
//                               >
//                                 Release Escrow Payment
//                               </button>
//                           )}
//                         </div>
//                       </div>
//                   ))}
//                 </div>
//             )}
//
//             {activeTab === "chat" && (
//                 <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col h-[500px]">
//                   <div className="flex-1 overflow-y-auto space-y-3 mb-4">
//                     {messages.map((m) => (
//                         <div key={m.id} className="p-3 rounded-lg bg-slate-950 border border-slate-800">
//                           <div className="flex justify-between text-xs text-slate-400 mb-1">
//                             <span className="text-indigo-300 font-medium">{m.sender}</span>
//                             <span>{m.time}</span>
//                           </div>
//                           <p className="text-sm text-slate-200">{m.text}</p>
//                         </div>
//                     ))}
//                   </div>
//                   <form onSubmit={sendMessage} className="flex gap-2">
//                     <input
//                         value={chatInput}
//                         onChange={(e) => setChatInput(e.target.value)}
//                         placeholder="Type a message..."
//                         className="flex-1 px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
//                     />
//                     <button className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm">
//                       Send
//                     </button>
//                   </form>
//                 </div>
//             )}
//
//             {activeTab === "profile" && (
//                 <form
//                     onSubmit={(e) => {
//                       e.preventDefault();
//                       setProfileSaved(true);
//                       setTimeout(() => setProfileSaved(false), 2500);
//                     }}
//                     className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-2xl space-y-4"
//                 >
//                   <div className="flex items-center justify-between">
//                     <h3 className="font-semibold text-white">Profile Settings</h3>
//                     {profileSaved && <span className="text-xs text-emerald-400">Saved!</span>}
//                   </div>
//                   <div>
//                     <label className="block text-xs text-slate-400 mb-1">Headline</label>
//                     <input
//                         value={profile.title}
//                         onChange={(e) => setProfile({ ...profile, title: e.target.value })}
//                         className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-xs text-slate-400 mb-1">Hourly Rate (₹ / hr)</label>
//                     <input
//                         type="number"
//                         value={profile.hourlyRate}
//                         onChange={(e) => setProfile({ ...profile, hourlyRate: e.target.value })}
//                         className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-xs text-slate-400 mb-1">Skills</label>
//                     <input
//                         value={profile.skills}
//                         onChange={(e) => setProfile({ ...profile, skills: e.target.value })}
//                         className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-xs text-slate-400 mb-1">Bio</label>
//                     <textarea
//                         rows={3}
//                         value={profile.bio}
//                         onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
//                         className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
//                     />
//                   </div>
//                   <button className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium">
//                     Save Profile
//                   </button>
//                 </form>
//             )}
//
//             {activeTab === "announcements" && user.role === "ADMIN" && (
//                 <div className="space-y-6 max-w-2xl">
//                   <form onSubmit={sendAnnouncement} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
//                     <div className="flex items-center justify-between">
//                       <h3 className="font-semibold text-white">Broadcast Notification</h3>
//                       {announceSent && (
//                           <span className="text-xs text-emerald-400 font-medium">Announcement sent to all tabs!</span>
//                       )}
//                     </div>
//                     <textarea
//                         value={announcement}
//                         onChange={(e) => setAnnouncement(e.target.value)}
//                         rows={3}
//                         placeholder="Write a platform-wide announcement..."
//                         className="w-full p-3 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
//                     />
//                     <button className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm">
//                       Send Announcement
//                     </button>
//                   </form>
//
//                   <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
//                     <h3 className="font-semibold text-white">Recent Announcements & Alerts</h3>
//                     <div className="space-y-2">
//                       {notifications.map((n, i) => (
//                           <div key={i} className="text-xs text-slate-300 p-3 rounded-lg bg-slate-950 border border-slate-800">
//                             {n}
//                           </div>
//                       ))}
//                     </div>
//                   </div>
//                 </div>
//             )}
//           </div>
//         </main>
//
//         {newProjectModal && (
//             <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
//               <form onSubmit={handleCreateProject} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
//                 <h3 className="text-lg font-semibold text-white">Post New Project</h3>
//                 <input
//                     required
//                     placeholder="Project Title"
//                     value={projectForm.title}
//                     onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
//                     className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
//                 />
//                 <textarea
//                     rows={2}
//                     placeholder="Short Description"
//                     value={projectForm.description}
//                     onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
//                     className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
//                 />
//                 <input
//                     required
//                     type="number"
//                     placeholder="Budget (INR)"
//                     value={projectForm.budget}
//                     onChange={(e) => setProjectForm({ ...projectForm, budget: e.target.value })}
//                     className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
//                 />
//                 <input
//                     type="date"
//                     value={projectForm.deadline}
//                     onChange={(e) => setProjectForm({ ...projectForm, deadline: e.target.value })}
//                     className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
//                 />
//                 <input
//                     placeholder="Skills (comma separated)"
//                     value={projectForm.skills}
//                     onChange={(e) => setProjectForm({ ...projectForm, skills: e.target.value })}
//                     className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
//                 />
//                 <div className="flex justify-end gap-2">
//                   <button type="button" onClick={() => setNewProjectModal(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm">
//                     Cancel
//                   </button>
//                   <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm">
//                     Post Project
//                   </button>
//                 </div>
//               </form>
//             </div>
//         )}
//
//         {proposalModal && (
//             <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
//               <form onSubmit={handleSubmitProposal} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
//                 <h3 className="text-lg font-semibold text-white">Bid on {proposalModal.title}</h3>
//                 <input
//                     required
//                     type="number"
//                     placeholder="Bid Amount (INR)"
//                     value={proposalForm.bidAmount}
//                     onChange={(e) => setProposalForm({ ...proposalForm, bidAmount: e.target.value })}
//                     className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
//                 />
//                 <textarea
//                     required
//                     rows={3}
//                     placeholder="Cover Note"
//                     value={proposalForm.coverNote}
//                     onChange={(e) => setProposalForm({ ...proposalForm, coverNote: e.target.value })}
//                     className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
//                 />
//                 <div className="flex justify-end gap-2">
//                   <button type="button" onClick={() => setProposalModal(null)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm">
//                     Cancel
//                   </button>
//                   <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm">
//                     Submit Bid
//                   </button>
//                 </div>
//               </form>
//             </div>
//         )}
//
//         {submitWorkModal && (
//             <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
//               <form onSubmit={handleWorkSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
//                 <h3 className="text-lg font-semibold text-white">Submit Work</h3>
//                 <textarea
//                     required
//                     rows={3}
//                     placeholder="GitHub link or delivery summary..."
//                     value={workNote}
//                     onChange={(e) => setWorkNote(e.target.value)}
//                     className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
//                 />
//                 <div className="flex justify-end gap-2">
//                   <button type="button" onClick={() => setSubmitWorkModal(null)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm">
//                     Cancel
//                   </button>
//                   <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm">
//                     Submit
//                   </button>
//                 </div>
//               </form>
//             </div>
//         )}
//       </div>
//   );
// }

import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";

// const API_BASE = "http://localhost:8080";
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

// ---------------------------------------------------------------------------
// 100% Isolated Per-Tab Session Storage
// - Uses BOTH window.name + URL query (?tab=...) so even duplicated tabs
//   keep completely separate auth sessions (Admin in Tab 1, Client in Tab 2).
// - Zero localStorage / cookies for auth so tabs never overwrite each other.
// ---------------------------------------------------------------------------
function initIsolatedTabId() {
  const params = new URLSearchParams(window.location.search);
  const urlTab = params.get("tab");
  if (urlTab && urlTab.startsWith("sb_")) {
    window.name = urlTab;
    return urlTab;
  }
  if (!window.name || !window.name.startsWith("sb_")) {
    const unique = `sb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    window.name = unique;
  }
  return window.name;
}

const TAB_ID = initIsolatedTabId();
const STORAGE_KEYS = {
  token: `${TAB_ID}_token`,
  user: `${TAB_ID}_user`,
  demo: `${TAB_ID}_demo`,
};

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(STORAGE_KEYS.token);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Helper: Treat both ACTIVE and backend APPROVED as active users
const isUserActive = (status) => {
  const s = String(status || "").toUpperCase();
  return s === "ACTIVE" || s === "APPROVED";
};

// ---------------------------------------------------------------------------
// Real-time Cross-Tab Shared State Hook
// - Syncs data (notifications, projects, proposals, contracts, chat, users,
//   and suspended emails) across all open tabs instantly via localStorage.
// ---------------------------------------------------------------------------
function useSyncedState(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [key, state]);

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === key && e.newValue) {
        try {
          setState(JSON.parse(e.newValue));
        } catch {
          // Ignore malformed JSON
        }
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [key]);

  return [state, setState];
}

function SkillBidLogo({ size = 34 }) {
  return (
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="sbGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="50%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="11" fill="url(#sbGrad)" fillOpacity="0.16" stroke="url(#sbGrad)" strokeWidth="1.6" />
        <path d="M20 7L31 18L20 33L9 18L20 7Z" fill="url(#sbGrad)" fillOpacity="0.25" stroke="url(#sbGrad)" strokeWidth="2" strokeLinejoin="round" />
        <path d="M20 7L20 33M9 18L31 18" stroke="#e0e7ff" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.85" />
        <circle cx="20" cy="18" r="2.8" fill="#22d3ee" />
      </svg>
  );
}

const DEMO_USERS = [
  { id: 1, name: "Jatin Admin", email: "admin@skillbid.com", role: "ADMIN", status: "ACTIVE", joined: "12 Nov 2026" },
  { id: 2, name: "Aarav Tech Client", email: "client@skillbid.com", role: "CLIENT", status: "ACTIVE", joined: "18 Nov 2026" },
  { id: 3, name: "Priya Dev Freelancer", email: "freelancer@skillbid.com", role: "FREELANCER", status: "ACTIVE", joined: "21 Nov 2026" },
  { id: 4, name: "Rohan Verma", email: "rohan@skillbid.com", role: "CLIENT", status: "ACTIVE", joined: "02 Dec 2026" },
  { id: 5, name: "Sneha Kapoor", email: "sneha@skillbid.com", role: "FREELANCER", status: "SUSPENDED", joined: "09 Dec 2026" },
];

const INITIAL_PROJECTS = [
  {
    id: 101,
    title: "Spring Boot Microservices API Gateway",
    client: "Aarav Tech Client",
    budget: 45000,
    deadline: "2027-01-20",
    status: "OPEN",
    skills: ["Java 21", "Spring Boot", "JWT"],
    proposals: 3,
    description: "Need a production-ready Spring Cloud Gateway with Eureka discovery, rate limiting, and JWT validation.",
  },
  {
    id: 102,
    title: "React Dark Dashboard UI Kit",
    client: "Rohan Verma",
    budget: 28000,
    deadline: "2027-01-12",
    status: "IN_PROGRESS",
    skills: ["React", "Tailwind CSS", "Vite"],
    proposals: 5,
    description: "Responsive dark-mode admin and client dashboards with reusable chart/table components.",
  },
  {
    id: 103,
    title: "PostgreSQL Schema Optimization",
    client: "Aarav Tech Client",
    budget: 18000,
    deadline: "2027-01-08",
    status: "COMPLETED",
    skills: ["PostgreSQL", "Flyway"],
    proposals: 2,
    description: "Indexing strategy, slow query fixes, and clean Flyway migration scripts.",
  },
];

const INITIAL_PROPOSALS = [
  {
    id: 201,
    projectId: 101,
    projectTitle: "Spring Boot Microservices API Gateway",
    freelancer: "Priya Dev Freelancer",
    bidAmount: 42000,
    coverNote: "Experienced with Spring Cloud Gateway, Eureka, and JWT refresh token rotation.",
    status: "PENDING",
    date: "26 Dec 2026",
  },
];

const INITIAL_CONTRACTS = [
  {
    id: 301,
    projectTitle: "React Dark Dashboard UI Kit",
    client: "Rohan Verma",
    freelancer: "Priya Dev Freelancer",
    amount: 28000,
    escrowStatus: "HELD",
    contractStatus: "ACTIVE",
    submissionNote: "",
  },
];

const INITIAL_MESSAGES = [
  { id: 1, sender: "Aarav Tech Client", text: "Hi, can we finalize the JWT refresh flow today?", time: "10:15 AM" },
  { id: 2, sender: "Priya Dev Freelancer", text: "Yes! I will push the API Gateway config shortly.", time: "10:18 AM" },
];

const INITIAL_NOTIFICATIONS = [
  "Welcome to SkillBid — strict per-tab session isolation is active.",
  "Tip: Open a new tab to log in as Admin, Client, or Freelancer simultaneously.",
];

export default function App() {
  const [user, setUser] = useState(null);
  const [demoMode, setDemoMode] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // Auth state
  const [authMode, setAuthMode] = useState("login"); // "login" | "register"
  const [fullName, setFullName] = useState("");
  const [regRole, setRegRole] = useState("ROLE_FREELANCER");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Synced app data state (shared live across all tabs)
  const [users, setUsers] = useSyncedState("skillbid_shared_users", DEMO_USERS);
  const [suspendedEmails, setSuspendedEmails] = useSyncedState("skillbid_suspended_emails", []);
  const [projects, setProjects] = useSyncedState("skillbid_shared_projects", INITIAL_PROJECTS);
  const [proposals, setProposals] = useSyncedState("skillbid_shared_proposals", INITIAL_PROPOSALS);
  const [contracts, setContracts] = useSyncedState("skillbid_shared_contracts", INITIAL_CONTRACTS);
  const [messages, setMessages] = useSyncedState("skillbid_shared_messages", INITIAL_MESSAGES);
  const [notifications, setNotifications] = useSyncedState(
      "skillbid_shared_notifications",
      INITIAL_NOTIFICATIONS
  );

  // UI state
  const [userSearch, setUserSearch] = useState("");
  const [projectSearch, setProjectSearch] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [showNotif, setShowNotif] = useState(false);
  const [announceSent, setAnnounceSent] = useState(false);

  // Profile state
  const [profile, setProfile] = useState({
    title: "Full-Stack Java & React Developer",
    hourlyRate: "1200",
    skills: "Java 21, Spring Boot, React, PostgreSQL, REST APIs",
    bio: "Building scalable microservices and clean dark-mode dashboards.",
  });
  const [profileSaved, setProfileSaved] = useState(false);

  // Modals
  const [newProjectModal, setNewProjectModal] = useState(false);
  const [projectForm, setProjectForm] = useState({ title: "", budget: "", deadline: "", skills: "", description: "" });
  const [proposalModal, setProposalModal] = useState(null);
  const [proposalForm, setProposalForm] = useState({ bidAmount: "", coverNote: "" });
  const [submitWorkModal, setSubmitWorkModal] = useState(null);
  const [workNote, setWorkNote] = useState("");
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    const savedUser = sessionStorage.getItem(STORAGE_KEYS.user);
    const savedDemo = sessionStorage.getItem(STORAGE_KEYS.demo) === "true";
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setDemoMode(savedDemo);
    }
  }, []);

  // Auto-logout if current user is suspended by Admin (live across tabs + on reload)
  useEffect(() => {
    if (!user || !user.email) return;
    if (suspendedEmails.includes(user.email.toLowerCase())) {
      sessionStorage.removeItem(STORAGE_KEYS.token);
      sessionStorage.removeItem(STORAGE_KEYS.user);
      sessionStorage.removeItem(STORAGE_KEYS.demo);
      setUser(null);
      setDemoMode(false);
      setAuthError("Your account has been suspended by an administrator.");
    }
  }, [user, suspendedEmails]);

  // Fetch live users from backend when Admin is logged in
  useEffect(() => {
    if (!user || demoMode || user.role !== "ADMIN") return;

    const fetchBackendUsers = async () => {
      try {
        const res = await api.get("/api/admin/users");
        const list = Array.isArray(res.data) ? res.data : res.data?.users || [];
        if (list.length > 0) {
          const formatted = list.map((u) => {
            const lowerEmail = (u.email || "").toLowerCase();
            const backendStatus = u.status || (u.enabled === false ? "SUSPENDED" : "ACTIVE");
            const effectiveStatus = suspendedEmails.includes(lowerEmail) ? "SUSPENDED" : backendStatus;
            return {
              id: u.id,
              name: u.fullName || u.name || u.email?.split("@")[0],
              email: u.email,
              role: String(u.role || "FREELANCER").replace(/^ROLE_/, "").toUpperCase(),
              status: effectiveStatus,
              joined: u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN") : "—",
            };
          });
          setUsers(formatted);
        }
      } catch (err) {
        console.error("Failed to fetch users from backend:", err);
      }
    };

    fetchBackendUsers();
  }, [user, demoMode]);

  const persistSession = (userObj, token, isDemo) => {
    sessionStorage.setItem(STORAGE_KEYS.token, token);
    sessionStorage.setItem(STORAGE_KEYS.user, JSON.stringify(userObj));
    sessionStorage.setItem(STORAGE_KEYS.demo, String(isDemo));
    setUser(userObj);
    setDemoMode(isDemo);
    setActiveTab("overview");
  };

  const parseJwt = (token) => {
    try {
      const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      return JSON.parse(atob(base64));
    } catch {
      return {};
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");
    setLoading(true);
    try {
      const res = await api.post("/api/auth/login", { email, password });
      const data = res.data;
      const tokenPayload = data.token ? parseJwt(data.token) : {};

      const rawRole =
          data.role ||
          data.user?.role ||
          tokenPayload.role ||
          (Array.isArray(tokenPayload.roles) ? tokenPayload.roles[0] : "") ||
          (Array.isArray(tokenPayload.authorities) ? tokenPayload.authorities[0] : "") ||
          "FREELANCER";

      const userObj = {
        id: data.id || data.userId || data.user?.id || tokenPayload.userId || tokenPayload.sub,
        email: data.email || data.user?.email || tokenPayload.email || email,
        role: String(rawRole).replace(/^ROLE_/, "").toUpperCase(),
        name: data.fullName || data.name || data.user?.name || email.split("@")[0],
      };

      if (suspendedEmails.includes((userObj.email || "").toLowerCase())) {
        setAuthError("Your account has been suspended by an administrator.");
        setLoading(false);
        return;
      }

      persistSession(userObj, data.token, false);
    } catch (err) {
      const msg =
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to connect to the backend (localhost:8080) or invalid credentials";
      setAuthError(msg);
    } finally {
      setLoading(false);
    }
  };

  // Strict Backend Register
  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");
    setLoading(true);
    try {
      await api.post("/api/auth/register", {
        name: fullName,
        fullName,
        email,
        password,
        role: regRole,
      });
      setAuthSuccess("Account created successfully! Please sign in.");
      setAuthMode("login");
      setFullName("");
      setPassword("");
    } catch (err) {
      const msg =
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Registration failed. Please make sure the backend at localhost:8080 is running.";
      setAuthError(msg);
    } finally {
      setLoading(false);
    }
  };

  // 1-Click Demo Buttons (Demo Data Only)
  const quickDemoLogin = (role) => {
    const found = DEMO_USERS.find((u) => u.role === role);
    if (found) {
      if (suspendedEmails.includes((found.email || "").toLowerCase())) {
        setAuthError("Admin ne currently aapka account suspend kar diya hai.");
        return;
      }
      persistSession(found, `demo-jwt-${role}-${TAB_ID}`, true);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(STORAGE_KEYS.token);
    sessionStorage.removeItem(STORAGE_KEYS.user);
    sessionStorage.removeItem(STORAGE_KEYS.demo);
    setUser(null);
    setDemoMode(false);
  };

  const openNewIsolatedTab = () => {
    const newTabId = `sb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const url = `${window.location.origin}${window.location.pathname}?tab=${newTabId}`;
    window.open(url, "_blank");
  };

  const toggleUserStatus = (id) => {
    setUsers((prev) =>
        prev.map((u) => {
          if (u.id !== id) return u;
          const currentlyActive = isUserActive(u.status);
          const nextStatus = currentlyActive ? "SUSPENDED" : "ACTIVE";
          const lowerEmail = (u.email || "").toLowerCase();

          setSuspendedEmails((emails) => {
            if (nextStatus === "SUSPENDED") {
              return emails.includes(lowerEmail) ? emails : [...emails, lowerEmail];
            } else {
              return emails.filter((e) => e !== lowerEmail);
            }
          });

          return { ...u, status: nextStatus };
        })
    );
  };

  const handleCreateProject = (e) => {
    e.preventDefault();
    const newProj = {
      id: Date.now(),
      title: projectForm.title,
      client: user.name,
      budget: Number(projectForm.budget),
      deadline: projectForm.deadline || "2027-02-01",
      status: "OPEN",
      skills: projectForm.skills.split(",").map((s) => s.trim()).filter(Boolean),
      proposals: 0,
      description: projectForm.description || "New project posted via SkillBid Client workspace.",
    };
    setProjects((prev) => [newProj, ...prev]);
    setNotifications((prev) => [`New project posted: ${newProj.title}`, ...prev]);
    setProjectForm({ title: "", budget: "", deadline: "", skills: "", description: "" });
    setNewProjectModal(false);
  };

  const handleSubmitProposal = (e) => {
    e.preventDefault();
    const newProp = {
      id: Date.now(),
      projectId: proposalModal.id,
      projectTitle: proposalModal.title,
      freelancer: user.name,
      bidAmount: Number(proposalForm.bidAmount),
      coverNote: proposalForm.coverNote,
      status: "PENDING",
      date: "Today",
    };
    setProposals((prev) => [newProp, ...prev]);
    setProjects((prev) => prev.map((p) => (p.id === proposalModal.id ? { ...p, proposals: p.proposals + 1 } : p)));
    setNotifications((prev) => [`Proposal submitted for ${proposalModal.title}`, ...prev]);
    setProposalModal(null);
    setProposalForm({ bidAmount: "", coverNote: "" });
  };

  const handleProposalAction = (id, action) => {
    setProposals((prev) => prev.map((p) => (p.id === id ? { ...p, status: action } : p)));
    if (action === "ACCEPTED") {
      const prop = proposals.find((p) => p.id === id);
      if (prop) {
        setContracts((prev) => [
          {
            id: Date.now(),
            projectTitle: prop.projectTitle,
            client: user.name,
            freelancer: prop.freelancer,
            amount: prop.bidAmount,
            escrowStatus: "HELD",
            contractStatus: "ACTIVE",
            submissionNote: "",
          },
          ...prev,
        ]);
        setNotifications((prev) => [
          `Contract created for ${prop.projectTitle} (₹${prop.bidAmount.toLocaleString("en-IN")})`,
          ...prev,
        ]);
      }
    }
  };

  const handleWorkSubmit = (e) => {
    e.preventDefault();
    setContracts((prev) =>
        prev.map((c) =>
            c.id === submitWorkModal.id ? { ...c, contractStatus: "SUBMITTED", submissionNote: workNote } : c
        )
    );
    setNotifications((prev) => [`Work submitted for ${submitWorkModal.projectTitle}`, ...prev]);
    setSubmitWorkModal(null);
    setWorkNote("");
  };

  const releaseEscrow = (id) => {
    setContracts((prev) =>
        prev.map((c) => (c.id === id ? { ...c, escrowStatus: "RELEASED", contractStatus: "COMPLETED" } : c))
    );
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setMessages((prev) => [...prev, { id: Date.now(), sender: user.name, text: chatInput, time: "Just now" }]);
    setChatInput("");
  };

  const sendAnnouncement = (e) => {
    e.preventDefault();
    if (!announcement.trim()) return;
    setNotifications((prev) => [`Admin Broadcast: ${announcement.trim()}`, ...prev]);
    setAnnouncement("");
    setAnnounceSent(true);
    setTimeout(() => setAnnounceSent(false), 3000);
  };

  const filteredUsers = useMemo(
      () =>
          users.filter(
              (u) =>
                  u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
                  u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
                  u.role.toLowerCase().includes(userSearch.toLowerCase())
          ),
      [users, userSearch]
  );

  const filteredProjects = useMemo(
      () =>
          projects.filter(
              (p) =>
                  p.title.toLowerCase().includes(projectSearch.toLowerCase()) ||
                  p.skills.some((s) => s.toLowerCase().includes(projectSearch.toLowerCase()))
          ),
      [projects, projectSearch]
  );

  const escrowTotal = contracts.reduce((acc, c) => acc + c.amount, 0);

  if (!user) {
    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <SkillBidLogo size={42} />
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white">SkillBid</h1>
                  <p className="text-xs text-slate-400">Multi-Tab Isolated Workspace</p>
                </div>
              </div>
              <span className="px-2 py-1 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono text-indigo-300">
              TAB: {TAB_ID.slice(-5)}
            </span>
            </div>

            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-950 border border-slate-800 rounded-lg mb-5">
              <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setAuthError("");
                    setAuthSuccess("");
                  }}
                  className={`py-1.5 rounded-md text-xs font-medium transition ${
                      authMode === "login"
                          ? "bg-indigo-600 text-white"
                          : "text-slate-400 hover:text-slate-200"
                  }`}
              >
                Sign In
              </button>
              <button
                  type="button"
                  onClick={() => {
                    setAuthMode("register");
                    setAuthError("");
                    setAuthSuccess("");
                  }}
                  className={`py-1.5 rounded-md text-xs font-medium transition ${
                      authMode === "register"
                          ? "bg-indigo-600 text-white"
                          : "text-slate-400 hover:text-slate-200"
                  }`}
              >
                Create New Account
              </button>
            </div>

            {authError && (
                <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                  {authError}
                </div>
            )}
            {authSuccess && (
                <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
                  {authSuccess}
                </div>
            )}

            <form onSubmit={authMode === "login" ? handleLogin : handleRegister} className="space-y-4">
              {authMode === "register" && (
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Full Name</label>
                    <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Jatin Kumar"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500 text-sm"
                    />
                  </div>
              )}

              <div>
                <label className="block text-xs text-slate-400 mb-1">Email Address</label>
                <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ram@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Password</label>
                <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500 text-sm"
                />
              </div>

              {authMode === "register" && (
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Account Role</label>
                    <select
                        value={regRole}
                        onChange={(e) => setRegRole(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-indigo-500 text-sm"
                    >
                      <option value="ROLE_FREELANCER">Freelancer</option>
                      <option value="ROLE_CLIENT">Client</option>
                    </select>
                  </div>
              )}

              <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition"
              >
                {loading
                    ? authMode === "login"
                        ? "Signing in..."
                        : "Creating account..."
                    : authMode === "login"
                        ? "Sign In (Backend)"
                        : "Create Account (Backend)"}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-800">
              <p className="text-xs text-slate-400 mb-3 text-center">
                1-Click Demo Login (Demo Data Only — Isolated per tab)
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                    onClick={() => quickDemoLogin("ADMIN")}
                    className="py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 text-xs font-medium transition"
                >
                  Admin
                </button>
                <button
                    onClick={() => quickDemoLogin("CLIENT")}
                    className="py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/20 text-xs font-medium transition"
                >
                  Client
                </button>
                <button
                    onClick={() => quickDemoLogin("FREELANCER")}
                    className="py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20 text-xs font-medium transition"
                >
                  Freelancer
                </button>
              </div>
            </div>
          </div>
        </div>
    );
  }

  const navItems =
      user.role === "ADMIN"
          ? [
            { id: "overview", label: "Overview" },
            { id: "users", label: "Users Management" },
            { id: "projects", label: "All Projects" },
            { id: "contracts", label: "Contracts & Escrow" },
            { id: "announcements", label: "Announcements" },
          ]
          : user.role === "CLIENT"
              ? [
                { id: "overview", label: "Overview" },
                { id: "projects", label: "My Projects" },
                { id: "proposals", label: "Proposals" },
                { id: "contracts", label: "Contracts & Escrow" },
                { id: "chat", label: "Messages" },
                { id: "profile", label: "Profile" },
              ]
              : [
                { id: "overview", label: "Overview" },
                { id: "projects", label: "Browse Projects" },
                { id: "proposals", label: "My Proposals" },
                { id: "contracts", label: "Active Contracts" },
                { id: "chat", label: "Messages" },
                { id: "profile", label: "Profile" },
              ];

  const roleBadgeColor =
      user.role === "ADMIN"
          ? "text-amber-400"
          : user.role === "CLIENT"
              ? "text-cyan-400"
              : "text-emerald-400";

  return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex">
        <aside className="w-64 h-screen sticky top-0 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
          <div className="p-5 flex items-center gap-3 border-b border-slate-800">
            <SkillBidLogo size={34} />
            <div className="min-w-0">
              <h2 className="font-bold text-white leading-tight truncate">SkillBid</h2>
              <span className={`text-[11px] uppercase tracking-wider font-semibold ${roleBadgeColor}`}>
              {user.role}
            </span>
            </div>
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
                <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                        activeTab === item.id
                            ? "bg-indigo-600/20 text-indigo-300 border border-indigo-500/30"
                            : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                    }`}
                >
                  {item.label}
                </button>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-800 bg-slate-900/90 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400 truncate max-w-[130px]">{user.email}</span>
              <span className="font-mono text-indigo-300 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
              {TAB_ID.slice(-5)}
            </span>
            </div>
            <button
                onClick={openNewIsolatedTab}
                className="w-full py-1.5 rounded-lg bg-indigo-600/15 hover:bg-indigo-600/25 text-indigo-300 text-xs font-medium transition border border-indigo-500/30"
            >
              + Open New Role Tab
            </button>
            <button
                onClick={handleLogout}
                className="w-full py-2 rounded-lg bg-slate-800 hover:bg-rose-500/20 hover:text-rose-300 text-slate-200 text-xs font-medium transition border border-slate-700"
            >
              Sign Out (This Tab)
            </button>
          </div>
        </aside>

        <main className="flex-1 flex flex-col min-w-0">
          <header className="h-16 px-6 border-b border-slate-800 bg-slate-900/60 backdrop-blur sticky top-0 z-30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h1 className="text-lg font-semibold text-white capitalize">{activeTab}</h1>
              {demoMode ? (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-amber-500/15 text-amber-300 border border-amber-500/30">
                Demo Mode
              </span>
              ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                Live Backend
              </span>
              )}
            </div>
            <div className="flex items-center gap-3 relative">
            <span className="hidden sm:inline text-xs text-slate-400">
              Signed in as <strong className="text-slate-200">{user.name}</strong>
            </span>
              <button
                  onClick={() => setShowNotif(!showNotif)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 hover:bg-slate-700 transition"
              >
                Notifications ({notifications.length})
              </button>
              {showNotif && (
                  <div className="absolute right-0 top-11 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-3 z-50 space-y-2 max-h-80 overflow-y-auto">
                    <div className="text-xs font-semibold text-white pb-1 border-b border-slate-800">Recent Alerts</div>
                    {notifications.map((n, i) => (
                        <div key={i} className="text-xs text-slate-300 p-2 rounded-lg bg-slate-950 border border-slate-800">
                          {n}
                        </div>
                    ))}
                  </div>
              )}
            </div>
          </header>

          <div className="p-6 flex-1 space-y-6">
            {activeTab === "overview" && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                      <p className="text-xs text-slate-400">Total Users</p>
                      <p className="text-2xl font-bold text-white mt-1">{users.length}</p>
                      <p className="text-[11px] text-emerald-400 mt-1">
                        {users.filter((u) => isUserActive(u.status)).length} active accounts
                      </p>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                      <p className="text-xs text-slate-400">Projects</p>
                      <p className="text-2xl font-bold text-indigo-400 mt-1">{projects.length}</p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        {projects.filter((p) => p.status === "OPEN").length} open for bidding
                      </p>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                      <p className="text-xs text-slate-400">Active Contracts</p>
                      <p className="text-2xl font-bold text-emerald-400 mt-1">{contracts.length}</p>
                      <p className="text-[11px] text-cyan-400 mt-1">
                        {contracts.filter((c) => c.escrowStatus === "HELD").length} escrow held
                      </p>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                      <p className="text-xs text-slate-400">Escrow Volume</p>
                      <p className="text-2xl font-bold text-amber-400 mt-1">₹{escrowTotal.toLocaleString("en-IN")}</p>
                      <p className="text-[11px] text-slate-400 mt-1">{proposals.length} pending/recent bids</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                    <div className="xl:col-span-2 space-y-6">
                      {user.role === "ADMIN" && (
                          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                            <div className="flex items-center justify-between mb-4">
                              <h3 className="font-semibold text-white">Recent Platform Users</h3>
                              <button onClick={() => setActiveTab("users")} className="text-xs text-indigo-400 hover:text-indigo-300">
                                View All →
                              </button>
                            </div>
                            <div className="overflow-x-auto">
                              <table className="w-full text-sm text-left">
                                <thead className="text-slate-400 text-xs uppercase border-b border-slate-800">
                                <tr>
                                  <th className="py-2 pr-3">Name</th>
                                  <th className="py-2 pr-3">Role</th>
                                  <th className="py-2 pr-3">Status</th>
                                  <th className="py-2 text-right">Action</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800/80">
                                {users.slice(0, 4).map((u) => (
                                    <tr key={u.id}>
                                      <td className="py-2.5 pr-3">
                                        <div className="text-white font-medium">{u.name}</div>
                                        <div className="text-xs text-slate-500">{u.email}</div>
                                      </td>
                                      <td className="py-2.5 pr-3 text-indigo-300 text-xs font-medium">{u.role}</td>
                                      <td className="py-2.5 pr-3">
                                  <span
                                      className={`px-2 py-0.5 rounded-full text-[11px] ${
                                          isUserActive(u.status)
                                              ? "bg-emerald-500/15 text-emerald-300"
                                              : "bg-rose-500/15 text-rose-300"
                                      }`}
                                  >
                                    {isUserActive(u.status) ? "ACTIVE" : u.status}
                                  </span>
                                      </td>
                                      <td className="py-2.5 text-right">
                                        <button
                                            onClick={() => toggleUserStatus(u.id)}
                                            className={`text-xs px-2.5 py-1 rounded text-white ${
                                                isUserActive(u.status)
                                                    ? "bg-rose-600/80 hover:bg-rose-500"
                                                    : "bg-emerald-600 hover:bg-emerald-500"
                                            }`}
                                        >
                                          {isUserActive(u.status) ? "Suspend" : "Activate"}
                                        </button>
                                      </td>
                                    </tr>
                                ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                      )}

                      {user.role === "CLIENT" && (
                          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                            <div className="flex items-center justify-between mb-4">
                              <h3 className="font-semibold text-white">Proposals Requiring Action</h3>
                              <button
                                  onClick={() => setNewProjectModal(true)}
                                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
                              >
                                + Post Project
                              </button>
                            </div>
                            <div className="space-y-3">
                              {proposals.map((prop) => (
                                  <div
                                      key={prop.id}
                                      className="p-4 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap justify-between items-center gap-3"
                                  >
                                    <div>
                                      <h4 className="text-sm font-medium text-white">{prop.projectTitle}</h4>
                                      <p className="text-xs text-slate-400">
                                        {prop.freelancer} • Bid: ₹{prop.bidAmount.toLocaleString("en-IN")}
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      {prop.status === "PENDING" ? (
                                          <>
                                            <button
                                                onClick={() => handleProposalAction(prop.id, "ACCEPTED")}
                                                className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs"
                                            >
                                              Accept
                                            </button>
                                            <button
                                                onClick={() => handleProposalAction(prop.id, "REJECTED")}
                                                className="px-3 py-1 rounded bg-rose-600/80 hover:bg-rose-500 text-white text-xs"
                                            >
                                              Reject
                                            </button>
                                          </>
                                      ) : (
                                          <span className="px-2.5 py-1 rounded-full text-xs bg-slate-800 text-slate-300">
                                  {prop.status}
                                </span>
                                      )}
                                    </div>
                                  </div>
                              ))}
                            </div>
                          </div>
                      )}

                      {user.role === "FREELANCER" && (
                          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                            <div className="flex items-center justify-between mb-4">
                              <h3 className="font-semibold text-white">Active Contracts</h3>
                              <button onClick={() => setActiveTab("contracts")} className="text-xs text-indigo-400 hover:text-indigo-300">
                                View All →
                              </button>
                            </div>
                            <div className="space-y-3">
                              {contracts.map((c) => (
                                  <div
                                      key={c.id}
                                      className="p-4 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap justify-between items-center gap-3"
                                  >
                                    <div>
                                      <h4 className="text-sm font-medium text-white">{c.projectTitle}</h4>
                                      <p className="text-xs text-slate-400">
                                        Client: {c.client} • ₹{c.amount.toLocaleString("en-IN")} • {c.contractStatus}
                                      </p>
                                    </div>
                                    {c.contractStatus === "ACTIVE" && (
                                        <button
                                            onClick={() => setSubmitWorkModal(c)}
                                            className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
                                        >
                                          Submit Work
                                        </button>
                                    )}
                                  </div>
                              ))}
                            </div>
                          </div>
                      )}

                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-white">Recent Marketplace Projects</h3>
                          <button onClick={() => setActiveTab("projects")} className="text-xs text-indigo-400 hover:text-indigo-300">
                            Explore All →
                          </button>
                        </div>
                        <div className="space-y-3">
                          {projects.slice(0, 3).map((p) => (
                              <div
                                  key={p.id}
                                  className="p-4 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap justify-between items-center gap-3"
                              >
                                <div>
                                  <h4 className="text-sm font-medium text-white">{p.title}</h4>
                                  <p className="text-xs text-slate-400 mt-0.5">
                                    ₹{p.budget.toLocaleString("en-IN")} • Due {p.deadline} • {p.proposals} bids
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 text-[11px] rounded-full bg-indigo-500/15 text-indigo-300">
                              {p.status}
                            </span>
                                  {user.role === "FREELANCER" && p.status === "OPEN" && (
                                      <button
                                          onClick={() => setProposalModal(p)}
                                          className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs"
                                      >
                                        Bid
                                      </button>
                                  )}
                                </div>
                              </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                        <h3 className="font-semibold text-white">Quick Actions</h3>
                        {user.role === "ADMIN" && (
                            <>
                              <button
                                  onClick={() => setActiveTab("announcements")}
                                  className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition"
                              >
                                Broadcast Announcement
                              </button>
                              <button
                                  onClick={() => setActiveTab("users")}
                                  className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
                              >
                                Manage Accounts
                              </button>
                            </>
                        )}
                        {user.role === "CLIENT" && (
                            <>
                              <button
                                  onClick={() => setNewProjectModal(true)}
                                  className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition"
                              >
                                + Post New Project
                              </button>
                              <button
                                  onClick={() => setActiveTab("contracts")}
                                  className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
                              >
                                Review Escrow Contracts
                              </button>
                            </>
                        )}
                        {user.role === "FREELANCER" && (
                            <>
                              <button
                                  onClick={() => setActiveTab("projects")}
                                  className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition"
                              >
                                Browse Open Projects
                              </button>
                              <button
                                  onClick={() => setActiveTab("profile")}
                                  className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
                              >
                                Update Profile & Skills
                              </button>
                            </>
                        )}
                      </div>

                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                        <h3 className="font-semibold text-white">Live Notifications</h3>
                        <div className="space-y-2">
                          {notifications.slice(0, 5).map((n, i) => (
                              <div key={i} className="text-xs text-slate-300 p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                                {n}
                              </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
            )}

            {activeTab === "users" && user.role === "ADMIN" && (
                <div className="space-y-4">
                  <input
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search users by name, email, or role..."
                      className="w-full max-w-md px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                  />
                  <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-950 text-slate-400 text-xs uppercase">
                      <tr>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3">Role</th>
                        <th className="px-4 py-3">Joined</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                      {filteredUsers.map((u) => (
                          <tr key={u.id}>
                            <td className="px-4 py-3 text-white font-medium">{u.name}</td>
                            <td className="px-4 py-3 text-slate-400">{u.email}</td>
                            <td className="px-4 py-3 text-indigo-300 text-xs font-medium">{u.role}</td>
                            <td className="px-4 py-3 text-slate-400 text-xs">{u.joined}</td>
                            <td className="px-4 py-3">
                          <span
                              className={`px-2 py-0.5 rounded-full text-xs ${
                                  isUserActive(u.status)
                                      ? "bg-emerald-500/15 text-emerald-300"
                                      : "bg-rose-500/15 text-rose-300"
                              }`}
                          >
                            {isUserActive(u.status) ? "ACTIVE" : u.status}
                          </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <button
                                  onClick={() => toggleUserStatus(u.id)}
                                  className={`text-xs px-3 py-1 rounded text-white ${
                                      isUserActive(u.status)
                                          ? "bg-rose-600/80 hover:bg-rose-500"
                                          : "bg-emerald-600 hover:bg-emerald-500"
                                  }`}
                              >
                                {isUserActive(u.status) ? "Suspend" : "Activate"}
                              </button>
                            </td>
                          </tr>
                      ))}
                      </tbody>
                    </table>
                  </div>
                </div>
            )}

            {activeTab === "projects" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <input
                        value={projectSearch}
                        onChange={(e) => setProjectSearch(e.target.value)}
                        placeholder="Search projects or skills..."
                        className="w-full max-w-md px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                    {user.role === "CLIENT" && (
                        <button
                            onClick={() => setNewProjectModal(true)}
                            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium"
                        >
                          + Post New Project
                        </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredProjects.map((p) => (
                        <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                          <div className="flex justify-between items-start gap-2">
                            <h3 className="font-semibold text-white">{p.title}</h3>
                            <span className="px-2 py-0.5 text-[11px] rounded-full bg-indigo-500/15 text-indigo-300 shrink-0">
                        {p.status}
                      </span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed">{p.description}</p>
                          <p className="text-xs text-slate-400">
                            Budget: <strong className="text-slate-200">₹{p.budget.toLocaleString("en-IN")}</strong> • Deadline: {p.deadline} • Proposals: {p.proposals}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {p.skills.map((s, idx) => (
                                <span key={idx} className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-xs">
                          {s}
                        </span>
                            ))}
                          </div>
                          {user.role === "FREELANCER" && p.status === "OPEN" && (
                              <button
                                  onClick={() => setProposalModal(p)}
                                  className="mt-2 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium"
                              >
                                Submit Proposal
                              </button>
                          )}
                        </div>
                    ))}
                  </div>
                </div>
            )}

            {activeTab === "proposals" && (
                <div className="space-y-3">
                  {proposals.map((prop) => (
                      <div
                          key={prop.id}
                          className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-wrap justify-between items-center gap-4"
                      >
                        <div>
                          <h4 className="font-medium text-white">{prop.projectTitle}</h4>
                          <p className="text-xs text-slate-400 mt-1">
                            {prop.freelancer} • Bid: ₹{prop.bidAmount.toLocaleString("en-IN")} • {prop.date}
                          </p>
                          <p className="text-xs text-slate-300 mt-1.5">{prop.coverNote}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-full text-xs bg-slate-800 text-slate-200">{prop.status}</span>
                          {user.role === "CLIENT" && prop.status === "PENDING" && (
                              <>
                                <button
                                    onClick={() => handleProposalAction(prop.id, "ACCEPTED")}
                                    className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs"
                                >
                                  Accept
                                </button>
                                <button
                                    onClick={() => handleProposalAction(prop.id, "REJECTED")}
                                    className="px-3 py-1 rounded bg-rose-600/80 hover:bg-rose-500 text-white text-xs"
                                >
                                  Reject
                                </button>
                              </>
                          )}
                        </div>
                      </div>
                  ))}
                </div>
            )}

            {activeTab === "contracts" && (
                <div className="space-y-3">
                  {contracts.map((c) => (
                      <div key={c.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
                        <div className="flex flex-wrap justify-between items-center gap-2">
                          <h4 className="font-semibold text-white">{c.projectTitle}</h4>
                          <div className="flex gap-2">
                      <span className="px-2 py-0.5 rounded-full text-xs bg-cyan-500/15 text-cyan-300">
                        Escrow: {c.escrowStatus}
                      </span>
                            <span className="px-2 py-0.5 rounded-full text-xs bg-indigo-500/15 text-indigo-300">
                        {c.contractStatus}
                      </span>
                          </div>
                        </div>
                        <p className="text-xs text-slate-400">
                          Amount: ₹{c.amount.toLocaleString("en-IN")} • Client: {c.client} • Freelancer: {c.freelancer}
                        </p>
                        {c.submissionNote && (
                            <p className="text-xs text-emerald-300 bg-emerald-500/10 p-2 rounded">
                              Submitted Work: {c.submissionNote}
                            </p>
                        )}
                        <div className="pt-2 flex gap-2">
                          {user.role === "FREELANCER" && c.contractStatus === "ACTIVE" && (
                              <button
                                  onClick={() => setSubmitWorkModal(c)}
                                  className="px-3 py-1.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-xs"
                              >
                                Submit Work
                              </button>
                          )}
                          {user.role === "CLIENT" && c.escrowStatus === "HELD" && (
                              <button
                                  onClick={() => releaseEscrow(c.id)}
                                  className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs"
                              >
                                Release Escrow Payment
                              </button>
                          )}
                        </div>
                      </div>
                  ))}
                </div>
            )}

            {activeTab === "chat" && (
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col h-[500px]">
                  <div className="flex-1 overflow-y-auto space-y-3 mb-4">
                    {messages.map((m) => (
                        <div key={m.id} className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                          <div className="flex justify-between text-xs text-slate-400 mb-1">
                            <span className="text-indigo-300 font-medium">{m.sender}</span>
                            <span>{m.time}</span>
                          </div>
                          <p className="text-sm text-slate-200">{m.text}</p>
                        </div>
                    ))}
                  </div>
                  <form onSubmit={sendMessage} className="flex gap-2">
                    <input
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                    <button className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm">
                      Send
                    </button>
                  </form>
                </div>
            )}

            {activeTab === "profile" && (
                <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setProfileSaved(true);
                      setTimeout(() => setProfileSaved(false), 2500);
                    }}
                    className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-2xl space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-white">Profile Settings</h3>
                    {profileSaved && <span className="text-xs text-emerald-400">Saved!</span>}
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Headline</label>
                    <input
                        value={profile.title}
                        onChange={(e) => setProfile({ ...profile, title: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Hourly Rate (₹ / hr)</label>
                    <input
                        type="number"
                        value={profile.hourlyRate}
                        onChange={(e) => setProfile({ ...profile, hourlyRate: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Skills</label>
                    <input
                        value={profile.skills}
                        onChange={(e) => setProfile({ ...profile, skills: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Bio</label>
                    <textarea
                        rows={3}
                        value={profile.bio}
                        onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                    />
                  </div>
                  <button className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium">
                    Save Profile
                  </button>
                </form>
            )}

            {activeTab === "announcements" && user.role === "ADMIN" && (
                <div className="space-y-6 max-w-2xl">
                  <form onSubmit={sendAnnouncement} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-white">Broadcast Notification</h3>
                      {announceSent && (
                          <span className="text-xs text-emerald-400 font-medium">Announcement sent to all tabs!</span>
                      )}
                    </div>
                    <textarea
                        value={announcement}
                        onChange={(e) => setAnnouncement(e.target.value)}
                        rows={3}
                        placeholder="Write a platform-wide announcement..."
                        className="w-full p-3 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                    <button className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm">
                      Send Announcement
                    </button>
                  </form>

                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                    <h3 className="font-semibold text-white">Recent Announcements & Alerts</h3>
                    <div className="space-y-2">
                      {notifications.map((n, i) => (
                          <div key={i} className="text-xs text-slate-300 p-3 rounded-lg bg-slate-950 border border-slate-800">
                            {n}
                          </div>
                      ))}
                    </div>
                  </div>
                </div>
            )}
          </div>
        </main>

        {newProjectModal && (
            <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
              <form onSubmit={handleCreateProject} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
                <h3 className="text-lg font-semibold text-white">Post New Project</h3>
                <input
                    required
                    placeholder="Project Title"
                    value={projectForm.title}
                    onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                />
                <textarea
                    rows={2}
                    placeholder="Short Description"
                    value={projectForm.description}
                    onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                />
                <input
                    required
                    type="number"
                    placeholder="Budget (INR)"
                    value={projectForm.budget}
                    onChange={(e) => setProjectForm({ ...projectForm, budget: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                />
                <input
                    type="date"
                    value={projectForm.deadline}
                    onChange={(e) => setProjectForm({ ...projectForm, deadline: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                />
                <input
                    placeholder="Skills (comma separated)"
                    value={projectForm.skills}
                    onChange={(e) => setProjectForm({ ...projectForm, skills: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setNewProjectModal(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm">
                    Post Project
                  </button>
                </div>
              </form>
            </div>
        )}

        {proposalModal && (
            <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
              <form onSubmit={handleSubmitProposal} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
                <h3 className="text-lg font-semibold text-white">Bid on {proposalModal.title}</h3>
                <input
                    required
                    type="number"
                    placeholder="Bid Amount (INR)"
                    value={proposalForm.bidAmount}
                    onChange={(e) => setProposalForm({ ...proposalForm, bidAmount: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                />
                <textarea
                    required
                    rows={3}
                    placeholder="Cover Note"
                    value={proposalForm.coverNote}
                    onChange={(e) => setProposalForm({ ...proposalForm, coverNote: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setProposalModal(null)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm">
                    Submit Bid
                  </button>
                </div>
              </form>
            </div>
        )}

        {submitWorkModal && (
            <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
              <form onSubmit={handleWorkSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md space-y-4">
                <h3 className="text-lg font-semibold text-white">Submit Work</h3>
                <textarea
                    required
                    rows={3}
                    placeholder="GitHub link or delivery summary..."
                    value={workNote}
                    onChange={(e) => setWorkNote(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-white"
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setSubmitWorkModal(null)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-sm">
                    Cancel
                  </button>
                  <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm">
                    Submit
                  </button>
                </div>
              </form>
            </div>
        )}
      </div>
  );
}