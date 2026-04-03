import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/gradlink-dark.png";

const About = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState(0);

  const refs = [useRef(), useRef(), useRef(), useRef(), useRef(), useRef()];

  const scrollTo = (i) => {
    setActiveSection(i);
    refs[i].current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const sections = [
    { title: "Overview", icon: "🏛️" },
    { title: "Mission", icon: "🎯" },
    { title: "Vision", icon: "🔭" },
    { title: "Key Features", icon: "⚡" },
    { title: "Importance", icon: "💡" },
    { title: "Tech Stack", icon: "🛠️" },
  ];

  const features = [
    { icon: "👤", title: "Alumni Profiles", desc: "Rich profiles with career history, skills and achievements" },
    { icon: "🎓", title: "Mentorship", desc: "Connect students with alumni mentors for career guidance" },
    { icon: "📚", title: "Workshops", desc: "Alumni conduct workshops and share expertise with students" },
    { icon: "💼", title: "Internships", desc: "Alumni post exclusive internship opportunities for students" },
    { icon: "📅", title: "Events", desc: "Manage college events, reunions and networking sessions" },
    { icon: "🏆", title: "Certificates", desc: "Digital certificates issued after workshop completion" },
  ];

  const techStack = [
    { name: "React.js", color: "#61DAFB", bg: "#E8F8FD", desc: "Frontend UI" },
    { name: "Spring Boot", color: "#6DB33F", bg: "#EDF7E6", desc: "Backend APIs" },
    { name: "MySQL", color: "#00758F", bg: "#E6F4F7", desc: "Database" },
    { name: "WebSocket", color: "#7C3AED", bg: "#F5F3FF", desc: "Real-time Chat" },
    { name: "Framer Motion", color: "#D97706", bg: "#FFFBEB", desc: "Animations" },
  ];

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: "#F4F7FA", minHeight: "100vh" }}>

      {/* Header */}
      <header style={{ background: "#041822", position: "sticky", top: 0, zIndex: 1000, height: 64, display: "flex", alignItems: "center", padding: "0 40px", justifyContent: "space-between", boxShadow: "0 2px 12px rgba(0,0,0,0.2)" }}>
        <img src={logo} alt="GradLink" style={{ height: 48, cursor: "pointer" }} onClick={() => navigate("/")} />
        <div style={{ display: "flex", gap: 28, alignItems: "center" }}>
          {[{ name: "Home", path: "/" }, { name: "About", path: "/about" }].map((item) => (
            <span key={item.name} onClick={() => navigate(item.path)}
              style={{ cursor: "pointer", fontWeight: 500, fontSize: 14, color: item.name === "About" ? "#5F9598" : "#E2E8F0", borderBottom: item.name === "About" ? "2px solid #5F9598" : "2px solid transparent", paddingBottom: 4 }}>
              {item.name}
            </span>
          ))}
          <button onClick={() => navigate("/login")} style={{ padding: "7px 20px", borderRadius: 20, border: "1px solid #5F9598", background: "transparent", color: "#5F9598", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>Login</button>
          <button onClick={() => navigate("/register")} style={{ padding: "7px 20px", borderRadius: 20, border: "none", background: "#1D546D", color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>Register</button>
        </div>
      </header>

      {/* Hero */}
      <div style={{ background: "linear-gradient(135deg, #041822 0%, #1D546D 60%, #5F9598 100%)", padding: "56px 40px", textAlign: "center" }}>
        <span style={{ background: "rgba(95,149,152,0.2)", color: "#5F9598", fontSize: 11, fontWeight: 700, letterSpacing: 2, padding: "5px 16px", borderRadius: 20, border: "1px solid rgba(95,149,152,0.3)", textTransform: "uppercase" }}>About GradLink</span>
        <h1 style={{ color: "#fff", fontSize: 42, fontWeight: 800, margin: "16px 0 12px" }}>Alumni Management System</h1>
        <p style={{ color: "rgba(255,255,255,0.65)", fontSize: 16, maxWidth: 560, margin: "0 auto" }}>
          A centralized platform connecting alumni, students, and institutions through mentorship, workshops, and career opportunities.
        </p>
      </div>

      <div style={{ display: "flex", maxWidth: 1200, margin: "0 auto", padding: "32px 24px", gap: 28 }}>

        {/* Sidebar */}
        <div style={{ width: 220, flexShrink: 0 }}>
          <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #E5E7EB", padding: "20px 16px", position: "sticky", top: 80, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
            <p style={{ margin: "0 0 14px", fontSize: 12, fontWeight: 700, color: "#94A3B8", textTransform: "uppercase", letterSpacing: 1 }}>Contents</p>
            {sections.map((s, i) => (
              <div key={i} onClick={() => scrollTo(i)}
                style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 10px", borderRadius: 10, cursor: "pointer", marginBottom: 4, background: activeSection === i ? "#EEF4F7" : "transparent", color: activeSection === i ? "#1D546D" : "#475569", fontWeight: activeSection === i ? 700 : 500, fontSize: 13, transition: "all 0.2s" }}
                onMouseEnter={e => { if (activeSection !== i) e.currentTarget.style.background = "#F8FAFC"; }}
                onMouseLeave={e => { if (activeSection !== i) e.currentTarget.style.background = "transparent"; }}>
                <span>{s.icon}</span> {s.title}
              </div>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 24 }}>

          {/* Overview */}
          <div ref={refs[0]} style={{ background: "#fff", borderRadius: 16, border: "1px solid #E5E7EB", padding: "28px 32px", boxShadow: "0 2px 12px rgba(0,0,0,0.05)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: "#EEF4F7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🏛️</div>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#041822" }}>Overview</h2>
            </div>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.8, color: "#475569" }}>
              GradLink Alumni Portal is a comprehensive Alumni Management System designed to connect alumni, students, faculty and institutions through a centralized digital platform. It supports networking, mentorship, workshops, internships and long-term institutional engagement — all in one place.
            </p>
          </div>

          {/* Mission & Vision */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <div ref={refs[1]} style={{ background: "linear-gradient(135deg, #041822, #1D546D)", borderRadius: 16, padding: "28px 24px", boxShadow: "0 2px 12px rgba(0,0,0,0.1)" }}>
              <div style={{ fontSize: 28, marginBottom: 12 }}>🎯</div>
              <h2 style={{ margin: "0 0 10px", fontSize: 20, fontWeight: 800, color: "#fff" }}>Mission</h2>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.8, color: "rgba(255,255,255,0.7)" }}>
                Build a collaborative alumni ecosystem that enhances career growth, knowledge sharing, and professional networking between graduates and students.
              </p>
            </div>
            <div ref={refs[2]} style={{ background: "linear-gradient(135deg, #1D546D, #5F9598)", borderRadius: 16, padding: "28px 24px", boxShadow: "0 2px 12px rgba(0,0,0,0.1)" }}>
              <div style={{ fontSize: 28, marginBottom: 12 }}>🔭</div>
              <h2 style={{ margin: "0 0 10px", fontSize: 20, fontWeight: 800, color: "#fff" }}>Vision</h2>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.8, color: "rgba(255,255,255,0.7)" }}>
                Create a scalable alumni engagement platform that fosters lifelong institutional relationships and global alumni connectivity across industries.
              </p>
            </div>
          </div>

          {/* Key Features */}
          <div ref={refs[3]} style={{ background: "#fff", borderRadius: 16, border: "1px solid #E5E7EB", padding: "28px 32px", boxShadow: "0 2px 12px rgba(0,0,0,0.05)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: "#EEF4F7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>⚡</div>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#041822" }}>Key Features</h2>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
              {features.map((f, i) => (
                <div key={i} style={{ background: "#F8FAFC", borderRadius: 12, padding: "16px 14px", border: "1px solid #E5E7EB" }}>
                  <div style={{ fontSize: 24, marginBottom: 8 }}>{f.icon}</div>
                  <p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 700, color: "#041822" }}>{f.title}</p>
                  <p style={{ margin: 0, fontSize: 12, color: "#64748B", lineHeight: 1.5 }}>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Importance */}
          <div ref={refs[4]} style={{ background: "#fff", borderRadius: 16, border: "1px solid #E5E7EB", padding: "28px 32px", boxShadow: "0 2px 12px rgba(0,0,0,0.05)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: "#FFFBEB", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>💡</div>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#041822" }}>Importance for Institutions</h2>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {["Maintain structured alumni databases", "Improve student placement opportunities", "Organize reunions and networking events", "Strengthen academic communities", "Track alumni career achievements", "Enable real-time alumni-student interaction"].map((point, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "#F8FAFC", borderRadius: 10, border: "1px solid #E5E7EB" }}>
                  <span style={{ width: 22, height: 22, borderRadius: "50%", background: "#1D546D", color: "#fff", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</span>
                  <span style={{ fontSize: 13, color: "#475569", fontWeight: 500 }}>{point}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tech Stack */}
          <div ref={refs[5]} style={{ background: "#fff", borderRadius: 16, border: "1px solid #E5E7EB", padding: "28px 32px", boxShadow: "0 2px 12px rgba(0,0,0,0.05)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: "#EEF4F7", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🛠️</div>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#041822" }}>Technology Stack</h2>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              {techStack.map((t, i) => (
                <div key={i} style={{ background: t.bg, border: `1px solid ${t.color}40`, borderRadius: 12, padding: "14px 20px", textAlign: "center", minWidth: 110 }}>
                  <p style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 800, color: t.color }}>{t.name}</p>
                  <p style={{ margin: 0, fontSize: 11, color: "#64748B", fontWeight: 600 }}>{t.desc}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Footer */}
      <div style={{ background: "#041822", color: "rgba(255,255,255,0.5)", textAlign: "center", padding: "20px 0", fontSize: 13, marginTop: 16 }}>
        © 2026 GRADLINK Alumni Portal | All Rights Reserved
      </div>
    </div>
  );
};

export default About;
