import { Suspense, lazy, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { apiRequest } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import ErrorBoundary from "../components/ErrorBoundary.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";

const ParticleField = lazy(() => import("../components/three/ParticleField.jsx"));

const demos = [
  { label: "Admin", email: "admin@example.com", password: "Password123", desc: "Full control", color: "#7c5cfc" },
  { label: "Member", email: "member@example.com", password: "Password123", desc: "Task access", color: "#06b6d4" }
];

const reviews = [
  { name: "Sarah Mitchell", role: "PM at Stripe", avatar: "SM", text: "TeamTask transformed our collaboration. Intuitive tracking and incredible insights.", color: "#7c5cfc" },
  { name: "James Rodriguez", role: "Eng Lead at Vercel", avatar: "JR", text: "Best PM tool we've used. Clean UI, fast, and the team loves it.", color: "#06b6d4" },
  { name: "Emily Chen", role: "CTO at Notion", avatar: "EC", text: "Switched from three tools to TeamTask. Handles everything brilliantly.", color: "#f59e0b" },
  { name: "David Park", role: "Design Dir at Figma", avatar: "DP", text: "Remarkable attention to detail. Workflow efficiency up 40% in month one.", color: "#ec4899" }
];

function Stars() {
  return (
    <div className="flex gap-0.5">
      {[0,1,2,3,4].map(i => (
        <svg key={i} className="h-3.5 w-3.5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>
      ))}
    </div>
  );
}

function ReviewCard({ r, i, dk }) {
  const f = [
    { y:[0,-12,0],x:[0,4,0] },
    { y:[0,10,0],x:[0,-6,0] },
    { y:[0,-8,0],x:[0,5,0] },
    { y:[0,14,0],x:[0,-3,0] }
  ];

  return (
    <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.6,delay:0.3+i*0.15}}>
      <motion.div animate={f[i%4]} transition={{duration:4+i*0.5,ease:"easeInOut",repeat:Infinity,repeatType:"loop"}}
        className="rounded-xl border p-4 backdrop-blur-xl"
        style={{background:dk?"rgba(255,255,255,0.06)":"rgba(255,255,255,0.7)"}}>
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full text-white"
            style={{background:r.color}}>
            {r.avatar}
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{r.name}</p>
            <p className="text-xs opacity-60">{r.role}</p>
            <Stars />
            <p className="mt-2 text-xs">{r.text}</p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function LoginPage() {
  const location = useLocation();
  const { token, user, saveSession } = useAuth();
  const { theme } = useTheme();
  const { showToast } = useToast();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [sub, setSub] = useState(false);

  const dk = theme === "dark";

  if (token && user) return <Navigate to={location.state?.from?.pathname || "/dashboard"} replace />;

  async function login(c) {
    setSub(true);
    setError("");

    try {
      const r = await apiRequest("/api/auth/login", {   // ✅ FIXED HERE
        method: "POST",
        body: c
      });

      saveSession(r.token, r.user);
      showToast({
        title: "Logged in",
        description: `Welcome back, ${r.user.name}.`
      });
    } catch (e) {
      setError(e.message);
      showToast({ tone: "error", title: "Login failed", description: e.message });
    } finally {
      setSub(false);
    }
  }

  return (
    <div className="relative flex min-h-screen">
      <div className="fixed right-5 top-5 z-30">
        <ThemeToggle />
      </div>

      <div className="flex flex-1 items-center justify-center">
        <form onSubmit={(e) => { e.preventDefault(); login(form); }} className="space-y-4 w-[320px]">
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />

          <input
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          {error && <p className="text-red-500">{error}</p>}

          <button type="submit" disabled={sub}>
            {sub ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}