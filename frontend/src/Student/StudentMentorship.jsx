import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import StudentHeader from "./StudentHeader";
import StudentSidebar from "./StudentSidebar";

const StudentMentorship = () => {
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

  // ================= FORM STATE =================
  const [formData, setFormData] = useState({
    area: "",
    mode: "",
    message: "",
  });

  // ================= SUCCESS DIALOG STATE =================
  const [showDialog, setShowDialog] = useState(false);

  // ================= DUMMY REQUEST DATA =================
  const [requests, setRequests] = useState([
    {
      id: 1,
      area: "Resume Review",
      mode: "Online",
      status: "FACULTY_APPROVED",
      assignedAlumni: "Arun Kumar",
    },
    {
      id: 2,
      area: "Mock Interview",
      mode: "Offline",
      status: "SUBMITTED",
      assignedAlumni: null,
    },
  ]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newRequest = {
      id: requests.length + 1,
      ...formData,
      status: "SUBMITTED",
      assignedAlumni: null,
    };

    setRequests([...requests, newRequest]);

    setFormData({
      area: "",
      mode: "",
      message: "",
    });

    setShowDialog(true); // Show success popup
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "SUBMITTED":
        return "#F59E0B";
      case "FACULTY_APPROVED":
        return "#3B82F6";
      case "ALUMNI_ACCEPTED":
        return "#10B981";
      case "REJECTED_BY_FACULTY":
      case "ALUMNI_REJECTED":
        return "#EF4444";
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

      <div style={{ display: "flex", flex: 1 }}>
        <StudentSidebar />

        <main style={{ flex: 1, padding: "40px" }}>
        <h2 style={{ color: colors.primary, marginBottom: "20px" }}>
          Mentorship Portal
        </h2>

        {/* ================= SEND REQUEST ================= */}
        <div
          style={{
            background: colors.card,
            padding: "25px",
            borderRadius: "12px",
            marginBottom: "40px",
            border: `1px solid ${colors.border}`,
            boxShadow: "0 8px 22px rgba(6,30,41,0.08)",
          }}
        >
          <h3 style={{ marginBottom: "15px", color: colors.secondary }}>
            Send New Request
          </h3>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "15px" }}>
              <label>Area of Mentorship</label>
              <select
                name="area"
                value={formData.area}
                onChange={handleChange}
                required
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "8px",
                  marginTop: "5px",
                }}
              >
                <option value="">Select Area</option>
                <option value="Career Guidance">Career Guidance</option>
                <option value="Resume Review">Resume Review</option>
                <option value="Mock Interview">Mock Interview</option>
                <option value="Technical Mentorship">
                  Technical Mentorship
                </option>
              </select>
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label>Preferred Mode</label>
              <select
                name="mode"
                value={formData.mode}
                onChange={handleChange}
                required
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "8px",
                  marginTop: "5px",
                }}
              >
                <option value="">Select Mode</option>
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
              </select>
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label>Message</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows="3"
                required
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "8px",
                  marginTop: "5px",
                }}
              />
            </div>

            <button
              type="submit"
              style={{
                padding: "10px 20px",
                backgroundColor: colors.secondary,
                color: "#fff",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              Submit Request
            </button>
          </form>
        </div>

        {/* ================= TRACK STATUS ================= */}
        <h3 style={{ marginBottom: "15px", color: colors.secondary }}>
          Track My Requests
        </h3>

        <div style={{ display: "grid", gap: "20px" }}>
          {requests.map((req) => (
            <div
              key={req.id}
              style={{
                background: colors.card,
                padding: "20px",
                borderRadius: "12px",
                border: `1px solid ${colors.border}`,
                boxShadow: "0 5px 18px rgba(6,30,41,0.05)",
              }}
            >
              <h4 style={{ marginBottom: "8px" }}>{req.area}</h4>

              <p style={{ fontSize: "14px", color: colors.textLight }}>
                Mode: {req.mode}
              </p>

              {req.assignedAlumni && (
                <p style={{ fontSize: "14px" }}>
                  Assigned Alumni: <strong>{req.assignedAlumni}</strong>
                </p>
              )}

              <span
                style={{
                  marginTop: "10px",
                  display: "inline-block",
                  padding: "6px 12px",
                  borderRadius: "20px",
                  fontSize: "12px",
                  fontWeight: "600",
                  backgroundColor: getStatusColor(req.status),
                  color: "#fff",
                }}
              >
                {req.status}
              </span>
            </div>
          ))}
        </div>
      </main>

      {/* ================= SUCCESS DIALOG ================= */}
      {showDialog && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "#fff",
              padding: "30px",
              borderRadius: "12px",
              width: "350px",
              textAlign: "center",
            }}
          >
            <h3 style={{ color: colors.secondary }}>
              Request Submitted Successfully 🎉
            </h3>

            <p style={{ fontSize: "14px", marginTop: "10px" }}>
              Your mentorship request has been sent to faculty for approval.
            </p>

            <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
              <button
                onClick={() => navigate("/my-mentorship")}
                style={{
                  flex: 1,
                  padding: "8px",
                  backgroundColor: colors.secondary,
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Track Request
              </button>

              <button
               onClick={() => {
    setShowDialog(false);
    navigate("/student-dashboard");
  }}
                
                style={{
                  flex: 1,
                  padding: "8px",
                  backgroundColor: "#E5E7EB",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default StudentMentorship;