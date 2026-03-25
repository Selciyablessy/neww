import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import StudentHeader from "./StudentHeader";

const AlumniProfileStudent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [alum, setAlum] = useState(null);
  const [career, setCareer] = useState([]);
  const [loading, setLoading] = useState(true);

  const colors = {
    primary: "#041822",
    secondary: "#1D546D",
    accent: "#5F9598",
    background: "#F3F4F4",
    card: "#FFFFFF",
    border: "#E5E7EB",
    textLight: "#6B7280",
  };

  useEffect(() => {
    Promise.all([
      fetch(`http://localhost:8080/api/alumni/${id}`).then((r) => r.ok ? r.json() : null),
      fetch(`http://localhost:8080/api/career/alumni/${id}`).then((r) => r.ok ? r.json() : []),
    ])
      .then(([alumniData, careerData]) => {
        setAlum(alumniData?.id ? alumniData : null);
        setCareer(Array.isArray(careerData) ? careerData : []);
      })
      .catch(() => setAlum(null))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: colors.background, minHeight: "100vh" }}>
      <StudentHeader notificationCount={0} />

      <main style={{ maxWidth: "860px", margin: "0 auto", padding: "40px 24px" }}>
        <button onClick={() => navigate("/alumni-list")}
          style={{ marginBottom: "20px", background: "transparent", border: `1px solid ${colors.border}`, padding: "7px 16px", borderRadius: "8px", cursor: "pointer", fontSize: "13px", color: colors.secondary, fontWeight: 600 }}>
          ← Back to Alumni List
        </button>

        {loading ? (
          <p style={{ color: colors.textLight }}>Loading profile...</p>
        ) : !alum ? (
          <p style={{ color: colors.textLight, textAlign: "center", marginTop: "60px", fontSize: "16px" }}>Alumni not found.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

            {/* Profile Card */}
            <div style={{ background: colors.card, borderRadius: "12px", border: `1px solid ${colors.border}`, overflow: "hidden", boxShadow: "0 4px 16px rgba(6,30,41,0.07)" }}>
              <div style={{ height: "80px", background: "linear-gradient(135deg, #041822, #1D546D)" }} />
              <div style={{ padding: "0 28px 24px" }}>
                <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: "#1D546D", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "26px", fontWeight: 700, marginTop: "-32px", border: "3px solid #fff" }}>
                  {alum.name?.charAt(0).toUpperCase()}
                </div>
                <h2 style={{ color: colors.primary, margin: "10px 0 4px" }}>{alum.name}</h2>
                {alum.jobTitle && <p style={{ color: colors.secondary, fontWeight: 600, margin: "0 0 6px", fontSize: "14px" }}>{alum.jobTitle}</p>}
                <p style={{ color: colors.textLight, fontSize: "13px", margin: 0 }}>
                  {alum.department || "—"}{alum.batch ? ` • Batch ${alum.batch}` : ""}
                </p>

                {/* Skills */}
                {alum.skills && (
                  <div style={{ marginTop: "14px", display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {alum.skills.split(",").map(s => s.trim()).filter(Boolean).map((skill) => (
                      <span key={skill} style={{ background: "#E8F4F5", color: "#1D546D", padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: 500 }}>{skill}</span>
                    ))}
                  </div>
                )}

                {alum.linkedin && (
                  <a href={alum.linkedin} target="_blank" rel="noreferrer"
                    style={{ display: "inline-block", marginTop: "12px", fontSize: "13px", color: "#1D546D", fontWeight: 600, textDecoration: "none" }}>
                    🔗 LinkedIn Profile
                  </a>
                )}
              </div>
            </div>

            {/* About */}
            {alum.about && (
              <div style={{ background: colors.card, borderRadius: "12px", border: `1px solid ${colors.border}`, padding: "20px 24px" }}>
                <h4 style={{ color: colors.primary, margin: "0 0 10px", fontSize: "14px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>About</h4>
                <p style={{ color: "#374151", fontSize: "14px", lineHeight: 1.7, margin: 0 }}>{alum.about}</p>
              </div>
            )}

            {/* Career Timeline */}
            <div style={{ background: colors.card, borderRadius: "12px", border: `1px solid ${colors.border}`, padding: "20px 24px" }}>
              <h4 style={{ color: colors.primary, margin: "0 0 16px", fontSize: "14px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>Career Timeline</h4>
              {career.length === 0 ? (
                <p style={{ color: colors.textLight, fontSize: "13px" }}>No career entries added yet.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  {career.map((entry) => (
                    <div key={entry.id} style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}>
                      <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#1D546D", marginTop: "5px", flexShrink: 0 }} />
                      <div>
                        <p style={{ margin: 0, fontWeight: 600, fontSize: "14px", color: colors.primary }}>{entry.title}</p>
                        <p style={{ margin: "2px 0", fontSize: "13px", color: colors.secondary }}>{entry.organization}</p>
                        <p style={{ margin: "2px 0", fontSize: "12px", color: colors.textLight }}>{entry.startDate} — {entry.endDate || "Present"}</p>
                        {entry.description && <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#374151" }}>{entry.description}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}
      </main>
    </div>
  );
};

export default AlumniProfileStudent;
