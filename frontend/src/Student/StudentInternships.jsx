import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import StudentHeader from "./StudentHeader";
import { addNotification } from "./useNotifications";

const StudentInternships = () => {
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
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0 24px",
  };

  // 🔹 Dummy Internship Data (Later fetch from backend)
  const [internships, setInternships] = useState([
    {
      id: 1,
      company: "TCS",
      role: "Frontend Developer Intern",
      duration: "3 Months",
      location: "Chennai",
      stipend: "₹15,000/month",
      type: "Full-time",
      skills: ["React", "JavaScript", "CSS"],
      postedBy: "Arun Kumar",
      deadline: "March 30, 2026",
      applied: false,
      status: null,
    },
    {
      id: 2,
      company: "Infosys",
      role: "Cloud Intern",
      duration: "6 Months",
      location: "Bangalore",
      stipend: "₹20,000/month",
      type: "Remote",
      skills: ["AWS", "Docker", "DevOps"],
      postedBy: "Meena S",
      deadline: "April 15, 2026",
      applied: true,
      status: "SHORTLISTED",
    },
    {
      id: 3,
      company: "Zoho",
      role: "Backend Developer Intern",
      duration: "4 Months",
      location: "Chennai",
      stipend: "₹18,000/month",
      type: "Hybrid",
      skills: ["Node.js", "MongoDB", "Express"],
      postedBy: "Karthik R",
      deadline: "April 5, 2026",
      applied: false,
      status: null,
    },
  ]);

  const student = JSON.parse(localStorage.getItem("user") || "{}");

  const handleApply = (id) => {
    const job = internships.find((j) => j.id === id);
    const updated = internships.map((j) =>
      j.id === id ? { ...j, applied: true, status: "APPLIED" } : j
    );
    setInternships(updated);
    addNotification(student.id, {
      title: "Internship Application Submitted",
      message: `Your application for "${job?.role}" at ${job?.company} has been submitted successfully. Deadline: ${job?.deadline}.`,
      type: "internship",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "APPLIED":
        return "#3B82F6";
      case "SHORTLISTED":
        return "#10B981";
      case "REJECTED":
        return "#EF4444";
      case "SELECTED":
        return "#059669";
      default:
        return "#6B7280";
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
              Internship Opportunities
            </h1>
            <p
              style={{
                color: colors.textLight,
                marginTop: "10px",
                fontSize: "15px",
                lineHeight: "1.6",
              }}
            >
              Explore internship opportunities posted by alumni. Apply directly and track your application status.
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
              { value: internships.length, label: "Total Opportunities", color: "#3B82F6" },
              { value: internships.filter(i => i.applied).length, label: "Applied", color: "#F59E0B" },
              { value: internships.filter(i => i.status === "SHORTLISTED").length, label: "Shortlisted", color: "#10B981" },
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
            Available Internships
          </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
            gap: "20px",
          }}
        >
          {internships.map((job) => (
            <div
              key={job.id}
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
                <div>
                  <h3 style={{ margin: 0, color: colors.primary, fontSize: "18px" }}>{job.role}</h3>
                  <p style={{ fontSize: "15px", color: colors.secondary, fontWeight: "600", margin: "4px 0" }}>
                    {job.company}
                  </p>
                </div>
                <span
                  style={{
                    padding: "4px 10px",
                    background: job.type === "Remote" ? "#DBEAFE" : job.type === "Hybrid" ? "#FEF3C7" : "#DCFCE7",
                    color: job.type === "Remote" ? "#1E40AF" : job.type === "Hybrid" ? "#92400E" : "#166534",
                    borderRadius: "6px",
                    fontSize: "11px",
                    fontWeight: "600",
                  }}
                >
                  {job.type}
                </span>
              </div>

              <div style={{ marginBottom: "16px" }}>
                <p style={{ fontSize: "14px", color: colors.textLight, margin: "6px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                   {job.location}
                </p>
                <p style={{ fontSize: "14px", color: colors.textLight, margin: "6px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                   {job.duration}
                </p>
                <p style={{ fontSize: "14px", color: colors.textLight, margin: "6px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                   {job.stipend}
                </p>
                <p style={{ fontSize: "14px", color: colors.textLight, margin: "6px 0", display: "flex", alignItems: "center", gap: "8px" }}>
                   Deadline: {job.deadline}
                </p>
              </div>

              <div style={{ marginBottom: "16px" }}>
                <p style={{ fontSize: "13px", color: colors.textLight, marginBottom: "6px" }}>Required Skills:</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {job.skills.map((skill, idx) => (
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
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <p style={{ fontSize: "13px", color: colors.textLight, marginBottom: "16px" }}>
                Posted by: <strong>{job.postedBy}</strong>
              </p>

              {job.applied ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "10px",
                    backgroundColor: getStatusColor(job.status) + "20",
                    borderRadius: "8px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "13px",
                      fontWeight: "600",
                      color: getStatusColor(job.status),
                    }}
                  >
                    ✓ {job.status}
                  </span>
                </div>
              ) : (
                <button
                  onClick={() => handleApply(job.id)}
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
                  Apply Now
                </button>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default StudentInternships;