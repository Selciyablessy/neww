import React, { useState, useEffect, useRef } from "react";
import StudentHeader from "./StudentHeader";
import { addNotification } from "./useNotifications";

const BASE = "http://localhost:8080";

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

export default function StudentInternships() {
  const student = JSON.parse(localStorage.getItem("user") || "{}");
  const fileRef = useRef();

  const [jobs, setJobs] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [tab, setTab] = useState("browse"); // browse | myapps
  const [applyingTo, setApplyingTo] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    fetch(`${BASE}/api/jobs`)
      .then(r => r.ok ? r.json() : [])
      .then(setJobs)
      .catch(() => {});

    fetch(`${BASE}/api/jobs/applications/student/${student.id}`)
      .then(r => r.ok ? r.json() : [])
      .then(setMyApplications)
      .catch(() => {});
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
        addNotification(student.id, {
          title: "Application Submitted",
          message: `Your application for "${applyingTo.title}" at ${applyingTo.company} has been submitted.`,
          type: "internship",
        });
      }
      setSubmitting(false);
      setApplyingTo(null);
      setResumeFile(null);
    };
    reader.readAsDataURL(resumeFile);
  };

  const filtered = filter === "All" ? jobs : jobs.filter(j => j.type === filter);

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: colors.background, minHeight: "100vh" }}>
      <StudentHeader />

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
        {/* HERO */}
        <div style={{ background: "#fff", borderRadius: 16, border: `1px solid ${colors.border}`, padding: "24px 28px", marginBottom: 24, boxShadow: "0 4px 14px rgba(0,0,0,0.04)" }}>
          <h1 style={{ margin: 0, fontSize: 26, color: colors.primary }}>Job & Internship Opportunities</h1>
          <p style={{ color: colors.textLight, marginTop: 8, fontSize: 14 }}>
            Explore opportunities posted by alumni. Apply with your resume and track your application status.
          </p>
        </div>

        {/* STATS */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
          {[
            { label: "Total Listings", value: jobs.length, color: "#3B82F6" },
            { label: "Applied", value: myApplications.length, color: "#F59E0B" },
            { label: "Shortlisted", value: myApplications.filter(a => a.status === "Shortlisted").length, color: "#10B981" },
            { label: "Selected", value: myApplications.filter(a => a.status === "Selected").length, color: "#059669" },
          ].map(s => (
            <div key={s.label} style={{ background: "#fff", padding: "18px 20px", borderRadius: 12, border: `1px solid ${colors.border}`, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
              <h3 style={{ color: s.color, fontSize: 28, margin: 0 }}>{s.value}</h3>
              <span style={{ color: colors.textLight, fontSize: 13 }}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* TABS + FILTER */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ display: "flex", gap: 4, background: "#fff", borderRadius: 10, padding: 4, border: `1px solid ${colors.border}` }}>
            {[{ key: "browse", label: "Browse Listings" }, { key: "myapps", label: `My Applications (${myApplications.length})` }].map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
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

        {/* MY APPLICATIONS TAB */}
        {tab === "myapps" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {myApplications.length === 0 && (
              <div style={{ textAlign: "center", padding: 60, color: colors.textLight }}>
                You haven't applied to any opportunities yet.
              </div>
            )}
            {myApplications.map(app => {
              const job = jobs.find(j => j.id === app.jobId);
              return (
                <div key={app.id} style={{ background: "#fff", padding: "20px 24px", borderRadius: 14, border: `1px solid ${colors.border}`, boxShadow: "0 2px 8px rgba(0,0,0,0.04)", display: "flex", alignItems: "center", gap: 20 }}>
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
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
