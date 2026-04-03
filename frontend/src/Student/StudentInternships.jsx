import React, { useState, useEffect, useRef } from "react";
import StudentHeader from "./StudentHeader";

const BASE = "http://localhost:8080";
const ARBEITNOW_URL = "https://www.arbeitnow.com/api/job-board-api";

const STATUS_COLORS = {
  Applied: { bg: "#DBEAFE", text: "#1E40AF" },
  Shortlisted: { bg: "#D1FAE5", text: "#065F46" },
  Rejected: { bg: "#FEE2E2", text: "#991B1B" },
  Selected: { bg: "#DCFCE7", text: "#14532D" },
  InterviewScheduled: { bg: "#FEF3C7", text: "#92400E" },
};

const STATUS_LABELS = {
  Applied: "Applied",
  Shortlisted: "Shortlisted ✓",
  InterviewScheduled: "Interview Scheduled 📅",
  Selected: "Selected 🎉",
  Rejected: "Not Selected",
};

const colors = {
  primary: "#041822", secondary: "#1D546D", accent: "#5F9598",
  background: "#F3F4F4", card: "#FFFFFF", border: "#E5E7EB", textLight: "#6B7280",
};

function to12hr(time) {
  if (!time) return null;
  const [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${ampm}`;
}

function InterviewsTab({ studentId }) {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("newest"); // newest | oldest | upcoming

  useEffect(() => {
    // Try new dedicated endpoint first, fallback to existing one
    fetch(`${BASE}/api/jobs/applications/student/${studentId}/interviews`)
      .then(r => {
        if (r.ok) return r.json();
        // Fallback: use existing endpoint and filter client-side
        return fetch(`${BASE}/api/jobs/applications/student/${studentId}`)
          .then(r2 => r2.ok ? r2.json() : [])
          .then(apps => {
            const scheduled = apps.filter(a => a.status === "InterviewScheduled");
            return fetch(`${BASE}/api/jobs`)
              .then(r3 => r3.ok ? r3.json() : [])
              .then(jobs => scheduled.map(app => {
                const job = jobs.find(j => String(j.id) === String(app.jobId)) || {};
                return {
                  applicationId: app.id,
                  jobId: app.jobId,
                  appliedAt: app.appliedAt,
                  interviewDate: app.interviewDate,
                  interviewTime: app.interviewTime,
                  interviewMode: app.interviewMode,
                  interviewMeetLink: app.interviewMeetLink,
                  interviewVenue: app.interviewVenue,
                  interviewNotes: app.interviewNotes,
                  jobTitle: job.title,
                  company: job.company,
                  jobType: job.type,
                  location: job.location,
                  duration: job.duration,
                  stipend: job.stipend,
                  skills: job.skills,
                  alumniName: job.alumniName,
                };
              }));
          });
      })
      .then(setInterviews)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [studentId]);

  if (loading) return <div style={{ textAlign: "center", padding: 60, color: colors.textLight }}>Loading...</div>;
  if (interviews.length === 0) return <div style={{ textAlign: "center", padding: 60, color: colors.textLight }}>No interviews scheduled yet.</div>;

  const sorted = [...interviews].sort((a, b) => {
    if (sort === "newest") return new Date(b.appliedAt) - new Date(a.appliedAt);
    if (sort === "oldest") return new Date(a.appliedAt) - new Date(b.appliedAt);
    if (sort === "upcoming") {
      const da = a.interviewDate ? new Date(a.interviewDate) : new Date("9999");
      const db = b.interviewDate ? new Date(b.interviewDate) : new Date("9999");
      return da - db;
    }
    return 0;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Sort bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 13, color: colors.textLight, fontWeight: 600 }}>Sort by:</span>
        {[{ key: "newest", label: "Newest First" }, { key: "oldest", label: "Oldest First" }, { key: "upcoming", label: "Upcoming Date" }].map(s => (
          <button key={s.key} onClick={() => setSort(s.key)}
            style={{ padding: "6px 14px", borderRadius: 20, border: `1px solid ${sort === s.key ? colors.secondary : colors.border}`, background: sort === s.key ? colors.secondary : "#fff", color: sort === s.key ? "#fff" : colors.textLight, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
            {s.label}
          </button>
        ))}
      </div>
      {sorted.map(iv => (
        <div key={iv.applicationId} style={{ background: "#fff", borderRadius: 14, border: "1px solid #FCD34D", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", overflow: "hidden" }}>
          {/* Header */}
          <div style={{ background: "linear-gradient(135deg, #041822, #1D546D)", padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, color: "#fff" }}>{iv.jobTitle || `Job #${iv.jobId}`}</h3>
              <p style={{ margin: "3px 0 0", fontSize: 13, color: "rgba(255,255,255,0.7)" }}>
                {iv.company} {iv.jobType && <span style={{ marginLeft: 8, padding: "2px 8px", borderRadius: 10, background: "rgba(255,255,255,0.15)", fontSize: 11 }}>{iv.jobType}</span>}
              </p>
            </div>
            <span style={{ padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: "#FEF3C7", color: "#92400E" }}>📅 Interview Scheduled</span>
          </div>

          {/* Info grid */}
          <div style={{ padding: "20px 24px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 12, marginBottom: 16 }}>
            {[
                { label: "Interview Date", value: iv.interviewDate, required: true },
                { label: "Interview Time", value: to12hr(iv.interviewTime), required: true },
                { label: "Mode",           value: iv.interviewMode },
                { label: "Location",       value: iv.location },
                { label: "Duration",       value: iv.duration },
                { label: "Stipend",        value: iv.stipend },
                { label: "Posted by",      value: iv.alumniName },
                { label: "Applied",        value: iv.appliedAt ? new Date(iv.appliedAt).toLocaleDateString() : null },
              ].filter(f => f.value || f.required).map(({ label, value, required }) => (
                <div key={label} style={{ background: value ? "#FFFBEB" : "#FEF2F2", borderRadius: 10, padding: "10px 14px", border: `1px solid ${value ? "#FDE68A" : "#FECACA"}` }}>
                  <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: value ? "#92400E" : "#991B1B", textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</p>
                  <p style={{ margin: "4px 0 0", fontSize: 13, fontWeight: 700, color: value ? "#041822" : "#DC2626" }}>{value || "Not set yet"}</p>
                </div>
              ))}
            </div>

            {iv.skills && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
                {iv.skills.split(",").map(s => (
                  <span key={s} style={{ padding: "3px 9px", background: "#F3F4F6", borderRadius: 6, fontSize: 11, color: "#041822" }}>{s.trim()}</span>
                ))}
              </div>
            )}

            {iv.interviewMeetLink && (() => {
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              const interviewDay = iv.interviewDate ? new Date(iv.interviewDate) : null;
              if (interviewDay) interviewDay.setHours(0, 0, 0, 0);
              const isActive = interviewDay && today >= interviewDay;
              return isActive ? (
                <a href={iv.interviewMeetLink} target="_blank" rel="noreferrer"
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 18px", background: "#1D546D", color: "#fff", borderRadius: 8, textDecoration: "none", fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
                  🔗 Join Interview
                </a>
              ) : (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 18px", background: "#94A3B8", color: "#fff", borderRadius: 8, fontSize: 13, fontWeight: 700, marginBottom: 10, cursor: "not-allowed" }}>
                  🔗 Join Interview {iv.interviewDate ? `(available on ${iv.interviewDate})` : ""}
                </span>
              );
            })()}
            {iv.interviewVenue && <p style={{ margin: "0 0 8px", fontSize: 13, color: "#92400E" }}>📍 Venue: <strong>{iv.interviewVenue}</strong></p>}
            {iv.interviewNotes && (
              <p style={{ margin: 0, fontSize: 13, color: "#78350F", background: "#FFFBEB", padding: "10px 14px", borderRadius: 8, border: "1px solid #FDE68A" }}>📝 {iv.interviewNotes}</p>
            )}

          </div>
        </div>
      ))}
    </div>
  );
}

export default function StudentInternships() {
  const student = JSON.parse(localStorage.getItem("user") || "{}");
  const fileRef = useRef();

  const [jobs, setJobs] = useState([]);
  const [liveJobs, setLiveJobs] = useState([]);
  const [skillTrends, setSkillTrends] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [tab, setTab] = useState("browse"); // browse | live | myapps | interviews
  const [applyingTo, setApplyingTo] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState("All");
  const [liveSearch, setLiveSearch] = useState("");
  const [liveLoading, setLiveLoading] = useState(false);

  const loadMyApplications = () => {
    fetch(`${BASE}/api/jobs/applications/student/${student.id}`)
      .then(r => r.ok ? r.json() : [])
      .then(setMyApplications)
      .catch(() => {});
  };

  useEffect(() => {
    fetch(`${BASE}/api/jobs`)
      .then(r => r.ok ? r.json() : [])
      .then(setJobs)
      .catch(() => {});

    fetch(`${BASE}/api/jobs/applications/student/${student.id}`)
      .then(r => r.ok ? r.json() : [])
      .then(setMyApplications)
      .catch(() => {});

    // Fetch live jobs from Arbeitnow
    setLiveLoading(true);
    fetch(ARBEITNOW_URL)
      .then(r => r.ok ? r.json() : { data: [] })
      .then(json => {
        const data = Array.isArray(json.data) ? json.data : [];
        setLiveJobs(data);
        // Build skill trends from tags
        const freq = {};
        data.forEach(job => {
          (job.tags || []).forEach(tag => {
            const t = tag.toLowerCase().trim();
            if (t) freq[t] = (freq[t] || 0) + 1;
          });
        });
        const sorted = Object.entries(freq)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 12)
          .map(([skill, count]) => ({ skill, count }));
        setSkillTrends(sorted);
      })
      .catch(() => {})
      .finally(() => setLiveLoading(false));
  }, []);

  const isApplied = (jobId) => myApplications.some(a => a.jobId === jobId);
  const getAppStatus = (jobId) => myApplications.find(a => a.jobId === jobId)?.status;

  const handleApply = async () => {
    if (!resumeFile || !applyingTo) return;
    setSubmitting(true);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const resumeBase64 = e.target.result;
      const payload = {
        studentId: student.id,
        studentName: student.name,
        studentDepartment: student.department,
        resumeBase64,
      };
      const res = await fetch(`${BASE}/api/jobs/${applyingTo.id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).then(r => r.ok ? r.json() : null).catch(() => null);

      if (res) {
        setMyApplications(prev => [...prev, res]);
      }
      setSubmitting(false);
      setApplyingTo(null);
      setResumeFile(null);
    };
    reader.readAsDataURL(resumeFile);
  };

  const filtered = [...(filter === "All" ? jobs : jobs.filter(j => j.type === filter))]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  const filteredLive = liveJobs.filter(j =>
    !liveSearch ||
    j.title?.toLowerCase().includes(liveSearch.toLowerCase()) ||
    j.company_name?.toLowerCase().includes(liveSearch.toLowerCase()) ||
    (j.tags || []).some(t => t.toLowerCase().includes(liveSearch.toLowerCase()))
  );

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: colors.background, minHeight: "100vh" }}>
      <StudentHeader />

      {/* PAGE HEADER */}
      <div style={{ background: "#fff", borderBottom: `1px solid ${colors.border}`, padding: "14px 40px", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: colors.primary }}>Jobs & Internships</span>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
        <span style={{ fontSize: 12, color: colors.textLight }}>Explore opportunities posted by alumni and apply with your resume</span>
      </div>

      {/* APPLY MODAL */}
      {applyingTo && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(6,30,41,0.5)", backdropFilter: "blur(6px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 28, width: 420 }}>
            <h3 style={{ margin: "0 0 6px", color: colors.primary }}>Apply for {applyingTo.title}</h3>
            <p style={{ margin: "0 0 20px", fontSize: 14, color: colors.textLight }}>{applyingTo.company}</p>
            <div style={{ border: `2px dashed ${colors.border}`, borderRadius: 10, padding: 24, textAlign: "center", cursor: "pointer", marginBottom: 16 }}
              onClick={() => fileRef.current.click()}>
              <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" style={{ display: "none" }}
                onChange={e => setResumeFile(e.target.files[0])} />
              {resumeFile ? (
                <p style={{ color: colors.secondary, fontWeight: 600, margin: 0 }}>📄 {resumeFile.name}</p>
              ) : (
                <>
                  <p style={{ color: colors.textLight, margin: "0 0 4px", fontSize: 15 }}>📎 Click to upload resume</p>
                  <p style={{ color: colors.textLight, margin: 0, fontSize: 12 }}>PDF, DOC, DOCX supported</p>
                </>
              )}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => { setApplyingTo(null); setResumeFile(null); }}
                style={{ flex: 1, padding: 10, borderRadius: 8, border: `1px solid ${colors.border}`, background: "#fff", cursor: "pointer" }}>
                Cancel
              </button>
              <button onClick={handleApply} disabled={!resumeFile || submitting}
                style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: colors.secondary, color: "#fff", fontWeight: 600, cursor: "pointer", opacity: !resumeFile || submitting ? 0.6 : 1 }}>
                {submitting ? "Submitting..." : "Submit Application"}
              </button>
            </div>
          </div>
        </div>
      )}

      <main style={{ padding: "32px 40px" }}>

        {/* SKILL TRENDS */}
        {skillTrends.length > 0 && (
          <div style={{ background: "#fff", borderRadius: 14, border: `1px solid ${colors.border}`, padding: "20px 24px", marginBottom: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
            <h3 style={{ margin: "0 0 14px", fontSize: 15, color: colors.primary, fontWeight: 700 }}>🔥 Trending Skills in Live Job Market</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {skillTrends.map(({ skill, count }, i) => {
                const max = skillTrends[0].count;
                const intensity = Math.round((count / max) * 100);
                const bg = intensity > 70 ? "#1D546D" : intensity > 40 ? "#5F9598" : "#E8F4F8";
                const fg = intensity > 40 ? "#fff" : colors.primary;
                return (
                  <span key={skill} style={{ padding: "5px 12px", borderRadius: 20, background: bg, color: fg, fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                    onClick={() => { setTab("live"); setLiveSearch(skill); }}>
                    {skill} <span style={{ opacity: 0.75 }}>({count})</span>
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* TABS + FILTER */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ display: "flex", gap: 4, background: "#fff", borderRadius: 10, padding: 4, border: `1px solid ${colors.border}` }}>
            {[
              { key: "browse", label: `Alumni Listings (${jobs.length})` },
              { key: "live", label: `Live Jobs (${liveJobs.length})` },
              { key: "myapps", label: `My Applications (${myApplications.length})` },
              { key: "interviews", label: `Scheduled Interviews (${myApplications.filter(a => a.status === "InterviewScheduled").length})` },
            ].map(t => (
              <button key={t.key} onClick={() => { setTab(t.key); if (t.key === "myapps" || t.key === "interviews") loadMyApplications(); }}
                style={{ padding: "8px 18px", borderRadius: 8, border: "none", background: tab === t.key ? colors.secondary : "transparent", color: tab === t.key ? "#fff" : colors.textLight, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
                {t.label}
              </button>
            ))}
          </div>
          {tab === "browse" && (
            <div style={{ display: "flex", gap: 8 }}>
              {["All", "Internship", "Job"].map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  style={{ padding: "7px 16px", borderRadius: 20, border: `1px solid ${filter === f ? colors.secondary : colors.border}`, background: filter === f ? colors.secondary : "#fff", color: filter === f ? "#fff" : colors.textLight, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                  {f}
                </button>
              ))}
            </div>
          )}
          {tab === "live" && (
            <input
              type="text" placeholder="Search by title, company or skill..."
              value={liveSearch} onChange={e => setLiveSearch(e.target.value)}
              style={{ padding: "8px 16px", borderRadius: 20, border: `1px solid ${colors.border}`, fontSize: 13, outline: "none", width: 280 }}
            />
          )}
        </div>

        {/* BROWSE TAB */}
        {tab === "browse" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 20 }}>
            {filtered.length === 0 && (
              <div style={{ gridColumn: "1/-1", textAlign: "center", padding: 60, color: colors.textLight }}>
                No listings available right now.
              </div>
            )}
            {filtered.map(job => {
              const applied = isApplied(job.id);
              const status = getAppStatus(job.id);
              return (
                <div key={job.id} style={{ background: "#fff", padding: 24, borderRadius: 14, border: `1px solid ${colors.border}`, boxShadow: "0 4px 14px rgba(6,30,41,0.05)", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(6,30,41,0.1)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 14px rgba(6,30,41,0.05)"; }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 17, color: colors.primary }}>{job.title}</h3>
                      <p style={{ margin: "3px 0 0", fontSize: 14, color: colors.secondary, fontWeight: 600 }}>{job.company}</p>
                    </div>
                    <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: job.type === "Job" ? "#DBEAFE" : "#FEF3C7", color: job.type === "Job" ? "#1E40AF" : "#92400E" }}>
                      {job.type}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: colors.textLight, lineHeight: 1.9, marginBottom: 12 }}>
                    {job.location && <div>📍 {job.location}</div>}
                    {job.duration && <div>⏱ {job.duration}</div>}
                    {job.stipend && <div>💰 {job.stipend}</div>}
                    {job.deadline && <div>📅 Deadline: {job.deadline}</div>}
                  </div>
                  {job.skills && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
                      {job.skills.split(",").map(s => (
                        <span key={s} style={{ padding: "3px 9px", background: "#F3F4F6", borderRadius: 6, fontSize: 11, color: colors.primary }}>{s.trim()}</span>
                      ))}
                    </div>
                  )}
                  <p style={{ fontSize: 12, color: colors.textLight, marginBottom: 14 }}>
                    Posted by: <strong>{job.alumniName}</strong>
                  </p>
                  {applied ? (
                    <div style={{ padding: "9px 0", borderRadius: 8, background: STATUS_COLORS[status]?.bg || "#F3F4F6", textAlign: "center" }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: STATUS_COLORS[status]?.text || "#374151" }}>
                        {STATUS_LABELS[status] || status}
                      </span>
                    </div>
                  ) : (
                    <button onClick={() => setApplyingTo(job)}
                      style={{ width: "100%", padding: 10, borderRadius: 8, border: "none", background: colors.secondary, color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
                      Apply Now
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* LIVE JOBS TAB */}
        {tab === "live" && (
          <div>
            {liveLoading && (
              <div style={{ textAlign: "center", padding: 60, color: colors.textLight }}>Loading live jobs...</div>
            )}
            {!liveLoading && filteredLive.length === 0 && (
              <div style={{ textAlign: "center", padding: 60, color: colors.textLight }}>No live jobs found.</div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 20 }}>
              {filteredLive.slice(0, 30).map((job, i) => (
                <div key={i} style={{ background: "#fff", padding: 24, borderRadius: 14, border: `1px solid ${colors.border}`, boxShadow: "0 4px 14px rgba(6,30,41,0.05)", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(6,30,41,0.1)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 14px rgba(6,30,41,0.05)"; }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 style={{ margin: 0, fontSize: 16, color: colors.primary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{job.title}</h3>
                      <p style={{ margin: "3px 0 0", fontSize: 13, color: colors.secondary, fontWeight: 600 }}>{job.company_name}</p>
                    </div>
                    {job.remote && (
                      <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: "#DCFCE7", color: "#14532D", flexShrink: 0, marginLeft: 8 }}>Remote</span>
                    )}
                  </div>
                  <div style={{ fontSize: 13, color: colors.textLight, lineHeight: 1.9, marginBottom: 10 }}>
                    {job.location && <div>📍 {job.location}</div>}
                    {job.job_types?.length > 0 && <div>💼 {job.job_types.join(", ")}</div>}
                  </div>
                  {job.tags?.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 14 }}>
                      {job.tags.slice(0, 5).map(tag => (
                        <span key={tag} style={{ padding: "3px 9px", background: "#F3F4F6", borderRadius: 6, fontSize: 11, color: colors.primary }}>{tag}</span>
                      ))}
                    </div>
                  )}
                  <a href={job.url} target="_blank" rel="noreferrer"
                    style={{ display: "block", width: "100%", padding: 10, borderRadius: 8, border: "none", background: colors.secondary, color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", textAlign: "center", textDecoration: "none", boxSizing: "border-box" }}>
                    View & Apply
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SCHEDULED INTERVIEWS TAB */}
        {tab === "interviews" && (
          <InterviewsTab studentId={student.id} />
        )}

        {/* MY APPLICATIONS TAB */}
        {tab === "myapps" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {myApplications.length === 0 && (
              <div style={{ textAlign: "center", padding: 60, color: colors.textLight }}>
                You haven't applied to any opportunities yet.
              </div>
            )}
            {[...myApplications].sort((a, b) => new Date(b.appliedAt || 0) - new Date(a.appliedAt || 0)).map(app => {
              const job = jobs.find(j => j.id === app.jobId);
              return (
                <div key={app.id} style={{ background: "#fff", padding: "20px 24px", borderRadius: 14, border: `1px solid ${colors.border}`, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ margin: 0, fontSize: 16, color: colors.primary }}>{job?.title || `Job #${app.jobId}`}</h3>
                      <p style={{ margin: "3px 0 0", fontSize: 14, color: colors.secondary, fontWeight: 600 }}>{job?.company}</p>
                      <p style={{ margin: "4px 0 0", fontSize: 12, color: colors.textLight }}>
                        Applied: {new Date(app.appliedAt).toLocaleDateString()}
                        {job?.deadline ? ` • Deadline: ${job.deadline}` : ""}
                      </p>
                    </div>
                    {job && (
                      <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: job.type === "Job" ? "#DBEAFE" : "#FEF3C7", color: job.type === "Job" ? "#1E40AF" : "#92400E" }}>
                        {job.type}
                      </span>
                    )}
                    <div style={{ padding: "8px 18px", borderRadius: 20, background: STATUS_COLORS[app.status]?.bg || "#F3F4F6", color: STATUS_COLORS[app.status]?.text || "#374151", fontWeight: 700, fontSize: 13 }}>
                      {STATUS_LABELS[app.status] || app.status}
                    </div>
                  </div>


                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
