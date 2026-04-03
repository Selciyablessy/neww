import React, { useEffect, useState } from "react";
import logo from "../assets/gradlink-light.png";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const FACULTY_STEPS = [
  {
    id: 1, title: "Faculty Registers",
    desc: "Faculty members join GradLink to manage students, workshops and alumni interactions.",
    color: "#1D546D", bg: "#EEF4F7",
    icon: (<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>),
    scene: (
      <motion.div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: "spring" }}
          style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg, #1D546D, #5F9598)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, color: "#fff", fontWeight: 800, boxShadow: "0 8px 24px rgba(29,84,109,0.3)" }}>F</motion.div>
        <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.6 }} style={{ fontSize: 24 }}>→</motion.div>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.9, type: "spring" }}
          style={{ background: "#DCFCE7", border: "2px solid #16A34A", borderRadius: 12, padding: "10px 18px", fontSize: 13, fontWeight: 700, color: "#16A34A" }}>✓ Joined GradLink</motion.div>
      </motion.div>
    )
  },
  {
    id: 2, title: "Creates a Workshop",
    desc: "Faculty create workshops and invite alumni experts to conduct sessions for students.",
    color: "#7C3AED", bg: "#F5F3FF",
    icon: (<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>),
    scene: (
      <motion.div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: "spring" }}
          style={{ width: 48, height: 48, borderRadius: "50%", background: "linear-gradient(135deg, #1D546D, #5F9598)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, color: "#fff", fontWeight: 800 }}>F</motion.div>
        <motion.div initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.6, duration: 0.3 }}
          style={{ width: 2, height: 24, background: "#7C3AED" }} />
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.9 }}
          style={{ background: "linear-gradient(135deg, #7C3AED, #A78BFA)", borderRadius: 12, padding: "10px 20px", color: "#fff", fontWeight: 700, fontSize: 14 }}>📚 Python Workshop Created</motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}
          style={{ fontSize: 12, color: "#7C3AED", fontWeight: 600 }}>Alumni invited to conduct</motion.div>
      </motion.div>
    )
  },
  {
    id: 3, title: "Manages Students",
    desc: "Faculty monitor student progress, assign mentors and track academic performance.",
    color: "#059669", bg: "#ECFDF5",
    icon: (<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>),
    scene: (
      <motion.div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%", maxWidth: 300, margin: "0 auto" }}>
        {["Student A — CGPA 8.5", "Student B — CGPA 7.9", "Student C — CGPA 9.1"].map((s, i) => (
          <motion.div key={s} initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 + i * 0.2, type: "spring" }}
            style={{ background: "#DCFCE7", border: "1px solid #86EFAC", borderRadius: 10, padding: "8px 14px", display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#059669", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#fff", fontWeight: 800 }}>{s[8]}</div>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#166534" }}>{s}</span>
          </motion.div>
        ))}
      </motion.div>
    )
  },
  {
    id: 4, title: "Organises Events",
    desc: "Faculty create and manage college events, keeping students and alumni engaged.",
    color: "#D97706", bg: "#FFFBEB",
    icon: (<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>),
    scene: (
      <motion.div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%", maxWidth: 300, margin: "0 auto" }}>
        {["Tech Fest 2025", "Alumni Meet", "Hackathon"].map((ev, i) => (
          <motion.div key={ev} initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 + i * 0.2, type: "spring" }}
            style={{ background: "#FEF3C7", border: "1px solid #FCD34D", borderRadius: 10, padding: "8px 14px", display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 16 }}>📅</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#92400E" }}>{ev}</span>
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.8 + i * 0.2, type: "spring" }}
              style={{ marginLeft: "auto", fontSize: 10, background: "#D97706", color: "#fff", borderRadius: 20, padding: "2px 8px", fontWeight: 700 }}>Live</motion.span>
          </motion.div>
        ))}
      </motion.div>
    )
  },
  {
    id: 5, title: "Approves Alumni Interaction",
    desc: "Faculty review and approve alumni proposals and workshop requests for students.",
    color: "#1D546D", bg: "#EEF4F7",
    icon: (<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>),
    scene: (
      <motion.div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}
          style={{ background: "#EEF4F7", border: "1px solid #C7DDE6", borderRadius: 12, padding: "12px 16px", textAlign: "center" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#1D546D", marginBottom: 4 }}>Workshop Proposal</div>
          <div style={{ fontSize: 11, color: "#64748B" }}>by Alumni Expert</div>
        </motion.div>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.8, type: "spring" }} style={{ fontSize: 24 }}>→</motion.div>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.1, type: "spring" }}
          style={{ width: 52, height: 52, borderRadius: "50%", background: "linear-gradient(135deg, #1D546D, #5F9598)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, color: "#fff", fontWeight: 800 }}>F</motion.div>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.4, type: "spring" }} style={{ fontSize: 24 }}>→</motion.div>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.7, type: "spring" }}
          style={{ background: "#DCFCE7", border: "2px solid #16A34A", borderRadius: 12, padding: "10px 14px", fontSize: 13, fontWeight: 700, color: "#16A34A" }}>✓ Approved</motion.div>
      </motion.div>
    )
  },
];

const FacultyFlowAnimation = ({ onClose, navigate }) => {
  const [step, setStep] = useState(0);
  const current = FACULTY_STEPS[step];

  useEffect(() => {
    const timer = setInterval(() => setStep(s => (s + 1) % FACULTY_STEPS.length), 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif" }}>
      <div style={{ background: "linear-gradient(135deg, #041822, #1D546D)", padding: "22px 28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#fff" }}>Faculty Role on GradLink</h2>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "rgba(255,255,255,0.6)" }}>See what faculty can do on GradLink</p>
        </div>
        <button onClick={onClose} style={{ background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "50%", width: 34, height: 34, cursor: "pointer", color: "#fff", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
      </div>
      <div style={{ display: "flex", gap: 6, padding: "14px 28px", background: "#F8FAFC", borderBottom: "1px solid #E5E7EB" }}>
        {FACULTY_STEPS.map((s, i) => (
          <button key={s.id} onClick={() => setStep(i)}
            style={{ flex: 1, height: 4, borderRadius: 4, border: "none", cursor: "pointer", background: i === step ? current.color : "#E2E8F0", transition: "background 0.3s" }} />
        ))}
      </div>
      <div style={{ padding: "28px", minHeight: 260, display: "flex", flexDirection: "column" }}>
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.35 }} style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 20 }}>
              <div style={{ width: 60, height: 60, borderRadius: 16, background: current.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{current.icon}</div>
              <div>
                <span style={{ fontSize: 11, fontWeight: 700, color: current.color, background: current.bg, padding: "2px 10px", borderRadius: 20 }}>Step {current.id} of {FACULTY_STEPS.length}</span>
                <h3 style={{ margin: "6px 0 4px", fontSize: 18, fontWeight: 800, color: "#041822" }}>{current.title}</h3>
                <p style={{ margin: 0, fontSize: 13, color: "#64748B", lineHeight: 1.6 }}>{current.desc}</p>
              </div>
            </div>
            <div style={{ background: current.bg, borderRadius: 16, padding: "24px", border: `1px solid ${current.color}20`, minHeight: 110, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {current.scene}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div style={{ padding: "0 28px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}
          style={{ padding: "8px 18px", borderRadius: 10, border: "1px solid #E2E8F0", background: "#fff", color: step === 0 ? "#CBD5E1" : "#64748B", fontWeight: 600, fontSize: 13, cursor: step === 0 ? "default" : "pointer" }}>← Prev</button>
        <button onClick={() => navigate("/register")}
          style={{ padding: "8px 22px", borderRadius: 10, border: "none", background: "#1D546D", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Join as Faculty</button>
        <button onClick={() => setStep(s => Math.min(FACULTY_STEPS.length - 1, s + 1))} disabled={step === FACULTY_STEPS.length - 1}
          style={{ padding: "8px 18px", borderRadius: 10, border: "1px solid #E2E8F0", background: "#fff", color: step === FACULTY_STEPS.length - 1 ? "#CBD5E1" : "#64748B", fontWeight: 600, fontSize: 13, cursor: step === FACULTY_STEPS.length - 1 ? "default" : "pointer" }}>Next →</button>
      </div>
    </div>
  );
};

const STUDENT_STEPS = [
  {
    id: 1,
    title: "Student Registers",
    desc: "A student signs up and joins the GradLink portal to access all features.",
    color: "#1D546D",
    bg: "#EEF4F7",
    icon: (<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>),
    scene: (
      <motion.div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: "spring" }}
          style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg, #1D546D, #5F9598)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, color: "#fff", fontWeight: 800, boxShadow: "0 8px 24px rgba(29,84,109,0.3)" }}>S</motion.div>
        <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.6 }} style={{ fontSize: 24 }}>→</motion.div>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.9, type: "spring" }}
          style={{ background: "#DCFCE7", border: "2px solid #16A34A", borderRadius: 12, padding: "10px 18px", fontSize: 13, fontWeight: 700, color: "#16A34A" }}>✓ Joined GradLink</motion.div>
      </motion.div>
    )
  },
  {
    id: 2,
    title: "Registers for Workshop",
    desc: "Students browse and register for workshops conducted by alumni experts.",
    color: "#7C3AED",
    bg: "#F5F3FF",
    icon: (<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>),
    scene: (
      <motion.div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}
          style={{ background: "linear-gradient(135deg, #7C3AED, #A78BFA)", borderRadius: 12, padding: "10px 20px", color: "#fff", fontWeight: 700, fontSize: 14 }}>📚 React Workshop</motion.div>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.7, type: "spring" }}
          style={{ width: 48, height: 48, borderRadius: "50%", background: "#EDE9FE", border: "2px solid #7C3AED", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 800, color: "#7C3AED" }}>S</motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}
          style={{ fontSize: 12, color: "#7C3AED", fontWeight: 700 }}>✓ Registered!</motion.div>
      </motion.div>
    )
  },
  {
    id: 3,
    title: "Requests Mentorship",
    desc: "Students send mentorship requests to alumni for career guidance and support.",
    color: "#059669",
    bg: "#ECFDF5",
    icon: (<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>),
    scene: (
      <motion.div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <motion.div initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3, type: "spring" }} style={{ textAlign: "center" }}>
          <div style={{ width: 52, height: 52, borderRadius: "50%", background: "linear-gradient(135deg, #1D546D, #5F9598)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, color: "#fff", fontWeight: 800, margin: "0 auto 6px" }}>S</div>
          <span style={{ fontSize: 11, color: "#64748B", fontWeight: 600 }}>Student</span>
        </motion.div>
        <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.7, duration: 0.5 }}
          style={{ flex: 1, height: 3, background: "linear-gradient(90deg, #1D546D, #059669)", borderRadius: 4, position: "relative" }}>
          <motion.div animate={{ x: [0, 40, 0] }} transition={{ delay: 1, duration: 1.2, repeat: Infinity }}
            style={{ position: "absolute", top: -10, left: "20%", fontSize: 18 }}>📩</motion.div>
        </motion.div>
        <motion.div initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3, type: "spring" }} style={{ textAlign: "center" }}>
          <div style={{ width: 52, height: 52, borderRadius: "50%", background: "linear-gradient(135deg, #059669, #34D399)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, color: "#fff", fontWeight: 800, margin: "0 auto 6px" }}>A</div>
          <span style={{ fontSize: 11, color: "#64748B", fontWeight: 600 }}>Alumni</span>
        </motion.div>
      </motion.div>
    )
  },
  {
    id: 4,
    title: "Applies for Internship",
    desc: "Students browse and apply for internships posted by alumni on GradLink.",
    color: "#D97706",
    bg: "#FFFBEB",
    icon: (<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>),
    scene: (
      <motion.div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%", maxWidth: 300, margin: "0 auto" }}>
        {["Frontend Intern @ TechCorp", "ML Intern @ DataLabs"].map((job, i) => (
          <motion.div key={job} initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 + i * 0.25, type: "spring" }}
            style={{ background: "#FEF3C7", border: "1px solid #FCD34D", borderRadius: 10, padding: "8px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#92400E" }}>{job}</span>
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.7 + i * 0.25, type: "spring" }}
              style={{ fontSize: 11, background: "#D97706", color: "#fff", borderRadius: 20, padding: "2px 8px", fontWeight: 700 }}>Apply</motion.span>
          </motion.div>
        ))}
      </motion.div>
    )
  },
  {
    id: 5,
    title: "Earns Certificate",
    desc: "After completing workshops, students receive certificates to showcase their skills.",
    color: "#1D546D",
    bg: "#EEF4F7",
    icon: (<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>),
    scene: (
      <motion.div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <motion.div initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.3, type: "spring", stiffness: 150 }}
          style={{ background: "linear-gradient(135deg, #041822, #1D546D)", borderRadius: 16, padding: "18px 28px", textAlign: "center", boxShadow: "0 8px 24px rgba(4,24,34,0.3)", border: "2px solid #5F9598" }}>
          <div style={{ fontSize: 26, marginBottom: 6 }}>🏆</div>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 800, color: "#fff" }}>Certificate of Participation</p>
          <p style={{ margin: "4px 0 0", fontSize: 11, color: "rgba(255,255,255,0.6)" }}>React Workshop · GradLink</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}
          style={{ fontSize: 12, color: "#1D546D", fontWeight: 700 }}>✓ Download & Share</motion.div>
      </motion.div>
    )
  },
];

const StudentFlowAnimation = ({ onClose, navigate }) => {
  const [step, setStep] = useState(0);
  const current = STUDENT_STEPS[step];

  useEffect(() => {
    const timer = setInterval(() => setStep(s => (s + 1) % STUDENT_STEPS.length), 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif" }}>
      <div style={{ background: "linear-gradient(135deg, #041822, #1D546D)", padding: "22px 28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#fff" }}>Student Journey on GradLink</h2>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "rgba(255,255,255,0.6)" }}>See what students can do on GradLink</p>
        </div>
        <button onClick={onClose} style={{ background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "50%", width: 34, height: 34, cursor: "pointer", color: "#fff", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
      </div>
      <div style={{ display: "flex", gap: 6, padding: "14px 28px", background: "#F8FAFC", borderBottom: "1px solid #E5E7EB" }}>
        {STUDENT_STEPS.map((s, i) => (
          <button key={s.id} onClick={() => setStep(i)}
            style={{ flex: 1, height: 4, borderRadius: 4, border: "none", cursor: "pointer", background: i === step ? current.color : "#E2E8F0", transition: "background 0.3s" }} />
        ))}
      </div>
      <div style={{ padding: "28px", minHeight: 260, display: "flex", flexDirection: "column" }}>
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.35 }} style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 20 }}>
              <div style={{ width: 60, height: 60, borderRadius: 16, background: current.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{current.icon}</div>
              <div>
                <span style={{ fontSize: 11, fontWeight: 700, color: current.color, background: current.bg, padding: "2px 10px", borderRadius: 20 }}>Step {current.id} of {STUDENT_STEPS.length}</span>
                <h3 style={{ margin: "6px 0 4px", fontSize: 18, fontWeight: 800, color: "#041822" }}>{current.title}</h3>
                <p style={{ margin: 0, fontSize: 13, color: "#64748B", lineHeight: 1.6 }}>{current.desc}</p>
              </div>
            </div>
            <div style={{ background: current.bg, borderRadius: 16, padding: "24px", border: `1px solid ${current.color}20`, minHeight: 110, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {current.scene}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div style={{ padding: "0 28px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}
          style={{ padding: "8px 18px", borderRadius: 10, border: "1px solid #E2E8F0", background: "#fff", color: step === 0 ? "#CBD5E1" : "#64748B", fontWeight: 600, fontSize: 13, cursor: step === 0 ? "default" : "pointer" }}>← Prev</button>
        <button onClick={() => navigate("/register")}
          style={{ padding: "8px 22px", borderRadius: 10, border: "none", background: "#1D546D", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Join as Student</button>
        <button onClick={() => setStep(s => Math.min(STUDENT_STEPS.length - 1, s + 1))} disabled={step === STUDENT_STEPS.length - 1}
          style={{ padding: "8px 18px", borderRadius: 10, border: "1px solid #E2E8F0", background: "#fff", color: step === STUDENT_STEPS.length - 1 ? "#CBD5E1" : "#64748B", fontWeight: 600, fontSize: 13, cursor: step === STUDENT_STEPS.length - 1 ? "default" : "pointer" }}>Next →</button>
      </div>
    </div>
  );
};

const STEPS = [
  {
    id: 1,
    title: "Alumni Joins GradLink",
    desc: "A graduate registers and gets approved to join the alumni network.",
    color: "#1D546D",
    bg: "#EEF4F7",
    icon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
    scene: (
      <motion.div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, padding: "10px 0" }}>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: "spring" }}
          style={{ width: 70, height: 70, borderRadius: "50%", background: "linear-gradient(135deg, #1D546D, #5F9598)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, color: "#fff", fontWeight: 800, boxShadow: "0 8px 24px rgba(29,84,109,0.3)" }}>A</motion.div>
        <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.6 }}
          style={{ fontSize: 28 }}>→</motion.div>
        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.9, type: "spring" }}
          style={{ background: "#DCFCE7", border: "2px solid #16A34A", borderRadius: 12, padding: "10px 18px", fontSize: 13, fontWeight: 700, color: "#16A34A" }}>✓ Approved</motion.div>
      </motion.div>
    )
  },
  {
    id: 2,
    title: "Conducts a Workshop",
    desc: "Alumni share expertise by conducting workshops for students on real-world topics.",
    color: "#7C3AED",
    bg: "#F5F3FF",
    icon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
      </svg>
    ),
    scene: (
      <motion.div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}
          style={{ background: "linear-gradient(135deg, #7C3AED, #A78BFA)", borderRadius: 12, padding: "10px 20px", color: "#fff", fontWeight: 700, fontSize: 14 }}>📚 React Workshop</motion.div>
        <motion.div style={{ display: "flex", gap: 10 }}>
          {["S1", "S2", "S3", "S4"].map((s, i) => (
            <motion.div key={s} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5 + i * 0.15, type: "spring" }}
              style={{ width: 38, height: 38, borderRadius: "50%", background: "#EDE9FE", border: "2px solid #7C3AED", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: "#7C3AED" }}>{s}</motion.div>
          ))}
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}
          style={{ fontSize: 12, color: "#7C3AED", fontWeight: 600 }}>4 students registered</motion.div>
      </motion.div>
    )
  },
  {
    id: 3,
    title: "Mentors a Student",
    desc: "Alumni guide students through career advice, mock interviews and skill building.",
    color: "#059669",
    bg: "#ECFDF5",
    icon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
    scene: (
      <motion.div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <motion.div initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3, type: "spring" }}
          style={{ textAlign: "center" }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: "linear-gradient(135deg, #1D546D, #5F9598)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, color: "#fff", fontWeight: 800, margin: "0 auto 6px" }}>A</div>
          <span style={{ fontSize: 11, color: "#64748B", fontWeight: 600 }}>Alumni</span>
        </motion.div>
        <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.7, duration: 0.5 }}
          style={{ flex: 1, height: 3, background: "linear-gradient(90deg, #1D546D, #059669)", borderRadius: 4, position: "relative" }}>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: [0,1,0] }} transition={{ delay: 1, duration: 1, repeat: Infinity }}
            style={{ position: "absolute", top: -8, left: "40%", fontSize: 16 }}>💬</motion.div>
        </motion.div>
        <motion.div initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3, type: "spring" }}
          style={{ textAlign: "center" }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: "linear-gradient(135deg, #059669, #34D399)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, color: "#fff", fontWeight: 800, margin: "0 auto 6px" }}>S</div>
          <span style={{ fontSize: 11, color: "#64748B", fontWeight: 600 }}>Student</span>
        </motion.div>
      </motion.div>
    )
  },
  {
    id: 4,
    title: "Posts Internships",
    desc: "Alumni post internship and job opportunities exclusively for students.",
    color: "#D97706",
    bg: "#FFFBEB",
    icon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
      </svg>
    ),
    scene: (
      <motion.div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%", maxWidth: 300, margin: "0 auto" }}>
        {["Frontend Intern @ TechCorp", "ML Intern @ DataLabs", "Backend Intern @ CloudBase"].map((job, i) => (
          <motion.div key={job} initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 + i * 0.2, type: "spring" }}
            style={{ background: "#FEF3C7", border: "1px solid #FCD34D", borderRadius: 10, padding: "8px 14px", display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 16 }}>💼</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: "#92400E" }}>{job}</span>
          </motion.div>
        ))}
      </motion.div>
    )
  },
  {
    id: 5,
    title: "Student Gets Certified",
    desc: "After completing workshops, students earn certificates from alumni.",
    color: "#1D546D",
    bg: "#EEF4F7",
    icon: (
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/>
      </svg>
    ),
    scene: (
      <motion.div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <motion.div initial={{ scale: 0, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.3, type: "spring", stiffness: 150 }}
          style={{ background: "linear-gradient(135deg, #041822, #1D546D)", borderRadius: 16, padding: "20px 32px", textAlign: "center", boxShadow: "0 8px 24px rgba(4,24,34,0.3)", border: "2px solid #5F9598" }}>
          <div style={{ fontSize: 28, marginBottom: 6 }}>🏆</div>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 800, color: "#fff" }}>Certificate of Participation</p>
          <p style={{ margin: "4px 0 0", fontSize: 11, color: "rgba(255,255,255,0.6)" }}>React Workshop · GradLink</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}
          style={{ fontSize: 12, color: "#1D546D", fontWeight: 700 }}>✓ Issued by Alumni</motion.div>
      </motion.div>
    )
  },
];

const AlumniFlowAnimation = ({ onClose, navigate }) => {
  const [step, setStep] = useState(0);
  const current = STEPS[step];

  useEffect(() => {
    const timer = setInterval(() => {
      setStep(s => (s + 1) % STEPS.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif" }}>
      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #041822, #1D546D)", padding: "22px 28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#fff" }}>How Alumni Make an Impact</h2>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "rgba(255,255,255,0.6)" }}>See what our alumni do on GradLink</p>
        </div>
        <button onClick={onClose} style={{ background: "rgba(255,255,255,0.1)", border: "none", borderRadius: "50%", width: 34, height: 34, cursor: "pointer", color: "#fff", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
      </div>

      {/* Step indicators */}
      <div style={{ display: "flex", gap: 6, padding: "14px 28px", background: "#F8FAFC", borderBottom: "1px solid #E5E7EB" }}>
        {STEPS.map((s, i) => (
          <button key={s.id} onClick={() => setStep(i)}
            style={{ flex: 1, height: 4, borderRadius: 4, border: "none", cursor: "pointer", background: i === step ? current.color : "#E2E8F0", transition: "background 0.3s" }} />
        ))}
      </div>

      {/* Scene */}
      <div style={{ padding: "28px", minHeight: 260, display: "flex", flexDirection: "column" }}>
        <AnimatePresence mode="wait">
          <motion.div key={step}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.35 }}
            style={{ flex: 1 }}>

            <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 20 }}>
              <div style={{ width: 60, height: 60, borderRadius: 16, background: current.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {current.icon}
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: current.color, background: current.bg, padding: "2px 10px", borderRadius: 20 }}>Step {current.id} of {STEPS.length}</span>
                </div>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#041822" }}>{current.title}</h3>
                <p style={{ margin: "6px 0 0", fontSize: 13, color: "#64748B", lineHeight: 1.6 }}>{current.desc}</p>
              </div>
            </div>

            {/* Animation scene */}
            <div style={{ background: current.bg, borderRadius: 16, padding: "24px", border: `1px solid ${current.color}20`, minHeight: 110, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {current.scene}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Nav buttons */}
      <div style={{ padding: "0 28px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}
          style={{ padding: "8px 18px", borderRadius: 10, border: "1px solid #E2E8F0", background: "#fff", color: step === 0 ? "#CBD5E1" : "#64748B", fontWeight: 600, fontSize: 13, cursor: step === 0 ? "default" : "pointer" }}>← Prev</button>
        <button onClick={() => navigate("/register")}
          style={{ padding: "8px 22px", borderRadius: 10, border: "none", background: "#1D546D", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Join as Alumni</button>
        <button onClick={() => setStep(s => Math.min(STEPS.length - 1, s + 1))} disabled={step === STEPS.length - 1}
          style={{ padding: "8px 18px", borderRadius: 10, border: "1px solid #E2E8F0", background: "#fff", color: step === STEPS.length - 1 ? "#CBD5E1" : "#64748B", fontWeight: 600, fontSize: 13, cursor: step === STEPS.length - 1 ? "default" : "pointer" }}>Next →</button>
      </div>
    </div>
  );
};

const LandingPage = () => {
const navigate = useNavigate();
  const [top3, setTop3] = useState([]);
  const [showAlumni, setShowAlumni] = useState(false);
  const [showStudent, setShowStudent] = useState(false);
  const [showFaculty, setShowFaculty] = useState(false);
  const [alumni, setAlumni] = useState([]);
  const [alumniSearch, setAlumniSearch] = useState("");

  useEffect(() => {
    fetch("http://localhost:8080/api/alumni/top3")
      .then(r => r.ok ? r.json() : [])
      .then(data => setTop3(Array.isArray(data) ? data : []))
      .catch(() => {});
    fetch("http://localhost:8080/api/alumni/status/Approved")
      .then(r => r.ok ? r.json() : [])
      .then(data => setAlumni(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const medals = ["🥇", "🥈", "🥉"];
  const medalColors = ["#F59E0B", "#94A3B8", "#B45309"];
  const medalBg = ["#FFFBEB", "#F8FAFC", "#FEF3C7"];

  const container = {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0 20px"
  };

  const navLink = {
    margin: "0 15px",
    cursor: "pointer",
    fontWeight: "500"
  };

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: "#F4F7FA" }}>

      {/* ================= TOP CONTACT BAR ================= */}
      <div style={{
        backgroundColor: "#0F2A3F",
        color: "white",
        fontSize: "14px"
      }}>
        <div style={{
          ...container,
          display: "flex",
          justifyContent: "space-between",
          padding: "8px 0"
        }}>
          <div>📧 alumni@university.edu | 📞 +91 98765 43210</div>
          <div>LinkedIn | Twitter</div>
        </div>
      </div>

      {/* ================= MAIN HEADER ================= */}
      <div style={{
        backgroundColor: "white",
        boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
        position: "sticky",
        top: 0,
        zIndex: 1000,
        transition: "all 0.3s ease"
      }}>
        <div style={{
          ...container,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "10px 0"
        }}>

          {/* LOGO */}
          {/* NEW GRADLINK LIGHT LOGO (NO TEXT) */}
{/* ===== BIG LOGO + SMALL HEADER (BEST FIX) ===== */}
<div
  onClick={() => navigate("/")}
  style={{
    display: "flex",
    alignItems: "center",
    cursor: "pointer"
  }}
>
  <img
    src={logo}
    alt="Gradlink"
    style={{
      height: "50px",   // 🔥 BIG logo
      width: "auto",    // keeps natural width (no squish)
      objectFit: "contain",
      transform: "scale(1.4)", // 🔥 visually bigger without increasing header
      transformOrigin: "left center"
    }}
  />
</div>
          {/* NAVIGATION */}
          {/* NAVIGATION */}
<div style={{ display: "flex", alignItems: "center", gap: "25px" }}>
  {[
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Alumni", path: null },
    { name: "Student", path: null },
    { name: "Faculty", path: null },
  ].map((item, index) => (
    <div
      key={index}
      onClick={() => item.path ? navigate(item.path) : item.name === "Alumni" ? setShowAlumni(true) : item.name === "Student" ? setShowStudent(true) : setShowFaculty(true)}
      style={{
        position: "relative",
        cursor: "pointer",
        fontWeight: "500",
        paddingBottom: "4px"
      }}
      onMouseEnter={e => {
        e.currentTarget.style.color = "#1B3A52";
        e.currentTarget.children[0].style.width = "100%";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.color = "#333";
        e.currentTarget.children[0].style.width = "0%";
      }}
    >
      {item.name}
      <div style={{
        position: "absolute",
        left: 0,
        bottom: 0,
        height: "2px",
        width: "0%",
        backgroundColor: "#1B3A52",
        transition: "0.3s"
      }}></div>
    </div>
  ))}
</div>


          {/* BUTTONS */}
          <div>
           <button
  onClick={() => navigate("/login")}
  style={{
    padding: "8px 20px",
    borderRadius: "20px",
    border: "1px solid #1B3A52",
    background: "white",
    color: "#1B3A52",
    marginRight: "10px",
    cursor: "pointer",
    transition: "0.3s"
  }}
  onMouseEnter={e => {
    e.target.style.background = "#1B3A52";
    e.target.style.color = "white";
  }}
  onMouseLeave={e => {
    e.target.style.background = "white";
    e.target.style.color = "#1B3A52";
  }}
>
  Login
</button>

          <button
  onClick={() => navigate("/register")}  // 🔥 THIS LINE IS MISSING
  style={{
    padding: "8px 20px",
    borderRadius: "20px",
    border: "none",
    background: "#1B3A52",
    color: "white",
    cursor: "pointer",
    transition: "0.3s"
  }}
  onMouseEnter={e => e.target.style.opacity = "0.85"}
  onMouseLeave={e => e.target.style.opacity = "1"}
>
  Register
</button>
          </div>

        </div>
      </div>

      {/* ================= HERO SECTION ================= */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        minHeight: "90vh",
        padding: "80px",
        background: "linear-gradient(135deg, #0F2A3F, #1B3A52)",
        position: "relative",
        overflow: "hidden",
        color: "white"
      }}>

        {/* Floating Gradient Circle */}
        <div style={{
          position: "absolute",
          top: "-100px",
          right: "-100px",
          width: "350px",
          height: "350px",
          background: "radial-gradient(circle, #F4A261, transparent 70%)",
          borderRadius: "50%",
          opacity: 0.4,
          animation: "float 6s ease-in-out infinite"
        }}></div>

        {/* LEFT SIDE */}
        <div style={{
          flex: 1,
          zIndex: 2,
          animation: "fadeInUp 1.2s ease forwards"
        }}>
          <h1 style={{
            fontSize: "60px",
            fontWeight: "800",
            lineHeight: "1.2",
            marginBottom: "20px"
          }}>
            Connect. <br />
            Inspire. <br />
            Grow.
          </h1>

          <p style={{
            fontSize: "18px",
            opacity: 0.9,
            marginBottom: "30px",
            maxWidth: "500px"
          }}>
            GRADLINK empowers alumni to stay connected,
            mentor future leaders, and build lifelong
            professional networks.
          </p>

          <div style={{ display: "flex", gap: "20px" }}>
            <button style={{
              padding: "14px 28px",
              borderRadius: "30px",
              border: "none",
              background: "#F4A261",
              color: "#0F2A3F",
              fontWeight: "700",
              cursor: "pointer",
              transition: "0.3s"
            }}
            onClick={() => navigate("/register")}
            onMouseEnter={e => e.target.style.transform = "scale(1.05)"}
            onMouseLeave={e => e.target.style.transform = "scale(1)"}
            >
              Join Now
            </button>

            <button style={{
              padding: "14px 28px",
              borderRadius: "30px",
              border: "2px solid white",
              background: "transparent",
              color: "white",
              fontWeight: "600",
              cursor: "pointer",
              transition: "0.3s"
            }}
            onClick={() => navigate("/login")}
            onMouseEnter={e => {
              e.target.style.background = "white";
              e.target.style.color = "#1B3A52";
            }}
            onMouseLeave={e => {
              e.target.style.background = "transparent";
              e.target.style.color = "white";
            }}
            >
              Explore Network
            </button>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          zIndex: 2,
          animation: "floatImage 5s ease-in-out infinite"
        }}>
          <div style={{
            width: "450px",
            height: "450px",
            borderRadius: "30px",
            overflow: "hidden",
            backdropFilter: "blur(20px)",
            background: "rgba(255,255,255,0.1)",
            border: "1px solid rgba(255,255,255,0.2)",
            boxShadow: "0 25px 60px rgba(0,0,0,0.4)",
            transform: "rotate(-5deg)",
            transition: "0.4s"
          }}
          onMouseEnter={e => e.currentTarget.style.transform = "rotate(0deg) scale(1.05)"}
          onMouseLeave={e => e.currentTarget.style.transform = "rotate(-5deg)"}
          >
            <img
              src="https://images.unsplash.com/photo-1523580846011-d3a5bc25702b"
              alt="Alumni"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover"
              }}
            />
          </div>
        </div>

      </div>

      {/* ================= ABOUT SECTION (RESTORED) ================= */}
      <div style={{ background: "white", padding: "80px 0" }}>
        <div style={{
          ...container,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "40px"
        }}>
          <div style={{ flex: 1, minWidth: "300px" }}>
            <h2 style={{ color: "#1B3A52", marginBottom: "20px" }}>
              About Our Alumni Community
            </h2>
            <p style={{ lineHeight: "1.8", color: "#555" }}>
              Our alumni network connects graduates across industries,
              enabling mentorship programs, career growth opportunities,
              fundraising initiatives, and institutional collaboration.
            </p>
          </div>

          <div style={{ flex: 1, minWidth: "300px" }}>
            <img
              src="https://images.unsplash.com/photo-1573164574572-cb89e39749b4"
              alt="Alumni Meet"
              style={{ width: "100%", borderRadius: "12px" }}
            />
          </div>
        </div>
      </div>

      {/* ================= TOP ALUMNI SECTION ================= */}
      <div style={{ background: "linear-gradient(135deg, #0F2A3F 0%, #1B3A52 100%)", padding: "48px 0" }}>
        <div style={{ ...container, textAlign: "center" }}>

          {/* Section Header */}
          <div style={{ marginBottom: 32 }}>
            <span style={{ display: "inline-block", background: "rgba(244,162,97,0.15)", color: "#F4A261", fontSize: 11, fontWeight: 700, letterSpacing: "2px", padding: "4px 14px", borderRadius: 20, border: "1px solid rgba(244,162,97,0.3)", marginBottom: 10, textTransform: "uppercase" }}>Hall of Fame</span>
            <h2 style={{ color: "#fff", fontSize: 26, fontWeight: 800, margin: "0 0 8px", letterSpacing: "-0.5px" }}>Top Alumni</h2>
            <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 13, maxWidth: 400, margin: "0 auto" }}>Recognized for outstanding contributions in mentorship, workshops and internships</p>
          </div>

          {top3.length === 0 ? (
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14 }}>No alumni data yet.</p>
          ) : (
            <div style={{ display: "flex", justifyContent: "center", gap: 24, flexWrap: "wrap", alignItems: "flex-end" }}>
              {top3.filter(Boolean).map((alumni) => {
                const rank = top3.indexOf(alumni);
                const accents = ["#F59E0B", "#94A3B8", "#B45309"];
                const medalEmoji = ["#1", "#2", "#3"];
                const medalBgColor = ["#F59E0B", "#94A3B8", "#B45309"];
                return (
                  <div key={alumni.id} style={{ width: 220, background: "rgba(255,255,255,0.05)", borderRadius: 16, border: `1px solid ${accents[rank]}40`, backdropFilter: "blur(10px)", padding: "22px 18px 20px", transform: rank === 0 ? "scale(1.05)" : "scale(1)", transition: "transform .3s", position: "relative", overflow: "hidden" }}
                    onMouseEnter={e => e.currentTarget.style.transform = "scale(1.07)"}
                    onMouseLeave={e => e.currentTarget.style.transform = rank === 0 ? "scale(1.05)" : "scale(1)"}>

                    {/* Top accent line */}
                    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, transparent, ${accents[rank]}, transparent)` }} />

                    {/* Medal */}
                    <div style={{ width: 36, height: 36, borderRadius: "50%", background: medalBgColor[rank], display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px", fontSize: 14, fontWeight: 800, color: "#fff" }}>{medalEmoji[rank]}</div>

                    {/* Avatar */}
                    <div style={{ width: 52, height: 52, borderRadius: "50%", background: `linear-gradient(135deg, ${accents[rank]}, #0F2A3F)`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px", fontSize: 20, fontWeight: 800, color: "#fff", border: `3px solid ${accents[rank]}60`, boxShadow: `0 0 16px ${accents[rank]}40` }}>
                      {alumni.name?.charAt(0)?.toUpperCase()}
                    </div>

                    {/* Info */}
                    <h3 style={{ margin: "0 0 3px", fontSize: 14, fontWeight: 800, color: "#fff" }}>{alumni.name}</h3>
                    {alumni.jobTitle && <p style={{ margin: "0 0 3px", fontSize: 11, color: accents[rank], fontWeight: 600 }}>{alumni.jobTitle}</p>}
                    <p style={{ margin: "0 0 12px", fontSize: 10, color: "rgba(255,255,255,0.4)" }}>{alumni.department}{alumni.batch ? ` · ${alumni.batch}` : ""}</p>

                    {/* Stats */}
                    <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
                      <span style={{ background: "rgba(29,84,109,0.4)", color: "#93C5FD", fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 20 }}>Mentored: {alumni.mentorCount}</span>
                      <span style={{ background: "rgba(139,92,246,0.2)", color: "#C4B5FD", fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 20 }}>Workshops: {alumni.workshopCount}</span>
                      <span style={{ background: "rgba(16,185,129,0.15)", color: "#6EE7B7", fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 20 }}>Internships: {alumni.internshipCount}</span>
                    </div>

                    {/* Score */}
                    <div style={{ background: `${accents[rank]}18`, border: `1px solid ${accents[rank]}30`, borderRadius: 10, padding: "8px 0" }}>
                      <p style={{ margin: 0, fontSize: 20, fontWeight: 800, color: accents[rank] }}>{alumni.score}</p>
                      <p style={{ margin: 0, fontSize: 9, color: "rgba(255,255,255,0.4)", fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase" }}>Activity Score</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ================= FOOTER ================= */}
      <div style={{
        backgroundColor: "#0F2A3F",
        color: "white",
        padding: "30px 0"
      }}>
        <div style={{ ...container, textAlign: "center" }}>
          © 2026 GRADLINK Alumni Portal | All Rights Reserved
        </div>
      </div>

      {/* ALUMNI POPUP */}
      <AnimatePresence>
        {showAlumni && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(4,24,34,0.75)", backdropFilter: "blur(8px)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
            onClick={() => setShowAlumni(false)}>
            <motion.div initial={{ scale: 0.85, opacity: 0, y: 40 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.85, opacity: 0, y: 40 }} transition={{ type: "spring", stiffness: 180, damping: 22 }}
              style={{ background: "#fff", borderRadius: 24, width: "100%", maxWidth: 680, overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.4)" }}
              onClick={e => e.stopPropagation()}>

              <AlumniFlowAnimation onClose={() => setShowAlumni(false)} navigate={navigate} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STUDENT POPUP */}
      <AnimatePresence>
        {showStudent && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(4,24,34,0.75)", backdropFilter: "blur(8px)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
            onClick={() => setShowStudent(false)}>
            <motion.div initial={{ scale: 0.85, opacity: 0, y: 40 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.85, opacity: 0, y: 40 }} transition={{ type: "spring", stiffness: 180, damping: 22 }}
              style={{ background: "#fff", borderRadius: 24, width: "100%", maxWidth: 680, overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.4)" }}
              onClick={e => e.stopPropagation()}>
              <StudentFlowAnimation onClose={() => setShowStudent(false)} navigate={navigate} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FACULTY POPUP */}
      <AnimatePresence>
        {showFaculty && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(4,24,34,0.75)", backdropFilter: "blur(8px)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
            onClick={() => setShowFaculty(false)}>
            <motion.div initial={{ scale: 0.85, opacity: 0, y: 40 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.85, opacity: 0, y: 40 }} transition={{ type: "spring", stiffness: 180, damping: 22 }}
              style={{ background: "#fff", borderRadius: 24, width: "100%", maxWidth: 680, overflow: "hidden", boxShadow: "0 32px 80px rgba(0,0,0,0.4)" }}
              onClick={e => e.stopPropagation()}>
              <FacultyFlowAnimation onClose={() => setShowFaculty(false)} navigate={navigate} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* KEYFRAMES */}
      <style>
        {`
          @keyframes float {
            0% { transform: translateY(0px); }
            50% { transform: translateY(25px); }
            100% { transform: translateY(0px); }
          }

          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(40px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes floatImage {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
            100% { transform: translateY(0px); }
          }
        `}
      </style>

    </div>
  );
};

export default LandingPage;
