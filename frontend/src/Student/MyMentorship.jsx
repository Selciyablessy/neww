import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import StudentHeader from "./StudentHeader";
import StudentSidebar from "./StudentSidebar";

const MyMentorship = () => {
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
    maxWidth: "1100px",
    margin: "0 auto",
    padding: "0 24px",
  };

  // 🔹 Dummy Data (Later connect to backend)
  const [mentorships, setMentorships] = useState([
    {
      id: 1,
      area: "Resume Review",
      mode: "Online",
      status: "ALUMNI_ACCEPTED",
      assignedAlumni: "Arun Kumar",
      company: "TCS",
      sessionDate: "March 28, 2026",
      sessionTime: "5:00 PM - 6:00 PM",
      requestedOn: "March 15, 2026",
    },
    {
      id: 2,
      area: "Mock Interview",
      mode: "Offline",
      status: "FACULTY_APPROVED",
      assignedAlumni: "Meena S",
      company: "Infosys",
      sessionDate: null,
      sessionTime: null,
      requestedOn: "March 18, 2026",
    },
    {
      id: 3,
      area: "Career Guidance",
      mode: "Online",
      status: "SUBMITTED",
      assignedAlumni: null,
      company: null,
      sessionDate: null,
      sessionTime: null,
      requestedOn: "March 20, 2026",
    },
    {
      id: 4,
      area: "Technical Mentorship",
      mode: "Hybrid",
      status: "COMPLETED",
      assignedAlumni: "Karthik R",
      company: "Zoho",
      sessionDate: "March 10, 2026",
      sessionTime: "3:00 PM - 4:30 PM",
      requestedOn: "March 1, 2026",
    },
  ]);

  const cancelRequest = (id) => {
    const updated = mentorships.filter((item) => item.id !== id);
    setMentorships(updated);
  };

  const markCompleted = (id) => {
    const updated = mentorships.map((item) =>
      item.id === id ? { ...item, status: "COMPLETED" } : item
    );
    setMentorships(updated);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "SUBMITTED":
        return "#F59E0B";
      case "FACULTY_APPROVED":
        return "#3B82F6";
      case "ALUMNI_ACCEPTED":
        return "#10B981";
      case "COMPLETED":
        return "#6B7280";
      case "REJECTED_BY_FACULTY":
      case "ALUMNI_REJECTED":
        return "#EF4444";
      default:
        return "#6B7280";
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case "SUBMITTED":
        return "Pending Review";
      case "FACULTY_APPROVED":
        return "Approved";
      case "ALUMNI_ACCEPTED":
        return "Scheduled";
      case "COMPLETED":
        return "Completed";
      case "REJECTED_BY_FACULTY":
      case "ALUMNI_REJECTED":
        return "Rejected";
      default:
        return status;
    }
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

        <main style={{ flex: 1, padding: "40px" }}>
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
              My Mentorship Sessions
            </h1>
            <p
              style={{
                color: colors.textLight,
                marginTop: "10px",
                fontSize: "15px",
                lineHeight: "1.6",
              }}
            >
              Track your mentorship requests and manage upcoming sessions with alumni mentors.
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "18px",
              marginBottom: "32px",
            }}
          >
            {[
              { value: mentorships.length, label: "Total Requests", color: "#3B82F6" },
              { value: mentorships.filter(m => m.status === "SUBMITTED").length, label: "Pending", color: "#F59E0B" },
              { value: mentorships.filter(m => m.status === "ALUMNI_ACCEPTED").length, label: "Scheduled", color: "#10B981" },
              { value: mentorships.filter(m => m.status === "COMPLETED").length, label: "Completed", color: "#6B7280" },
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
            All Mentorship Requests
          </h2>

        <div style={{ display: "grid", gap: "20px" }}>
          {mentorships.map((item) => (
            <div
              key={item.id}
              style={{
                background: colors.card,
                padding: "24px",
                borderRadius: "14px",
                border: `1px solid ${colors.border}`,
                boxShadow: "0 6px 20px rgba(6,30,41,0.06)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "16px" }}>
                <div>
                  <h3 style={{ margin: 0, color: colors.primary, fontSize: "18px" }}>{item.area}</h3>
                  <p style={{ fontSize: "13px", color: colors.textLight, margin: "4px 0" }}>
                    Requested on: {item.requestedOn}
                  </p>
                </div>
                <span
                  style={{
                    padding: "6px 14px",
                    borderRadius: "8px",
                    fontSize: "12px",
                    fontWeight: "600",
                    backgroundColor: getStatusColor(item.status) + "20",
                    color: getStatusColor(item.status),
                  }}
                >
                  {getStatusLabel(item.status)}
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px", marginBottom: "16px" }}>
                <div>
                  <p style={{ fontSize: "13px", color: colors.textLight, margin: "4px 0" }}>Mode</p>
                  <p style={{ fontSize: "14px", fontWeight: "600", color: colors.primary, margin: 0 }}>{item.mode}</p>
                </div>

                {item.assignedAlumni && (
                  <div>
                    <p style={{ fontSize: "13px", color: colors.textLight, margin: "4px 0" }}>Mentor</p>
                    <p style={{ fontSize: "14px", fontWeight: "600", color: colors.primary, margin: 0 }}>{item.assignedAlumni}</p>
                    {item.company && <p style={{ fontSize: "12px", color: colors.textLight, margin: 0 }}>{item.company}</p>}
                  </div>
                )}

                {item.sessionDate && (
                  <>
                    <div>
                      <p style={{ fontSize: "13px", color: colors.textLight, margin: "4px 0" }}>Session Date</p>
                      <p style={{ fontSize: "14px", fontWeight: "600", color: colors.primary, margin: 0 }}>📅 {item.sessionDate}</p>
                    </div>
                    <div>
                      <p style={{ fontSize: "13px", color: colors.textLight, margin: "4px 0" }}>Time</p>
                      <p style={{ fontSize: "14px", fontWeight: "600", color: colors.primary, margin: 0 }}>🕐 {item.sessionTime}</p>
                    </div>
                  </>
                )}
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                {item.status === "SUBMITTED" && (
                  <button
                    onClick={() => cancelRequest(item.id)}
                    style={{
                      padding: "8px 16px",
                      backgroundColor: "#EF4444",
                      color: "#fff",
                      border: "none",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: "600",
                    }}
                  >
                    Cancel Request
                  </button>
                )}

                {item.status === "ALUMNI_ACCEPTED" && (
                  <button
                    onClick={() => markCompleted(item.id)}
                    style={{
                      padding: "8px 16px",
                      backgroundColor: colors.secondary,
                      color: "#fff",
                      border: "none",
                      borderRadius: "8px",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: "600",
                    }}
                  >
                    Mark as Completed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {mentorships.length === 0 && (
          <p style={{ marginTop: "20px", color: colors.textLight }}>
            No mentorship requests found.
          </p>
        )}
      </main>
      </div>
    </div>
  );
};

export default MyMentorship;