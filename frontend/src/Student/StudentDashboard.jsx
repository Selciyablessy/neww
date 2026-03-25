import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StudentHeader from "./StudentHeader";
import { FiUsers, FiUserCheck, FiList, FiBook, FiBriefcase, FiUser } from "react-icons/fi";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const student = JSON.parse(localStorage.getItem("user") || "{}");
  const [stats, setStats] = useState({ mentorships: 0, accepted: 0, workshops: 0 });
  const [mentor, setMentor] = useState(null);

  useEffect(() => {
    if (!student.id) return;
    // Fetch fresh student data to get latest mentor assignment
    fetch(`http://localhost:8080/api/student/${student.id}`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data?.mentorId) setMentor({ id: data.mentorId, name: data.mentorName });
      })
      .catch(() => {});

    Promise.all([
      fetch(`http://localhost:8080/api/mentorship/student/${student.id}`).then((r) => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/events/registered?studentId=${student.id}`).then((r) => r.ok ? r.json() : []),
    ]).then(([mentorData, regData]) => {
      const m = Array.isArray(mentorData) ? mentorData : [];
      const w = Array.isArray(regData) ? regData : [];
      setStats({
        mentorships: m.length,
        accepted: m.filter((r) => r.status === "Accepted").length,
        workshops: w.length,
      });
    }).catch(() => {});
  }, []);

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
    maxWidth: "1250px",
    margin: "0 auto",
    padding: "0 24px",
  };

  const cardStyle = {
    background: colors.card,
    borderRadius: "12px",
    padding: "20px",
    boxShadow: "0 8px 22px rgba(6,30,41,0.08)",
    border: `1px solid ${colors.border}`,
  };

  const statCard = {
    ...cardStyle,
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  };

  const actionCard = {
    ...cardStyle,
    cursor: "pointer",
    transition: "all 0.25s ease",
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
      <StudentHeader />
      <main style={{ flex: 1, padding: "32px 40px 40px" }}>
        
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
            Student Portal Dashboard
          </h1>
          <p
            style={{
              color: colors.textLight,
              marginTop: "10px",
              fontSize: "15px",
              lineHeight: "1.6",
              maxWidth: "900px",
            }}
          >
            Connect with alumni mentors, explore career opportunities, and enhance your skills through workshops and internships.
          </p>
        </div>

        {/* ASSIGNED MENTOR CARD */}
        {mentor && (
          <div style={{
            background: "linear-gradient(135deg, #041822 0%, #1D546D 100%)",
            borderRadius: "16px",
            padding: "22px 28px",
            marginBottom: "26px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 16,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 52, height: 52, borderRadius: "50%", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, color: "#fff", fontWeight: 700, flexShrink: 0 }}>
                {mentor.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p style={{ margin: 0, fontSize: 12, color: "#94C5D1", fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>Your Assigned Faculty Mentor</p>
                <p style={{ margin: "4px 0 0", fontSize: 18, fontWeight: 700, color: "#fff" }}>{mentor.name}</p>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 12, padding: "4px 12px", borderRadius: 20, background: "rgba(255,255,255,0.15)", color: "#fff", fontWeight: 600 }}>✅ Mentor Assigned</span>
            </div>
          </div>
        )}

        {/* ================= STATS ================= */}
        <h2 style={{ color: colors.primary, marginBottom: "16px", fontSize: "20px" }}>
          My Activity Overview
        </h2>
        
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "18px",
            marginBottom: "32px",
          }}
        >
          {[
            { value: stats.mentorships, label: "Mentorship Requests", color: "#3B82F6" },
            { value: stats.accepted, label: "Active Mentor", color: "#10B981" },
            { value: stats.workshops, label: "Registered Workshops", color: "#F59E0B" },
          ].map((item, i) => (
            <div
              key={i}
              style={{
                ...statCard,
                padding: "22px",
              }}
            >
              <h3 style={{ color: item.color, fontSize: "32px", margin: 0 }}>{item.value}</h3>
              <span style={{ color: colors.textLight, fontSize: "14px", marginTop: "8px" }}>{item.label}</span>
            </div>
          ))}
        </div>

        {/* ================= ACTION CARDS ================= */}
        <h2 style={{ color: colors.primary, marginBottom: "16px", fontSize: "20px" }}>
          Quick Actions
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "20px",
          }}
        >
          {[
            { 
              title: "View Alumni", 
              desc: "Explore alumni profiles and connect with industry professionals.", 
              path: "/alumni-list",
              icon: <FiUsers size={24} />,
              color: "#3B82F6"
            },
            { 
              title: "Request Mentorship", 
              desc: "Send mentorship requests to alumni for career guidance.", 
              path: "/request-mentorship",
              icon: <FiUserCheck size={24} />,
              color: "#10B981"
            },
            { 
              title: "My Mentorship", 
              desc: "Track your mentorship sessions and progress.", 
              path: "/my-mentorship",
              icon: <FiList size={24} />,
              color: "#F59E0B"
            },
            { 
              title: "Workshops", 
              desc: "Register for skill development workshops.", 
              path: "/student-workshops",
              icon: <FiBook size={24} />,
              color: "#8B5CF6"
            },
            { 
              title: "Internships", 
              desc: "Apply for internship opportunities posted by alumni.", 
              path: "/student-internships",
              icon: <FiBriefcase size={24} />,
              color: "#EC4899"
            },
            { 
              title: "Student Profile", 
              desc: "Update your profile and resume information.", 
              path: "/student-profile",
              icon: <FiUser size={24} />,
              color: "#06B6D4"
            },
          ].map((card, index) => (
            <div
              key={index}
              style={{
                ...actionCard,
                padding: "24px",
              }}
              onClick={() => navigate(card.path)}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-4px)";
                e.currentTarget.style.boxShadow = "0 12px 28px rgba(6,30,41,0.12)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 8px 22px rgba(6,30,41,0.08)";
              }}
            >
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "12px",
                  background: `${card.color}15`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: card.color,
                  marginBottom: "16px",
                }}
              >
                {card.icon}
              </div>
              <h4 style={{ color: colors.primary, marginBottom: "8px", fontSize: "16px", fontWeight: "600" }}>
                {card.title}
              </h4>
              <p style={{ fontSize: "13px", color: colors.textLight, lineHeight: "1.5", margin: 0 }}>
                {card.desc}
              </p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;