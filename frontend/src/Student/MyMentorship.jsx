import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StudentHeader from "./StudentHeader";

const MyMentorship = () => {
  const navigate = useNavigate();
  const student = JSON.parse(localStorage.getItem("user") || "{}");

  const colors = {
    primary: "#041822", secondary: "#1D546D", accent: "#5F9598",
    background: "#F3F4F4", card: "#FFFFFF", border: "#E5E7EB", textLight: "#6B7280",
  };

  const [mentorships, setMentorships] = useState([]);
  const [alumniMap, setAlumniMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [scheduledSessions, setScheduledSessions] = useState([]);

  useEffect(() => {
    if (!student.id) { setLoading(false); return; }
    Promise.all([
      fetch(`http://localhost:8080/api/mentorship/student/${student.id}`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/mentorship-sessions/student/${student.id}`).then(r => r.ok ? r.json() : []),
    ]).then(([reqs, sessions]) => {
      const list = Array.isArray(reqs) ? reqs : [];
      setMentorships(list);
      setScheduledSessions(Array.isArray(sessions) ? sessions : []);
      // Fetch alumni info for accepted requests
      const alumniIds = [...new Set(list.filter(r => r.alumniId && r.status === "Accepted").map(r => r.alumniId))];
      return Promise.all(alumniIds.map(id =>
        fetch(`http://localhost:8080/api/alumni/${id}`).then(r => r.ok ? r.json() : null)
      ));
    }).then(alumniList => {
      const map = {};
      alumniList.forEach(a => { if (a) map[a.id] = a; });
      setAlumniMap(map);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const statusColor = (s) => ({ PendingFaculty: "#F59E0B", PendingAlumni: "#3B82F6", Accepted: "#10B981", RejectedByAlumni: "#EF4444", Completed: "#6B7280" }[s] || "#6B7280");
  const statusLabel = (s) => ({ PendingFaculty: "Waiting for Faculty", PendingAlumni: "Forwarded to Alumni", Accepted: "Mentor Assigned ✓", RejectedByAlumni: "Alumni Unavailable", Completed: "Completed" }[s] || s);

  const card = { background: colors.card, borderRadius: "12px", border: `1px solid ${colors.border}`, boxShadow: "0 4px 12px rgba(0,0,0,0.04)" };

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: colors.background, minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <StudentHeader />
      <main style={{ flex: 1, padding: "40px" }}>

        <div style={{ ...card, padding: "28px", marginBottom: "26px" }}>
          <h1 style={{ margin: 0, fontSize: "28px", color: colors.primary }}>My Mentorship Sessions</h1>
          <p style={{ color: colors.textLight, marginTop: "10px", fontSize: "15px", lineHeight: "1.6" }}>
            Track your mentorship requests and connect with your assigned alumni mentor.
          </p>
        </div>

        {/* STATS */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "18px", marginBottom: "32px" }}>
          {[
            { value: mentorships.length, label: "Total Requests", color: "#3B82F6" },
            { value: mentorships.filter(m => m.status === "PendingFaculty" || m.status === "PendingAlumni").length, label: "Pending", color: "#F59E0B" },
            { value: mentorships.filter(m => m.status === "Accepted").length, label: "Active Mentors", color: "#10B981" },
            { value: scheduledSessions.length, label: "Sessions Scheduled", color: "#8B5CF6" },
          ].map((stat, i) => (
            <div key={i} style={{ ...card, padding: "20px" }}>
              <h3 style={{ color: stat.color, fontSize: "32px", margin: 0 }}>{stat.value}</h3>
              <span style={{ color: colors.textLight, fontSize: "14px" }}>{stat.label}</span>
            </div>
          ))}
        </div>

        <h2 style={{ color: colors.primary, marginBottom: "16px", fontSize: "20px" }}>All Mentorship Requests</h2>

        {loading ? (
          <p style={{ color: colors.textLight }}>Loading...</p>
        ) : mentorships.length === 0 ? (
          <div style={{ ...card, padding: "40px", textAlign: "center" }}>
            <p style={{ color: colors.textLight, fontSize: "15px" }}>No mentorship requests yet.</p>
            <button onClick={() => navigate("/request-mentorship")}
              style={{ marginTop: "16px", padding: "10px 24px", background: colors.secondary, color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}>
              Send a Request
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gap: "16px" }}>
            {mentorships.map((item) => {
              const mentor = item.status === "Accepted" ? alumniMap[item.alumniId] : null;
              const sc = statusColor(item.status);
              return (
                <div key={item.id} style={{ ...card, padding: "24px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                    <div>
                      <h3 style={{ margin: 0, color: colors.primary, fontSize: "18px" }}>{item.topic || "Mentorship Request"}</h3>
                      <p style={{ fontSize: "13px", color: colors.textLight, margin: "4px 0 0" }}>
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ""}
                      </p>
                    </div>
                    <span style={{ padding: "6px 14px", borderRadius: "8px", fontSize: "12px", fontWeight: "600", background: sc + "20", color: sc }}>
                      {statusLabel(item.status)}
                    </span>
                  </div>

                  {item.message && (
                    <p style={{ fontSize: "14px", color: "#374151", margin: "0 0 14px", lineHeight: 1.6 }}>{item.message}</p>
                  )}

                  {/* MENTOR CARD — only when Accepted */}
                  {mentor && (
                    <div style={{ background: "#F0FDF4", border: "1px solid #BBF7D0", borderRadius: "10px", padding: "16px", marginBottom: "14px" }}>
                      <p style={{ margin: "0 0 4px", fontSize: "12px", color: "#16a34a", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>Your Assigned Mentor</p>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "8px" }}>
                        <div style={{ width: "44px", height: "44px", borderRadius: "50%", background: "#1D546D20", color: "#1D546D", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "18px", flexShrink: 0 }}>
                          {mentor.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p style={{ margin: 0, fontWeight: 700, color: colors.primary, fontSize: "15px" }}>{mentor.name}</p>
                          <p style={{ margin: 0, fontSize: "13px", color: colors.textLight }}>{mentor.jobTitle || "Alumni"} · {mentor.department}</p>
                          {mentor.skills && <p style={{ margin: "2px 0 0", fontSize: "12px", color: colors.accent }}>Skills: {mentor.skills}</p>}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: "10px", marginTop: "14px" }}>
                        <button
                          onClick={() => navigate(`/student-inbox?mentorId=${mentor.id}&mentorName=${encodeURIComponent(mentor.name)}`)}
                          style={{ padding: "8px 18px", background: colors.secondary, color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "13px" }}>
                          💬 Chat with Mentor
                        </button>

                      </div>
                    </div>
                  )}

                  {/* Scheduled sessions for this request */}
                  {scheduledSessions.filter(s => s.mentorshipRequestId === item.id).map(s => (
                    <div key={s.id} style={{ background: "#F5F3FF", border: "1px solid #DDD6FE", borderRadius: "8px", padding: "12px 16px", marginBottom: "8px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: s.notes ? "10px" : 0 }}>
                        <div>
                          <p style={{ margin: 0, fontWeight: 600, fontSize: "14px", color: "#5B21B6" }}>📅 {new Date(s.scheduledAt).toLocaleString()}</p>
                          {s.agenda && <p style={{ margin: "2px 0 0", fontSize: "13px", color: colors.textLight }}>{s.agenda}</p>}
                          {s.meetLink && <a href={s.meetLink} target="_blank" rel="noreferrer" style={{ fontSize: "12px", color: colors.secondary }}>Join Meeting →</a>}
                        </div>
                        <span style={{ fontSize: "12px", fontWeight: 600, color: s.status === "Scheduled" ? "#7C3AED" : "#16a34a", background: s.status === "Scheduled" ? "#EDE9FE" : "#DCFCE7", padding: "4px 10px", borderRadius: "20px", flexShrink: 0 }}>{s.status}</span>
                      </div>
                      {s.notes && (
                        <div style={{ background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: "6px", padding: "10px 12px" }}>
                          <p style={{ margin: "0 0 4px", fontSize: "11px", fontWeight: 700, color: "#92400E", textTransform: "uppercase", letterSpacing: "0.5px" }}>📝 Mentor Notes</p>
                          <p style={{ margin: 0, fontSize: "13px", color: "#374151", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{s.notes}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </main>


    </div>
  );
};

export default MyMentorship;
