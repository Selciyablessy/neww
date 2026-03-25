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
  const [requests, setRequests] = useState([]);
  const [showDialog, setShowDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const hasMentor = !!student.mentorId;

  useEffect(() => {
    if (!stored.id) return;
    // Fetch fresh student data to get latest mentorId
    fetch(`http://localhost:8080/api/student/${stored.id}`)
      .then((r) => r.ok ? r.json() : null)
      .then((d) => { if (d) setStudent(d); })
      .catch(() => {});
    fetch(`http://localhost:8080/api/mentorship/student/${stored.id}`)
      .then((r) => r.ok ? r.json() : [])
      .then((d) => setRequests(Array.isArray(d) ? d : []))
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
      setRequests((prev) => [created, ...prev]);
      setFormData({ topic: "", skillsNeeded: "", message: "" });
      setShowDialog(true);
    } catch (err) {
      setError(err.message || "Failed to submit request.");
    }
    setSubmitting(false);
  };

  const statusInfo = (s) => ({
    PendingFaculty: { label: "Waiting for Faculty Review", color: "#F59E0B" },
    PendingAlumni:  { label: "Forwarded to Alumni",       color: "#3B82F6" },
    Accepted:       { label: "Mentor Assigned ✓",          color: "#10B981" },
    RejectedByAlumni: { label: "Alumni Unavailable",      color: "#EF4444" },
    Completed:      { label: "Completed",                  color: "#6B7280" },
  }[s] || { label: s, color: "#6B7280" });

  const inputStyle = { width: "100%", padding: "10px 14px", borderRadius: "8px", border: `1px solid ${colors.border}`, fontSize: "14px", boxSizing: "border-box", marginTop: "6px", outline: "none" };

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: colors.background, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <StudentHeader />
      <main style={{ flex: 1, padding: "40px" }}>
        <h2 style={{ color: colors.primary, marginBottom: "6px" }}>Mentorship Portal</h2>
        <p style={{ color: colors.textLight, marginBottom: "28px", fontSize: "14px" }}>
          Submit a request — your assigned mentor (faculty) will review it and forward it to a suitable alumni mentor.
        </p>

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
            <button type="submit" disabled={submitting || !hasMentor}
              style={{ padding: "10px 24px", backgroundColor: submitting ? "#9CA3AF" : colors.secondary, color: "#fff", border: "none", borderRadius: "8px", cursor: submitting ? "not-allowed" : "pointer", fontWeight: "600", fontSize: "14px" }}>
              {submitting ? "Submitting..." : "Submit Request"}
            </button>
          </form>
        </div>

        {/* TRACK STATUS */}
        <h3 style={{ marginBottom: "15px", color: colors.secondary }}>Track My Requests</h3>
        {requests.length === 0 ? (
          <p style={{ color: colors.textLight }}>No mentorship requests yet.</p>
        ) : (
          <div style={{ display: "grid", gap: "16px" }}>
            {requests.map((req) => {
              const { label, color } = statusInfo(req.status);
              return (
                <div key={req.id} style={{ background: colors.card, padding: "20px", borderRadius: "12px", border: `1px solid ${colors.border}`, boxShadow: "0 5px 18px rgba(6,30,41,0.05)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <h4 style={{ margin: "0 0 4px", color: colors.primary }}>{req.topic}</h4>
                      <p style={{ fontSize: "13px", color: colors.textLight, margin: "0 0 4px" }}>{req.message}</p>
                      {req.skillsNeeded && <p style={{ fontSize: "12px", color: colors.accent, margin: 0 }}>Skills: {req.skillsNeeded}</p>}
                    </div>
                    <span style={{ padding: "5px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "600", background: color + "20", color, whiteSpace: "nowrap", marginLeft: "12px" }}>
                      {label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {showDialog && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div style={{ background: "#fff", padding: "30px", borderRadius: "12px", width: "350px", textAlign: "center" }}>
            <h3 style={{ color: colors.secondary }}>Request Submitted 🎉</h3>
            <p style={{ fontSize: "14px", marginTop: "10px" }}>Your request has been sent to faculty for review. You'll be notified once a mentor is assigned.</p>
            <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
              <button onClick={() => { setShowDialog(false); navigate("/my-mentorship"); }}
                style={{ flex: 1, padding: "8px", backgroundColor: colors.secondary, color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>
                Track Request
              </button>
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
