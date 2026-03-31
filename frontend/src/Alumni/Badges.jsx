import React, { useEffect, useState } from "react";
import AlumniHeader from "./AlumniHeader";

/* ── SVG Icons ── */
const IcMentor   = ({ size = 28, color = "currentColor" }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const IcWorkshop = ({ size = 28, color = "currentColor" }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>;
const IcIntern   = ({ size = 28, color = "currentColor" }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="10" y1="14" x2="14" y2="14"/></svg>;
const IcLock     = ({ size = 22, color = "#CBD5E1" }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
const IcCheck    = ({ size = 12, color = "currentColor" }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
const IcStar     = ({ size = 18, color = "currentColor" }) => <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>;
const IcTrophy   = ({ size = 28, color = "currentColor" }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>;
const IcZap      = ({ size = 18, color = "currentColor" }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>;
const IcShield   = ({ size = 18, color = "currentColor" }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>;
const IcAward    = ({ size = 18, color = "currentColor" }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>;

const CATEGORIES = [
  {
    key: "mentorship", label: "Mentorship", color: "#1D546D", bg: "#E8F4F8", glow: "rgba(29,84,109,0.25)",
    countKey: "mentorCount", unit: "students mentored", Icon: IcMentor,
    tiers: [
      { name: "Mentor Starter",  desc: "Helped 1–4 students",  min: 1,  max: 4,        TierIcon: IcShield },
      { name: "Mentor Pro",      desc: "Helped 5–14 students", min: 5,  max: 14,       TierIcon: IcAward  },
      { name: "Mentor Legend",   desc: "Helped 15+ students",  min: 15, max: Infinity, TierIcon: IcTrophy },
    ],
  },
  {
    key: "workshop", label: "Workshop", color: "#8B5CF6", bg: "#F5F3FF", glow: "rgba(139,92,246,0.25)",
    countKey: "workshopCount", unit: "workshops conducted", Icon: IcWorkshop,
    tiers: [
      { name: "Workshop Contributor", desc: "Conducted 1–2 workshops", min: 1, max: 2,        TierIcon: IcShield },
      { name: "Workshop Leader",      desc: "Conducted 3–6 workshops", min: 3, max: 6,        TierIcon: IcAward  },
      { name: "Workshop Master",      desc: "Conducted 7+ workshops",  min: 7, max: Infinity, TierIcon: IcTrophy },
    ],
  },
  {
    key: "internship", label: "Internship", color: "#10B981", bg: "#ECFDF5", glow: "rgba(16,185,129,0.25)",
    countKey: "internshipCount", unit: "internships posted", Icon: IcIntern,
    tiers: [
      { name: "Opportunity Sharer", desc: "Posted 1–2 internships", min: 1, max: 2,        TierIcon: IcShield },
      { name: "Career Supporter",   desc: "Posted 3–6 internships", min: 3, max: 6,        TierIcon: IcAward  },
      { name: "Placement Hero",     desc: "Posted 7+ internships",  min: 7, max: Infinity, TierIcon: IcTrophy },
    ],
  },
];

const LEVELS = [
  { name: "Beginner", min: 0,   max: 49,  color: "#64748B", bg: "#F1F5F9", track: "#E2E8F0" },
  { name: "Explorer", min: 50,  max: 149, color: "#3B82F6", bg: "#EFF6FF", track: "#BFDBFE" },
  { name: "Champion", min: 150, max: Infinity, color: "#F59E0B", bg: "#FFFBEB", track: "#FDE68A" },
];

const Badges = () => {
  const [counts, setCounts] = useState({ mentorCount: 0, workshopCount: 0, internshipCount: 0, postsCount: 0 });
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const alumniId = user?.id;

  useEffect(() => {
    if (!alumniId) { setLoading(false); return; }
    Promise.all([
      fetch(`http://localhost:8080/api/mentorship/alumni/${alumniId}/status/Accepted`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/mentorship/alumni/${alumniId}/status/Completed`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/workshops/alumni/${alumniId}`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/jobs/alumni/${alumniId}`).then(r => r.ok ? r.json() : []),
      fetch(`http://localhost:8080/api/alumni/${alumniId}/stats`).then(r => r.ok ? r.json() : {}).catch(() => ({})),
    ]).then(([accepted, completed, workshops, jobs, stats]) => {
      setCounts({
        mentorCount:     (Array.isArray(accepted) ? accepted.length : 0) + (Array.isArray(completed) ? completed.length : 0),
        workshopCount:   Array.isArray(workshops) ? workshops.filter(w => w.alumniStatus === "Accepted").length : 0,
        internshipCount: Array.isArray(jobs) ? jobs.filter(j => j.type === "Internship").length : 0,
        postsCount:      stats?.postsCount || 0,
      });
    }).catch(() => {}).finally(() => setLoading(false));
  }, [alumniId]);

  const getBadges = (cat) => cat.tiers.map((tier, i) => ({
    ...tier, color: cat.color, bg: cat.bg, glow: cat.glow, tier: i + 1,
    earned: counts[cat.countKey] >= tier.min,
    current: counts[cat.countKey] >= tier.min && counts[cat.countKey] <= tier.max,
  }));

  const totalEarned = CATEGORIES.reduce((s, c) => s + getBadges(c).filter(b => b.earned).length, 0);
  const score = counts.mentorCount * 20 + counts.workshopCount * 15 + counts.internshipCount * 10;
  const xp = counts.mentorCount * 20 + counts.workshopCount * 10 + counts.postsCount * 5;
  const levelObj = LEVELS.find(l => xp >= l.min && xp <= l.max) || LEVELS[0];
  const nextLevel = LEVELS[LEVELS.indexOf(levelObj) + 1];
  const xpProgress = nextLevel ? Math.min(((xp - levelObj.min) / (nextLevel.min - levelObj.min)) * 100, 100) : 100;

  return (
    <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", background: "#F4F7FA", minHeight: "100vh" }}>
      <AlumniHeader />

      {/* ── Page Header ── */}
      <div style={{ background: "#fff", borderBottom: "1px solid #E5E7EB", padding: "14px 40px", display: "flex", alignItems: "center", gap: 10 }}>
        <IcTrophy size={15} color="#1D546D" />
        <span style={{ fontSize: 15, fontWeight: 700, color: "#041822" }}>Achievements & Badges</span>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
        <span style={{ fontSize: 12, color: "#6B7280" }}>Earn badges by mentoring students, conducting workshops and posting internships</span>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "80px 0" }}>
          <div style={{ width: 36, height: 36, border: "4px solid #E2E8F0", borderTopColor: "#1D546D", borderRadius: "50%", animation: "spin .8s linear infinite", margin: "0 auto 12px" }} />
          <p style={{ color: "#94A3B8", fontSize: 13 }}>Loading achievements...</p>
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : (
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "28px 40px 48px" }}>

          {/* ── Top Stats Row ── */}
          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr 1fr 1fr", gap: 16, marginBottom: 28 }}>

            {/* Score card */}
            <div style={{ background: "linear-gradient(135deg, #041822, #1D546D)", borderRadius: 18, padding: "22px 24px", color: "#fff", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <IcZap size={16} color="#93C5FD" />
                <span style={{ fontSize: 11, fontWeight: 700, color: "#93C5FD", letterSpacing: "1.2px" }}>ACTIVITY SCORE</span>
              </div>
              <p style={{ margin: "0 0 10px", fontSize: 42, fontWeight: 800, lineHeight: 1 }}>{score}</p>
              <div style={{ height: 6, background: "rgba(255,255,255,0.15)", borderRadius: 99, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.min((score / 500) * 100, 100)}%`, background: "linear-gradient(90deg, #5F9598, #0EA5E9)", borderRadius: 99 }} />
              </div>
              <p style={{ margin: "6px 0 0", fontSize: 10, color: "rgba(255,255,255,0.4)" }}>Mentors ×20 · Workshops ×15 · Internships ×10</p>
            </div>

            {/* Badges earned */}
            <div style={{ background: "#fff", borderRadius: 18, padding: "20px", border: "1px solid #E5E7EB", boxShadow: "0 2px 10px rgba(0,0,0,0.04)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: "#FFFBEB", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <IcAward size={16} color="#F59E0B" />
                </div>
              </div>
              <p style={{ margin: "0 0 2px", fontSize: 28, fontWeight: 800, color: "#041822" }}>{totalEarned}<span style={{ fontSize: 14, color: "#94A3B8", fontWeight: 500 }}>/{CATEGORIES.length * 3}</span></p>
              <p style={{ margin: 0, fontSize: 12, color: "#6B7280" }}>Badges Earned</p>
            </div>

            {/* Per category counts */}
            {CATEGORIES.map(cat => (
              <div key={cat.key} style={{ background: "#fff", borderRadius: 18, padding: "20px", border: "1px solid #E5E7EB", boxShadow: "0 2px 10px rgba(0,0,0,0.04)" }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: cat.bg, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
                  <cat.Icon size={16} color={cat.color} />
                </div>
                <p style={{ margin: "0 0 2px", fontSize: 28, fontWeight: 800, color: cat.color }}>{counts[cat.countKey]}</p>
                <p style={{ margin: 0, fontSize: 12, color: "#6B7280" }}>{cat.unit}</p>
              </div>
            ))}
          </div>

          {/* ── XP Level Bar ── */}
          <div style={{ background: "#fff", borderRadius: 18, border: "1px solid #E5E7EB", padding: "20px 24px", marginBottom: 28, boxShadow: "0 2px 10px rgba(0,0,0,0.04)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 38, height: 38, borderRadius: 12, background: levelObj.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <IcShield size={18} color={levelObj.color} />
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: 15, fontWeight: 800, color: "#041822" }}>{levelObj.name}</p>
                  <p style={{ margin: 0, fontSize: 12, color: "#6B7280" }}>{xp} XP {nextLevel ? `· ${nextLevel.min - xp} XP to ${nextLevel.name}` : "· Max Level!"}</p>
                </div>
              </div>
              <div style={{ display: "flex", gap: 20 }}>
                {LEVELS.map((l, i) => (
                  <div key={l.name} style={{ display: "flex", alignItems: "center", gap: 6, opacity: xp >= l.min ? 1 : 0.35 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 8, background: l.bg, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${l.color}40` }}>
                      {i === 0 ? <IcShield size={14} color={l.color} /> : i === 1 ? <IcAward size={14} color={l.color} /> : <IcTrophy size={14} color={l.color} />}
                    </div>
                    <div>
                      <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: l.color }}>{l.name}</p>
                      <p style={{ margin: 0, fontSize: 10, color: "#94A3B8" }}>{l.min} XP</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ height: 10, background: "#F1F5F9", borderRadius: 99, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${xpProgress}%`, background: `linear-gradient(90deg, ${levelObj.color}, #1D546D)`, borderRadius: 99, transition: "width 1s ease" }} />
            </div>
          </div>

          {/* ── Badge Categories ── */}
          {CATEGORIES.map(cat => (
            <div key={cat.key} style={{ marginBottom: 32 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: 14, background: cat.bg, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${cat.color}25` }}>
                  <cat.Icon size={22} color={cat.color} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: "#041822" }}>{cat.label} Badges</h2>
                  <p style={{ margin: 0, fontSize: 12, color: "#6B7280" }}>{counts[cat.countKey]} {cat.unit}</p>
                </div>
                <div style={{ marginLeft: "auto", background: cat.bg, border: `1px solid ${cat.color}30`, borderRadius: 20, padding: "5px 14px", fontSize: 12, fontWeight: 700, color: cat.color }}>
                  {getBadges(cat).filter(b => b.earned).length} / {cat.tiers.length} earned
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
                {getBadges(cat).map((badge, i) => (
                  <div key={i}
                    style={{
                      background: badge.earned ? "#fff" : "#F8FAFC",
                      borderRadius: 18, padding: "28px 22px 22px",
                      border: badge.current ? `2px solid ${badge.color}` : badge.earned ? `1px solid ${badge.color}50` : "1px solid #E5E7EB",
                      opacity: badge.earned ? 1 : 0.5,
                      position: "relative", transition: "transform .2s, box-shadow .2s",
                      boxShadow: badge.current ? `0 8px 32px ${badge.glow}` : badge.earned ? "0 4px 16px rgba(0,0,0,0.07)" : "none",
                      textAlign: "center",
                    }}
                    onMouseEnter={e => { if (badge.earned) { e.currentTarget.style.transform = "translateY(-6px)"; e.currentTarget.style.boxShadow = `0 16px 40px ${badge.glow}`; }}}
                    onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = badge.current ? `0 8px 32px ${badge.glow}` : badge.earned ? "0 4px 16px rgba(0,0,0,0.07)" : "none"; }}
                  >
                    {/* Tier label */}
                    <div style={{ position: "absolute", top: 14, left: 14, fontSize: 10, fontWeight: 700, color: badge.color, background: badge.bg, padding: "2px 10px", borderRadius: 20 }}>TIER {badge.tier}</div>

                    {/* Status */}
                    <div style={{ position: "absolute", top: 14, right: 14 }}>
                      {badge.current ? (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "#DCFCE7", color: "#16A34A", fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 20 }}>
                          <IcCheck size={10} color="#16A34A" /> CURRENT
                        </span>
                      ) : badge.earned ? (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "#E8F4F8", color: "#1D546D", fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 20 }}>
                          <IcCheck size={10} color="#1D546D" /> EARNED
                        </span>
                      ) : (
                        <IcLock size={18} color="#CBD5E1" />
                      )}
                    </div>

                    {/* Badge icon circle */}
                    <div style={{ width: 72, height: 72, borderRadius: "50%", background: badge.earned ? badge.bg : "#F1F5F9", display: "flex", alignItems: "center", justifyContent: "center", margin: "24px auto 16px", border: badge.earned ? `2px solid ${badge.color}30` : "2px solid #E5E7EB", boxShadow: badge.earned ? `0 0 24px ${badge.glow}` : "none" }}>
                      {badge.earned
                        ? <badge.TierIcon size={32} color={badge.color} />
                        : <IcLock size={26} color="#CBD5E1" />}
                    </div>

                    <h3 style={{ margin: "0 0 6px", fontSize: 14, fontWeight: 800, color: badge.earned ? "#041822" : "#94A3B8" }}>{badge.name}</h3>
                    <p style={{ margin: "0 0 14px", fontSize: 12, color: "#6B7280", lineHeight: 1.5 }}>{badge.desc}</p>

                    {/* Progress bar */}
                    <div style={{ height: 6, background: "#F1F5F9", borderRadius: 99, overflow: "hidden" }}>
                      <div style={{ height: "100%", width: `${Math.min((counts[cat.countKey] / badge.min) * 100, 100)}%`, background: badge.earned ? `linear-gradient(90deg, ${badge.color}, ${badge.color}80)` : "#E2E8F0", borderRadius: 99, transition: "width .8s ease" }} />
                    </div>
                    <p style={{ margin: "6px 0 0", fontSize: 11, color: "#94A3B8" }}>
                      {counts[cat.countKey]} / {badge.min} {badge.earned ? "✓" : "needed"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Badges;
