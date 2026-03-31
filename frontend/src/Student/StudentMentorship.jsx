import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StudentHeader from "./StudentHeader";

const StudentMentorship = () => {
  const navigate = useNavigate();
  const stored = JSON.parse(localStorage.getItem("user") || "{}");

  const colors = {
    primary: "#041822", secondary: "#1D546D", accent: "#5F9598",
    background: "#F3F4F4", card: "#FFFFFF", border: "#E5E7EB", textLight: "#6B7280",
  };

  const [student, setStudent] = useState(stored);
  const [formData, setFormData] = useState({ topic: "", skillsNeeded: "", message: "" });
  const [showDialog, setShowDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const hasMentor = !!student.mentorId;

  useEffect(() => {
    if (!stored.id) return;
    fetch(`http://localhost:8080/api/student/${stored.id}`)
      .then((r) => r.ok ? r.json() : null)
      .then((d) => { if (d) setStudent(d); })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.topic.trim() || !formData.message.trim()) return;
    if (!hasMentor) { setError("No mentor assigned. Contact admin."); return; }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("http://localhost:8080/api/mentorship/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.id,
          studentName: student.name || "Student",
          studentDepartment: student.department || "",
          facultyId: student.mentorId,
          topic: formData.topic,
          skillsNeeded: formData.skillsNeeded,
          message: formData.message,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      const created = await res.json();
      setFormData({ topic: "", skillsNeeded: "", message: "" });
      setShowDialog(true);
    } catch (err) {
      setError(err.message || "Failed to submit request.");
    }
    setSubmitting(false);
  };

  const inputStyle = { width: "100%", padding: "10px 14px", borderRadius: "8px", border: `1px solid ${colors.border}`, fontSize: "14px", boxSizing: "border-box", marginTop: "6px", outline: "none" };

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: colors.background, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <StudentHeader />
      <div style={{ background: "#fff", borderBottom: `1px solid ${colors.border}`, padding: "14px 40px", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: colors.primary }}>Mentorship Portal</span>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
        <span style={{ fontSize: 12, color: colors.textLight }}>Submit a request and get connected with a suitable alumni mentor</span>
      </div>
      <main style={{ flex: 1, padding: "40px" }}>

        {!hasMentor && (
          <div style={{ background: "#FEF3C7", border: "1px solid #F59E0B", borderRadius: "10px", padding: "16px 20px", marginBottom: "28px", color: "#92400E", fontSize: "14px", fontWeight: 500 }}>
            ⚠️ You don't have an assigned mentor yet. Please contact your admin to get a mentor assigned before submitting a request.
          </div>
        )}

        {/* SEND REQUEST */}
        <div style={{ background: colors.card, padding: "25px", borderRadius: "12px", marginBottom: "40px", border: `1px solid ${colors.border}`, boxShadow: "0 8px 22px rgba(6,30,41,0.08)" }}>
          <h3 style={{ marginBottom: "15px", color: colors.secondary }}>Send New Request</h3>
          {error && <p style={{ color: "#EF4444", fontSize: "13px", marginBottom: "10px" }}>⚠️ {error}</p>}
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: "15px" }}>
              <label style={{ fontWeight: 600, fontSize: "14px", color: colors.primary }}>Topic / Area of Mentorship</label>
              <input type="text" value={formData.topic} onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                placeholder="e.g. Career Guidance, Resume Review, Mock Interview" style={inputStyle} required />
            </div>
            <div style={{ marginBottom: "15px" }}>
              <label style={{ fontWeight: 600, fontSize: "14px", color: colors.primary }}>Skills / Domain Needed <span style={{ fontWeight: 400, color: colors.textLight }}>(optional)</span></label>
              <input type="text" value={formData.skillsNeeded} onChange={(e) => setFormData({ ...formData, skillsNeeded: e.target.value })}
                placeholder="e.g. Python, Machine Learning, Cloud" style={inputStyle} />
            </div>
            <div style={{ marginBottom: "15px" }}>
              <label style={{ fontWeight: 600, fontSize: "14px", color: colors.primary }}>Message</label>
              <textarea value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                rows="3" placeholder="Describe what you need help with..." style={{ ...inputStyle, resize: "vertical" }} required />
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
              <button type="submit" disabled={submitting || !hasMentor}
                style={{ padding: "10px 24px", backgroundColor: submitting ? "#9CA3AF" : colors.secondary, color: "#fff", border: "none", borderRadius: "8px", cursor: submitting ? "not-allowed" : "pointer", fontWeight: "600", fontSize: "14px" }}>
                {submitting ? "Submitting..." : "Submit Request"}
              </button>
              <button type="button" onClick={() => navigate("/my-mentorship")}
                style={{ padding: "10px 24px", backgroundColor: "#fff", color: colors.secondary, border: `1px solid ${colors.secondary}`, borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "14px" }}>
                Track My Requests
              </button>
            </div>
          </form>
        </div>
      </main>

      {showDialog && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", padding: "30px", borderRadius: "12px", width: "350px", textAlign: "center" }}>
            <h3 style={{ color: colors.secondary }}>Request Submitted 🎉</h3>
            <p style={{ fontSize: "14px", marginTop: "10px" }}>Your request has been sent to faculty for review. You'll be notified once a mentor is assigned.</p>
            <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
              <button onClick={() => setShowDialog(false)}
                style={{ flex: 1, padding: "8px", backgroundColor: "#E5E7EB", border: "none", borderRadius: "8px", cursor: "pointer" }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentMentorship;
