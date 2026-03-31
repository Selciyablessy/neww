import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import StudentHeader from "./StudentHeader";

const BADGE_CATEGORIES = [
  { key: "mentorship", icon: "🎓", color: "#1D546D", bg: "#E8F4F8", countKey: "mentorCount",
    tiers: [{ name: "Mentor Starter", min: 1, max: 4 }, { name: "Mentor Pro", min: 5, max: 14 }, { name: "Mentor Legend", min: 15, max: Infinity }] },
  { key: "workshop", icon: "🎤", color: "#8B5CF6", bg: "#F5F3FF", countKey: "workshopCount",
    tiers: [{ name: "Workshop Contributor", min: 1, max: 2 }, { name: "Workshop Leader", min: 3, max: 6 }, { name: "Workshop Master", min: 7, max: Infinity }] },
  { key: "internship", icon: "💼", color: "#10B981", bg: "#ECFDF5", countKey: "internshipCount",
    tiers: [{ name: "Opportunity Sharer", min: 1, max: 2 }, { name: "Career Supporter", min: 3, max: 6 }, { name: "Placement Hero", min: 7, max: Infinity }] },
];

const getEarnedBadges = (counts) =>
  BADGE_CATEGORIES.flatMap(cat =>
    cat.tiers.filter(t => (counts[cat.countKey] || 0) >= t.min)
      .map(t => ({ ...t, icon: cat.icon, color: cat.color, bg: cat.bg }))
  );

const AlumniProfileStudent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [alum, setAlum] = useState(null);
  const [career, setCareer] = useState([]);
  const [loading, setLoading] = useState(true);
  const [badgeCounts, setBadgeCounts] = useState({ mentorCount: 0, workshopCount: 0, internshipCount: 0 });

  useEffect(() => {
    Promise.all([
      fetch(`http://localhost:8080/api/alumni/${id}`).then(r => r.ok ? r.json() : null),
      fetch(`http://localhost:8080/api/career/alumni/${id}`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/mentorship/alumni/${id}/status/Accepted`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/mentorship/alumni/${id}/status/Completed`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/workshops/alumni/${id}`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/jobs/alumni/${id}`).then(r => r.ok ? r.json() : []),
    ]).then(([alumniData, careerData, accepted, completed, workshops, jobs]) => {
      setAlum(alumniData?.id ? alumniData : null);
      setCareer(Array.isArray(careerData) ? careerData : []);
      setBadgeCounts({
        mentorCount:     (Array.isArray(accepted) ? accepted.length : 0) + (Array.isArray(completed) ? completed.length : 0),
        workshopCount:   Array.isArray(workshops) ? workshops.filter(w => w.alumniStatus === "Accepted").length : 0,
        internshipCount: Array.isArray(jobs) ? jobs.filter(j => j.type === "Internship").length : 0,
      });
    }).catch(() => setAlum(null)).finally(() => setLoading(false));
  }, [id]);

  const C = {
    primary: "#041822", secondary: "#1D546D", accent: "#5F9598",
    bg: "#F4F7FA", card: "#FFFFFF", border: "#E5E7EB", textLight: "#6B7280",
  };

  const card = { background: C.card, borderRadius: 16, border: `1px solid ${C.border}`, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" };

  return (
    <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", background: C.bg, minHeight: "100vh" }}>
      <StudentHeader />

      {/* Page Header */}
      <div style={{ background: C.card, borderBottom: `1px solid ${C.border}`, padding: "14px 32px", display: "flex", alignItems: "center", gap: 10 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        <span style={{ fontSize: 15, fontWeight: 700, color: C.primary }}>Alumni Profile</span>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
        <span style={{ fontSize: 12, color: C.textLight }}>{alum ? alum.name : "View alumni details, career timeline and skills"}</span>
        <button onClick={() => navigate("/alumni-list")}
          style={{ marginLeft: "auto", padding: "6px 16px", borderRadius: 8, border: `1px solid ${C.border}`, background: C.card, color: C.secondary, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
          ← Back
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "80px 0", color: C.textLight }}>Loading profile...</div>
      ) : !alum ? (
        <div style={{ textAlign: "center", padding: "80px 0", color: C.textLight, fontSize: 16 }}>Alumni not found.</div>
      ) : (
        <div style={{ maxWidth: 1100, margin: "32px auto", padding: "0 24px 48px", display: "grid", gridTemplateColumns: "300px 1fr", gap: 24, alignItems: "start" }}>

          {/* ── LEFT COLUMN ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>

            {/* Profile Card */}
            <div style={{ ...card, overflow: "hidden" }}>
              {/* Cover */}
              <div style={{ height: 90, background: "linear-gradient(135deg, #041822, #1D546D)" }} />
              <div style={{ padding: "0 20px 20px" }}>
                {/* Avatar */}
                <div style={{ width: 72, height: 72, borderRadius: "50%", background: "linear-gradient(135deg, #1D546D, #5F9598)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, marginTop: -36, border: "4px solid #fff", boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}>
                  {alum.name?.charAt(0).toUpperCase()}
                </div>
                <h2 style={{ margin: "12px 0 4px", fontSize: 18, fontWeight: 800, color: C.primary }}>{alum.name}</h2>
                {alum.jobTitle && <p style={{ margin: "0 0 6px", fontSize: 13, color: C.secondary, fontWeight: 600 }}>{alum.jobTitle}</p>}
                <p style={{ margin: 0, fontSize: 12, color: C.textLight }}>{alum.department || "—"}{alum.batch ? ` · Batch ${alum.batch}` : ""}</p>

                {/* Status badge */}
                <div style={{ marginTop: 12, display: "inline-flex", alignItems: "center", gap: 5, background: "#DCFCE7", color: "#16A34A", fontSize: 11, fontWeight: 700, padding: "4px 12px", borderRadius: 20, border: "1px solid #BBF7D0" }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                  Verified Alumni
                </div>
              </div>
            </div>

            {/* Contact Card */}
            <div style={{ ...card, padding: 20 }}>
              <p style={{ margin: "0 0 14px", fontSize: 12, fontWeight: 700, color: C.primary, textTransform: "uppercase", letterSpacing: "0.6px" }}>Contact Info</p>
              {[
                { icon: "📧", label: "Email", value: alum.email },
                { icon: "📞", label: "Phone", value: alum.phone },
                { icon: "🏢", label: "Department", value: alum.department },
                { icon: "🎓", label: "Batch", value: alum.batch },
              ].map(({ icon, label, value }) => value ? (
                <div key={label} style={{ display: "flex", gap: 10, marginBottom: 12, alignItems: "flex-start" }}>
                  <span style={{ fontSize: 14, flexShrink: 0 }}>{icon}</span>
                  <div>
                    <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.4px" }}>{label}</p>
                    <p style={{ margin: "2px 0 0", fontSize: 13, color: C.primary, wordBreak: "break-all" }}>{value}</p>
                  </div>
                </div>
              ) : null)}
              {alum.linkedin && (
                <a href={alum.linkedin} target="_blank" rel="noreferrer"
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 4, fontSize: 13, color: C.secondary, fontWeight: 600, textDecoration: "none", background: "#E8F4F8", padding: "6px 14px", borderRadius: 8 }}>
                  🔗 LinkedIn Profile
                </a>
              )}
            </div>

            {/* Skills Card */}
            {alum.skills && (
              <div style={{ ...card, padding: 20 }}>
                <p style={{ margin: "0 0 12px", fontSize: 12, fontWeight: 700, color: C.primary, textTransform: "uppercase", letterSpacing: "0.6px" }}>Skills</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {alum.skills.split(",").map(s => s.trim()).filter(Boolean).map(skill => (
                    <span key={skill} style={{ background: "#E8F4F5", color: C.secondary, padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 500 }}>{skill}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── RIGHT COLUMN ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>

            {/* About */}
            <div style={{ ...card, padding: 24 }}>
              <p style={{ margin: "0 0 12px", fontSize: 12, fontWeight: 700, color: C.primary, textTransform: "uppercase", letterSpacing: "0.6px" }}>About</p>
              <p style={{ margin: 0, fontSize: 14, color: "#374151", lineHeight: 1.8 }}>
                {alum.about || "No bio added yet."}
              </p>
            </div>

            {/* Badges */}
            {(() => {
              const earned = getEarnedBadges(badgeCounts);
              if (earned.length === 0) return null;
              return (
                <div style={{ ...card, padding: 24 }}>
                  <p style={{ margin: "0 0 14px", fontSize: 12, fontWeight: 700, color: C.primary, textTransform: "uppercase", letterSpacing: "0.6px" }}>🏅 Badges Earned</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                    {earned.map((badge, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, background: badge.bg, border: `1px solid ${badge.color}30`, borderRadius: 12, padding: "8px 14px" }}>
                        <span style={{ fontSize: 22 }}>{badge.icon}</span>
                        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: badge.color }}>{badge.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Stats row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
              {[
                { label: "Department", value: alum.department || "—", color: "#3B82F6", bg: "#EFF6FF" },
                { label: "Batch Year", value: alum.batch || "—", color: "#10B981", bg: "#ECFDF5" },
                { label: "Career Entries", value: career.length, color: "#8B5CF6", bg: "#F5F3FF" },
              ].map(s => (
                <div key={s.label} style={{ background: s.bg, borderRadius: 14, padding: "16px 18px", border: `1px solid ${s.color}20` }}>
                  <p style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</p>
                  <p style={{ margin: 0, fontSize: 12, color: C.textLight, fontWeight: 600 }}>{s.label}</p>
                </div>
              ))}
            </div>

            {/* Career Timeline */}
            <div style={{ ...card, padding: 24 }}>
              <p style={{ margin: "0 0 20px", fontSize: 12, fontWeight: 700, color: C.primary, textTransform: "uppercase", letterSpacing: "0.6px" }}>Career Timeline</p>
              {career.length === 0 ? (
                <p style={{ color: C.textLight, fontSize: 13 }}>No career entries added yet.</p>
              ) : (
                <div style={{ position: "relative" }}>
                  {/* vertical line */}
                  <div style={{ position: "absolute", left: 15, top: 0, bottom: 0, width: 2, background: "linear-gradient(180deg, #1D546D, #E5E7EB)" }} />
                  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    {career.map((entry, i) => (
                      <div key={entry.id} style={{ display: "flex", gap: 20, position: "relative" }}>
                        {/* dot */}
                        <div style={{ width: 32, height: 32, borderRadius: "50%", background: i === 0 ? C.secondary : "#E8F4F8", border: `3px solid ${i === 0 ? C.secondary : C.border}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, zIndex: 1 }}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={i === 0 ? "#fff" : C.secondary} strokeWidth="2.5"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>
                        </div>
                        <div style={{ flex: 1, background: C.bg, borderRadius: 12, padding: "14px 16px", border: `1px solid ${C.border}` }}>
                          <p style={{ margin: "0 0 2px", fontWeight: 700, fontSize: 14, color: C.primary }}>{entry.title}</p>
                          <p style={{ margin: "0 0 4px", fontSize: 13, color: C.secondary, fontWeight: 600 }}>{entry.organization}</p>
                          <p style={{ margin: "0 0 6px", fontSize: 11, color: C.textLight, fontWeight: 600 }}>
                            {entry.startDate} — {entry.endDate || "Present"}
                          </p>
                          {entry.description && <p style={{ margin: 0, fontSize: 13, color: "#374151", lineHeight: 1.6 }}>{entry.description}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlumniProfileStudent;
