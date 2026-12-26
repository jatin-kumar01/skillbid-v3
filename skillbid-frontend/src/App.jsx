import React, { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "http://localhost:8080";

const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("skillbid_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Custom geometric prism/bidding-diamond SVG logo (replacing the letter 'S')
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
  { id: 1, name: "Jatin Admin", email: "admin@skillbid.com", role: "ADMIN", status: "ACTIVE" },
  { id: 2, name: "Aarav Tech Client", email: "client@skillbid.com", role: "CLIENT", status: "ACTIVE" },
  { id: 3, name: "Priya Dev Freelancer", email: "freelancer@skillbid.com", role: "FREELANCER", status: "ACTIVE" },
  { id: 4, name: "Rohan Verma", email: "rohan@skillbid.com", role: "CLIENT", status: "ACTIVE" },
  { id: 5, name: "Sneha Kapoor", email: "sneha@skillbid.com", role: "FREELANCER", status: "SUSPENDED" },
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
  },
];

const INITIAL_PROPOSALS = [
  {
    id: 201,
    projectId: 101,
    projectTitle: "Spring Boot Microservices API Gateway",
    freelancer: "Priya Dev Freelancer",
    bidAmount: 42000,
    coverNote: "Experienced with Spring Cloud Gateway, Eureka, and JWT.",
    status: "PENDING",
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

export default function App() {
  const [user, setUser] = useState(null);
  const [demoMode, setDemoMode] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // Login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [loading, setLoading] = useState(false);

  // App data state
  const [users, setUsers] = useState(DEMO_USERS);
  const [projects, setProjects] = useState(INITIAL_PROJECTS);
  const [proposals, setProposals] = useState(INITIAL_PROPOSALS);
  const [contracts, setContracts] = useState(INITIAL_CONTRACTS);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [chatInput, setChatInput] = useState("");
  const [notifications, setNotifications] = useState([
    "Welcome to SkillBid — multi-tab session isolation is active.",
    "Tip: Open a new browser tab to log in as another role simultaneously.",
  ]);
  const [showNotif, setShowNotif] = useState(false);

  // Modals
  const [newProjectModal, setNewProjectModal] = useState(false);
  const [projectForm, setProjectForm] = useState({ title: "", budget: "", deadline: "", skills: "" });
  const [proposalModal, setProposalModal] = useState(null);
  const [proposalForm, setProposalForm] = useState({ bidAmount: "", coverNote: "" });
  const [submitWorkModal, setSubmitWorkModal] = useState(null);
  const [workNote, setWorkNote] = useState("");
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    const savedUser = sessionStorage.getItem("skillbid_user");
    const savedDemo = sessionStorage.getItem("skillbid_demo") === "true";
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setDemoMode(savedDemo);
    }
  }, []);

  const persistSession = (userObj, token, isDemo) => {
    sessionStorage.setItem("skillbid_token", token);
    sessionStorage.setItem("skillbid_user", JSON.stringify(userObj));
    sessionStorage.setItem("skillbid_demo", String(isDemo));
    setUser(userObj);
    setDemoMode(isDemo);
    setActiveTab("overview");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    setLoading(true);
    try {
      const res = await api.post("/api/auth/login", { email, password });
      const data = res.data;
      const userObj = {
        id: data.id || data.userId || 99,
        email: data.email || email,
        role: (data.role || "FREELANCER").toUpperCase(),
        name: data.fullName || data.name || email.split("@")[0],
      };
      persistSession(userObj, data.token || "live-jwt-token", false);
    } catch {
      const matched = DEMO_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (matched) {
        persistSession(matched, `demo-jwt-${matched.role}`, true);
      } else {
        setAuthError("Backend offline (localhost:8080). Neeche diye gaye 1-Click Demo Login buttons use karein.");
      }
    } finally {
      setLoading(false);
    }
  };

  const quickDemoLogin = (role) => {
    const found = DEMO_USERS.find((u) => u.role === role);
    if (found) persistSession(found, `demo-jwt-${role}`, true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("skillbid_token");
    sessionStorage.removeItem("skillbid_user");
    sessionStorage.removeItem("skillbid_demo");
    setUser(null);
    setDemoMode(false);
  };

  const toggleUserStatus = (id) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" } : u))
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
    };
    setProjects([newProj, ...projects]);
    setNotifications([`New project posted: ${newProj.title}`, ...notifications]);
    setProjectForm({ title: "", budget: "", deadline: "", skills: "" });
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
    };
    setProposals([newProp, ...proposals]);
    setProjects((prev) => prev.map((p) => (p.id === proposalModal.id ? { ...p, proposals: p.proposals + 1 } : p)));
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
    setMessages([...messages, { id: Date.now(), sender: user.name, text: chatInput, time: "Just now" }]);
    setChatInput("");
  };

  const sendAnnouncement = (e) => {
    e.preventDefault();
    if (!announcement.trim()) return;
    setNotifications([`Admin Broadcast: ${announcement}`, ...notifications]);
    setAnnouncement("");
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <SkillBidLogo size={42} />
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">SkillBid</h1>
              <p className="text-xs text-slate-400">Multi-tab isolated workspace (sessionStorage)</p>
            </div>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@skillbid.com"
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
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-800">
            <p className="text-xs text-slate-400 mb-3 text-center">1-Click Demo Login (Per Tab)</p>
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
          { id: "users", label: "Users" },
          { id: "projects", label: "All Projects" },
          { id: "announcements", label: "Announcements" },
        ]
      : user.role === "CLIENT"
      ? [
          { id: "overview", label: "Overview" },
          { id: "projects", label: "My Projects" },
          { id: "proposals", label: "Proposals" },
          { id: "contracts", label: "Contracts & Escrow" },
          { id: "chat", label: "Messages" },
        ]
      : [
          { id: "overview", label: "Overview" },
          { id: "projects", label: "Browse Projects" },
          { id: "proposals", label: "My Proposals" },
          { id: "contracts", label: "Active Contracts" },
          { id: "chat", label: "Messages" },
        ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-5 flex items-center gap-3 border-b border-slate-800">
          <SkillBidLogo size={34} />
          <div>
            <h2 className="font-bold text-white leading-tight">SkillBid</h2>
            <span className="text-[11px] uppercase tracking-wider text-indigo-400 font-semibold">{user.role}</span>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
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
        <div className="p-4 border-t border-slate-800">
          <div className="text-xs text-slate-400 truncate mb-2">{user.email}</div>
          <button
            onClick={handleLogout}
            className="w-full py-2 rounded-lg bg-slate-800 hover:bg-rose-500/20 hover:text-rose-300 text-slate-300 text-xs font-medium transition"
          >
            Sign Out (This Tab)
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-6 border-b border-slate-800 bg-slate-900/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-white capitalize">{activeTab}</h1>
            {demoMode && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-amber-500/15 text-amber-300 border border-amber-500/30">
                Demo Mode / API Offline
              </span>
            )}
          </div>
          <div className="flex items-center gap-4 relative">
            <button
              onClick={() => setShowNotif(!showNotif)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 hover:bg-slate-700"
            >
              Notifications ({notifications.length})
            </button>
            {showNotif && (
              <div className="absolute right-0 top-11 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-xl p-3 z-50 space-y-2">
                {notifications.map((n, i) => (
                  <div key={i} className="text-xs text-slate-300 p-2 rounded-lg bg-slate-950 border border-slate-800">
                    {n}
                  </div>
                ))}
              </div>
            )}
          </div>
        </header>

        <div className="p-6 flex-1 overflow-y-auto space-y-6">
          {/* Overview */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <p className="text-xs text-slate-400">Total Users</p>
                <p className="text-2xl font-bold text-white mt-1">{users.length}</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <p className="text-xs text-slate-400">Projects</p>
                <p className="text-2xl font-bold text-indigo-400 mt-1">{projects.length}</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <p className="text-xs text-slate-400">Active Contracts</p>
                <p className="text-2xl font-bold text-emerald-400 mt-1">{contracts.length}</p>
              </div>
            </div>
          )}

          {/* Admin Users */}
          {activeTab === "users" && user.role === "ADMIN" && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-950 text-slate-400 text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3 text-white">{u.name}</td>
                      <td className="px-4 py-3 text-slate-400">{u.email}</td>
                      <td className="px-4 py-3 text-indigo-300">{u.role}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs ${
                            u.status === "ACTIVE"
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-rose-500/15 text-rose-300"
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggleUserStatus(u.id)}
                          className="text-xs px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                        >
                          {u.status === "ACTIVE" ? "Suspend" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Projects */}
          {activeTab === "projects" && (
            <div className="space-y-4">
              {user.role === "CLIENT" && (
                <button
                  onClick={() => setNewProjectModal(true)}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium"
                >
                  + Post New Project
                </button>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((p) => (
                  <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-semibold text-white">{p.title}</h3>
                      <span className="px-2 py-0.5 text-[11px] rounded-full bg-indigo-500/15 text-indigo-300">
                        {p.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Budget: ₹{p.budget.toLocaleString("en-IN")} • Deadline: {p.deadline} • Proposals: {p.proposals}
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

          {/* Proposals */}
          {activeTab === "proposals" && (
            <div className="space-y-3">
              {proposals.map((prop) => (
                <div
                  key={prop.id}
                  className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex justify-between items-center gap-4"
                >
                  <div>
                    <h4 className="font-medium text-white">{prop.projectTitle}</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      {prop.freelancer} • Bid: ₹{prop.bidAmount.toLocaleString("en-IN")}
                    </p>
                    <p className="text-xs text-slate-300 mt-1">{prop.coverNote}</p>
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

          {/* Contracts */}
          {activeTab === "contracts" && (
            <div className="space-y-3">
              {contracts.map((c) => (
                <div key={c.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-2">
                  <div className="flex justify-between items-center">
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

          {/* Chat */}
          {activeTab === "chat" && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col h-[480px]">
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

          {/* Admin Announcements */}
          {activeTab === "announcements" && user.role === "ADMIN" && (
            <form onSubmit={sendAnnouncement} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 max-w-xl">
              <h3 className="font-semibold text-white">Broadcast Notification</h3>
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
          )}
        </div>
      </main>

      {/* Post Project Modal */}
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

      {/* Submit Proposal Modal */}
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

      {/* Submit Work Modal */}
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
