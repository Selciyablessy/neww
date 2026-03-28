import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import AlumniHeader from "./AlumniHeader";

const CATEGORIES = [
  {
    key: "mentorship", label: "Mentorship Badges", icon: "🎓", color: "#1D546D", bg: "#E8F4F8",
    countKey: "mentorCount", unit: "students mentored",
    tiers: [
      { name: "Mentor Starter", desc: "Helped 1–4 students",  min: 1,  max: 4 },
      { name: "Mentor Pro",     desc: "Helped 5–14 students", min: 5,  max: 14 },
      { name: "Mentor Legend",  desc: "Helped 15+ students",  min: 15, max: Infinity },
    ],
  },
  {
    key: "workshop", label: "Workshop Badges", icon: "🎤", color: "#8B5CF6", bg: "#F5F3FF",
    countKey: "workshopCount", unit: "workshops conducted",
    tiers: [
      { name: "Workshop Contributor", desc: "Conducted 1–2 workshops", min: 1, max: 2 },
      { name: "Workshop Leader",      desc: "Conducted 3–6 workshops", min: 3, max: 6 },
      { name: "Workshop Master",      desc: "Conducted 7+ workshops",  min: 7, max: Infinity },
    ],
  },
  {
    key: "internship", label: "Internship Badges", icon: "💼", color: "#10B981", bg: "#ECFDF5",
    countKey: "internshipCount", unit: "internships posted",
    tiers: [
      { name: "Opportunity Sharer", desc: "Posted 1–2 internships", min: 1, max: 2 },
      { name: "Career Supporter",   desc: "Posted 3–6 internships", min: 3, max: 6 },
      { name: "Placement Hero",     desc: "Posted 7+ internships",  min: 7, max: Infinity },
    ],
  },
];

const navItems = [
  { label: "Dashboard",   path: "/alumni-dashboard" },
  { label: "Profile",     path: "/alumni-profile" },
  { label: "Career",      path: "/alumni-career" },
  { label: "Mentorship",  path: "/alumni-mentorship" },
  { label: "Internships", path: "/alumni-internships" },
  { label: "Workshops",   path: "/alumni-workshops" },
  { label: "Posts",       path: "/alumni-post" },
  { label: "Directory",   path: "/directory" },
  { label: "Badges",      path: "/alumni-badges" },
  { label: "Inbox",       path: "/alumni-inbox" },
];

const Badges = () => {
  const navigate = useNavigate();
  const { colors } = useTheme();
  const [counts, setCounts] = useState({ mentorCount: 0, workshopCount: 0, internshipCount: 0, postsCount: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const alumniId = user?.id;

  useEffect(() => {
    if (!alumniId) { setError("Not logged in."); setLoading(false); return; }

    Promise.all([
      fetch(`http://localhost:8080/api/mentorship/alumni/${alumniId}/status/Accepted`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/mentorship/alumni/${alumniId}/status/Completed`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/workshops/alumni/${alumniId}`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/jobs/alumni/${alumniId}`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/alumni/${alumniId}/stats`).then(r => r.ok ? r.json() : { postsCount: 0 }).catch(() => ({ postsCount: 0 })),
    ]).then(([accepted, completed, workshops, jobs, stats]) => {
      setCounts({
        mentorCount:     (Array.isArray(accepted) ? accepted.length : 0) + (Array.isArray(completed) ? completed.length : 0),
        workshopCount:   Array.isArray(workshops) ? workshops.filter(w => w.alumniStatus === "Accepted").length : 0,
        internshipCount: Array.isArray(jobs) ? jobs.filter(j => j.type === "Internship").length : 0,
        postsCount:      stats?.postsCount || 0,
      });
      setLoading(false);
    }).catch(() => { setError("Failed to load badges."); setLoading(false); });
  }, [alumniId]);

  const getBadges = (cat) => {
    const count = counts[cat.countKey];
    return cat.tiers.map((tier) => ({
      ...tier,
      icon: cat.icon,
      earned: count >= tier.min,
      active: count >= tier.min && count <= tier.max,
    }));
  };

  const totalEarned = CATEGORIES.reduce((sum, cat) => sum + getBadges(cat).filter(b => b.earned).length, 0);
  const score = (counts.mentorCount * 20) + (counts.workshopCount * 15) + (counts.internshipCount * 10);

  const xp = (counts.workshopCount * 10) + (counts.mentorCount * 20) + (counts.postsCount * 5);
  const level = xp >= 150 ? "Champion" : xp >= 50 ? "Explorer" : "Beginner";
  const nextLevelThreshold = level === "Beginner" ? 50 : level === "Explorer" ? 150 : null;
  const xpToNext = nextLevelThreshold ? Math.max(0, nextLevelThreshold - xp) : 0;

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "'Segoe UI', sans-serif" }}>
      <AlumniHeader />

      {/* Body */}
      <div style={{ padding: "32px 40px" }}>

        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 400 }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 44, marginBottom: 12 }}>⏳</div>
              <p style={{ color: "#6B7280" }}>Loading your badges...</p>
            </div>
          </div>
        ) : error ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 400 }}>
            <p style={{ color: "#EF4444" }}>{error}</p>
          </div>
        ) : (
          <>
            {/* Page Title */}
            <div style={{ marginBottom: 28 }}>
              <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: colors.textPrimary }}>Achievements & Badges</h1>
              <p style={{ margin: "4px 0 0", color: colors.textSecondary, fontSize: 14 }}>Badges earned based on your real activity</p>
            </div>

            {/* Summary Row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 18, marginBottom: 32 }}>
              <div style={{ background: "linear-gradient(135deg, #0F1E2E, #1D546D)", borderRadius: 16, padding: "20px 22px", color: "#fff" }}>
                <p style={{ margin: "0 0 4px", fontSize: 11, color: "#93C5FD", fontWeight: 700, letterSpacing: 1 }}>BADGES EARNED</p>
                <p style={{ margin: 0, fontSize: 36, fontWeight: 800 }}>{totalEarned}<span style={{ fontSize: 16, color: "#94A3B8" }}>/{CATEGORIES.length * 3}</span></p>
              </div>
              <div style={{ background: colors.card, borderRadius: 16, padding: "20px 22px", border: `1px solid ${colors.border}` }}>
                <p style={{ margin: "0 0 4px", fontSize: 11, color: colors.textSecondary, fontWeight: 700, letterSpacing: 1 }}>XP</p>
                <p style={{ margin: "0 0 6px", fontSize: 32, fontWeight: 800, color: "#EAB308" }}>{xp}</p>
                <p style={{ margin: 0, fontSize: 12, color: colors.textSecondary }}>{level} {nextLevelThreshold ? `• ${xpToNext} XP to ${level === "Beginner" ? "Explorer" : "Champion"}` : "(Max)"}</p>
              </div>
              {CATEGORIES.map(cat => (
                <div key={cat.key} style={{ background: colors.card, borderRadius: 16, padding: "20px 22px", border: `1px solid ${colors.border}` }}>
                  <p style={{ margin: "0 0 4px", fontSize: 11, color: colors.textSecondary, fontWeight: 700, letterSpacing: 1 }}>{cat.icon} {cat.label.toUpperCase()}</p>
                  <p style={{ margin: "0 0 2px", fontSize: 32, fontWeight: 800, color: cat.color }}>{counts[cat.countKey]}</p>
                  <p style={{ margin: 0, fontSize: 12, color: colors.textSecondary }}>{cat.unit}</p>
                </div>
              ))}
            </div>

            {/* Badge Categories */}
            {CATEGORIES.map(cat => (
              <div key={cat.key} style={{ marginBottom: 32 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                  <div style={{ width: 38, height: 38, borderRadius: 10, background: cat.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{cat.icon}</div>
                  <div>
                    <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: colors.textPrimary }}>{cat.label}</h2>
                    <p style={{ margin: 0, fontSize: 12, color: colors.textSecondary }}>{counts[cat.countKey]} {cat.unit}</p>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
                  {getBadges(cat).map((badge, i) => (
                    <div key={i} style={{
                      background: badge.earned ? colors.card : colors.bg,
                      borderRadius: 16, padding: "22px 20px",
                      border: badge.active ? `2px solid ${cat.color}` : badge.earned ? `1px solid ${cat.color}` : `1px solid ${colors.border}`,
                      opacity: badge.earned ? 1 : 0.55,
                      position: "relative", transition: "transform 0.2s",
                      boxShadow: badge.earned ? "0 4px 20px rgba(0,0,0,0.08)" : "none",
                    }}
                      onMouseEnter={e => { if (badge.earned) e.currentTarget.style.transform = "translateY(-4px)"; }}
                      onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
                    >
                      <div style={{ position: "absolute", top: 12, left: 14, fontSize: 11, fontWeight: 700, color: cat.color, background: cat.bg, padding: "2px 8px", borderRadius: 20 }}>Tier {i + 1}</div>
                      <div style={{ position: "absolute", top: 12, right: 14 }}>
                        {badge.active
                          ? <span style={{ background: "#ECFDF5", color: "#10B981", fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20 }}>✓ CURRENT</span>
                          : badge.earned
                          ? <span style={{ background: "#E8F4F8", color: "#1D546D", fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20 }}>✓ EARNED</span>
                          : <span style={{ fontSize: 16 }}>🔒</span>}
                      </div>
                      <div style={{ textAlign: "center", marginTop: 20 }}>
                        <div style={{ fontSize: 44, marginBottom: 10 }}>{badge.icon}</div>
                        <h3 style={{ margin: "0 0 6px", fontSize: 15, fontWeight: 700, color: colors.textPrimary }}>{badge.name}</h3>
                        <p style={{ margin: 0, fontSize: 12, color: colors.textSecondary, lineHeight: 1.5 }}>{badge.desc}</p>
                        {!badge.earned && (
                          <p style={{ margin: "8px 0 0", fontSize: 11, color: colors.textSecondary, fontStyle: "italic" }}>
                            Need {badge.min} {cat.unit.split(" ")[0]} to unlock
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Score */}
            <div style={{ background: colors.card, borderRadius: 16, padding: "20px 24px", border: `1px solid ${colors.border}` }}>
              <p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 700, color: colors.textPrimary }}>Activity Score</p>
              <p style={{ margin: "0 0 12px", fontSize: 38, fontWeight: 800, color: "#1D546D" }}>{score}</p>
              <div style={{ background: colors.border, borderRadius: 99, height: 8, overflow: "hidden" }}>
                <div style={{ width: `${Math.min((score / 500) * 100, 100)}%`, height: "100%", background: "linear-gradient(90deg, #1D546D, #0EA5E9)", borderRadius: 99, transition: "width 1s ease" }} />
              </div>
              <p style={{ margin: "6px 0 0", fontSize: 11, color: colors.textSecondary }}>Mentors ×20 + Workshops ×15 + Internships ×10</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Badges;
