import React, { useState } from "react";
import StudentHeader from "./StudentHeader";
import StudentSidebar from "./StudentSidebar";

const StudentWorkshops = () => {
  const colors = {
    primary: "#041822",
    secondary: "#1D546D",
    accent: "#5F9598",
    background: "#F3F4F4",
    card: "#FFFFFF",
    border: "#E5E7EB",
    textLight: "#6B7280",
  };

  const container = {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0 24px",
  };

  // 🔹 Dummy Workshop Data (Later fetch from backend)
  const [workshops, setWorkshops] = useState([
    {
      id: 1,
      title: "Resume Building Masterclass",
      conductedBy: "Arun Kumar",
      company: "TCS",
      date: "March 25, 2026",
      time: "10:00 AM - 12:00 PM",
      mode: "Online",
      seats: 50,
      registered: 32,
      topics: ["Resume Structure", "ATS Optimization", "Cover Letters"],
      status: "UPCOMING",
      isRegistered: false,
    },
    {
      id: 2,
      title: "Crack Technical Interviews",
      conductedBy: "Meena S",
      company: "Infosys",
      date: "March 30, 2026",
      time: "2:00 PM - 5:00 PM",
      mode: "Offline",
      seats: 30,
      registered: 28,
      topics: ["DSA Problems", "System Design", "Mock Interviews"],
      status: "UPCOMING",
      isRegistered: false,
    },
    {
      id: 3,
      title: "Full Stack Development Bootcamp",
      conductedBy: "Karthik R",
      company: "Zoho",
      date: "April 5, 2026",
      time: "9:00 AM - 4:00 PM",
      mode: "Hybrid",
      seats: 40,
      registered: 15,
      topics: ["React", "Node.js", "MongoDB", "Deployment"],
      status: "UPCOMING",
      isRegistered: true,
    },
  ]);

  const handleRegister = (id) => {
    const updated = workshops.map((ws) =>
      ws.id === id ? { ...ws, isRegistered: true, registered: ws.registered + 1 } : ws
    );
    setWorkshops(updated);
    alert("Workshop Registered Successfully!");
  };

  return (
    <div
      style={{
        fontFamily: "Segoe UI, sans-serif",
        background: colors.background,
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <StudentHeader notificationCount={4} />

      <div style={{ display: "flex", flex: 1 }}>
        <StudentSidebar />

        {/* ================= MAIN ================= */}
        <main style={{ flex: 1, padding: "40px" }}>
          {/* HERO SECTION */}
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: "16px",
              border: `1px solid ${colors.border}`,
              padding: "28px",
              marginBottom: "26px",
              boxShadow: "0 6px 18px rgba(0,0,0,0.04)",
            }}
          >
            <h1 style={{ margin: 0, fontSize: "28px", color: colors.primary }}>
              Student Workshops
            </h1>
            <p
              style={{
                color: colors.textLight,
                marginTop: "10px",
                fontSize: "15px",
                lineHeight: "1.6",
              }}
            >
              Enhance your skills through workshops conducted by industry professionals and alumni.
            </p>
          </div>

          {/* STATS */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "18px",
              marginBottom: "32px",
            }}
          >
            {[
              { value: workshops.length, label: "Total Workshops", color: "#3B82F6" },
              { value: workshops.filter(w => w.isRegistered).length, label: "Registered", color: "#10B981" },
              { value: workshops.filter(w => !w.isRegistered).length, label: "Available", color: "#F59E0B" },
            ].map((stat, i) => (
              <div
                key={i}
                style={{
                  background: colors.card,
                  padding: "20px",
                  borderRadius: "12px",
                  border: `1px solid ${colors.border}`,
                  boxShadow: "0 4px 12px rgba(0,0,0,0.04)",
                }}
              >
                <h3 style={{ color: stat.color, fontSize: "32px", margin: 0 }}>{stat.value}</h3>
                <span style={{ color: colors.textLight, fontSize: "14px" }}>{stat.label}</span>
              </div>
            ))}
          </div>

          <h2 style={{ color: colors.primary, marginBottom: "16px", fontSize: "20px" }}>
            Upcoming Workshops
          </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
            gap: "20px",
            marginBottom: "40px",
          }}
        >
          {workshops
            .filter((ws) => ws.status === "UPCOMING")
            .map((ws) => (
              <div
                key={ws.id}
                style={{
                  background: colors.card,
                  padding: "24px",
                  borderRadius: "14px",
                  border: `1px solid ${colors.border}`,
                  boxShadow: "0 6px 20px rgba(6,30,41,0.06)",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = "0 10px 28px rgba(6,30,41,0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 6px 20px rgba(6,30,41,0.06)";
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "12px" }}>
                  <h3 style={{ margin: 0, color: colors.primary, fontSize: "18px", flex: 1 }}>{ws.title}</h3>
                  <span
                    style={{
                      padding: "4px 10px",
                      background: ws.mode === "Online" ? "#DBEAFE" : ws.mode === "Hybrid" ? "#FEF3C7" : "#DCFCE7",
                      color: ws.mode === "Online" ? "#1E40AF" : ws.mode === "Hybrid" ? "#92400E" : "#166534",
                      borderRadius: "6px",
                      fontSize: "11px",
                      fontWeight: "600",
                    }}
                  >
                    {ws.mode}
                  </span>
                </div>

                <p style={{ fontSize: "15px", color: colors.secondary, fontWeight: "600", margin: "8px 0" }}>
                  {ws.conductedBy} • {ws.company}
                </p>

                <div style={{ marginBottom: "16px" }}>
                  <p style={{ fontSize: "14px", color: colors.textLight, margin: "6px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                    📅 {ws.date}
                  </p>
                  <p style={{ fontSize: "14px", color: colors.textLight, margin: "6px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                    🕐 {ws.time}
                  </p>
                  <p style={{ fontSize: "14px", color: colors.textLight, margin: "6px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                    👥 {ws.registered}/{ws.seats} seats filled
                  </p>
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <p style={{ fontSize: "13px", color: colors.textLight, marginBottom: "6px" }}>Topics Covered:</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {ws.topics.map((topic, idx) => (
                      <span
                        key={idx}
                        style={{
                          padding: "4px 10px",
                          background: "#F3F4F6",
                          borderRadius: "6px",
                          fontSize: "12px",
                          color: colors.primary,
                        }}
                      >
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                {ws.isRegistered ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "10px",
                      backgroundColor: "#10B98120",
                      borderRadius: "8px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "13px",
                        fontWeight: "600",
                        color: "#10B981",
                      }}
                    >
                      ✓ Registered
                    </span>
                  </div>
                ) : ws.registered >= ws.seats ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "10px",
                      backgroundColor: "#EF444420",
                      borderRadius: "8px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "13px",
                        fontWeight: "600",
                        color: "#EF4444",
                      }}
                    >
                      Seats Full
                    </span>
                  </div>
                ) : (
                  <button
                    onClick={() => handleRegister(ws.id)}
                    style={{
                      width: "100%",
                      padding: "10px",
                      backgroundColor: colors.secondary,
                      color: "#fff",
                      border: "none",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontWeight: "600",
                      fontSize: "14px",
                      transition: "all 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = colors.primary;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = colors.secondary;
                    }}
                  >
                    Register Now
                  </button>
                )}
              </div>
            ))}
        </div>

        <h2 style={{ color: colors.primary, marginBottom: "16px", fontSize: "20px" }}>
          My Registered Workshops
        </h2>

        <div style={{ display: "grid", gap: "15px" }}>
          {workshops
            .filter((ws) => ws.isRegistered)
            .map((ws) => (
              <div
                key={ws.id}
                style={{
                  background: colors.card,
                  padding: "20px",
                  borderRadius: "12px",
                  border: `1px solid ${colors.border}`,
                  boxShadow: "0 4px 12px rgba(0,0,0,0.04)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <h4 style={{ margin: 0, color: colors.primary }}>{ws.title}</h4>
                  <p style={{ fontSize: "14px", color: colors.textLight, margin: "4px 0" }}>
                    {ws.date} • {ws.time} • {ws.mode}
                  </p>
                </div>
                <span
                  style={{
                    padding: "6px 14px",
                    backgroundColor: "#10B981",
                    color: "#fff",
                    borderRadius: "8px",
                    fontSize: "12px",
                    fontWeight: "600",
                  }}
                >
                  Registered
                </span>
              </div>
            ))}

          {workshops.filter((ws) => ws.isRegistered).length === 0 && (
            <p style={{ color: colors.textLight, textAlign: "center", padding: "40px" }}>
              You have not registered for any workshops yet.
            </p>
          )}
        </div>
      </main>
      </div>
    </div>
  );
};

export default StudentWorkshops;