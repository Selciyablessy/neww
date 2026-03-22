import React from "react";
import { useNavigate } from "react-router-dom";
import StudentHeader from "./StudentHeader";
import { FiUsers, FiUserCheck, FiList, FiBook, FiBriefcase, FiUser } from "react-icons/fi";

const StudentDashboard = () => {
  const navigate = useNavigate();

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
      <StudentHeader notificationCount={4} />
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

        {/* ================= STATS ================= */}
        <h2 style={{ color: colors.primary, marginBottom: "16px", fontSize: "20px" }}>
          My Activity Overview
        </h2>
        
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "18px",
            marginBottom: "32px",
          }}
        >
          {[
            { value: "2", label: "Mentorship Requests", color: "#3B82F6" },
            { value: "1", label: "Active Mentor", color: "#10B981" },
            { value: "3", label: "Registered Workshops", color: "#F59E0B" },
            { value: "4", label: "Internship Applications", color: "#8B5CF6" },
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