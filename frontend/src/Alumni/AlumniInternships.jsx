import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Avatar, Badge } from "@mui/material";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import { FiSun, FiMoon, FiPlus, FiTrash2, FiUsers, FiBriefcase } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext";
import logo from "../assets/gradlink-dark.png";

const BASE = "http://localhost:8080";

const EMPTY_FORM = {
  title: "", company: "", type: "Internship", location: "",
  duration: "", stipend: "", skills: "", description: "", deadline: "",
};

const STATUS_COLORS = {
  Applied: { bg: "#DBEAFE", text: "#1E40AF" },
  Shortlisted: { bg: "#D1FAE5", text: "#065F46" },
  Rejected: { bg: "#FEE2E2", text: "#991B1B" },
  Selected: { bg: "#DCFCE7", text: "#14532D" },
  InterviewScheduled: { bg: "#FEF3C7", text: "#92400E" },
};

const STATUS_ACTIONS = {
  Applied:             ["Shortlisted", "Rejected"],
  Shortlisted:         ["InterviewScheduled", "Rejected"],
  InterviewScheduled:  ["Selected", "Rejected"],
  Selected:            [],
  Rejected:            ["Shortlisted"],
};

const ACTION_LABELS = {
  Shortlisted:        { label: "Shortlist",         color: "#065F46", bg: "#D1FAE5" },
  InterviewScheduled: { label: "Schedule Interview", color: "#92400E", bg: "#FEF3C7" },
  Selected:           { label: "Select",             color: "#14532D", bg: "#DCFCE7" },
  Rejected:           { label: "Reject",             color: "#991B1B", bg: "#FEE2E2" },
};

export default function AlumniInternships() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme, colors } = useTheme();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [jobs, setJobs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [notifCount, setNotifCount] = useState(0);
  const [showLogout, setShowLogout] = useState(false);
  const [tab, setTab] = useState("listings");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    fetchJobs();
    fetch(`${BASE}/api/notifications/${user.id}/count`)
      .then(r => r.ok ? r.json() : { count: 0 })
      .then(d => setNotifCount(d.count || 0))
      .catch(() => {});
  }, []);

  const fetchJobs = () =>
    fetch(`${BASE}/api/jobs/alumni/${user.id}`)
      .then(r => r.ok ? r.json() : [])
      .then(setJobs)
      .catch(() => {});

  const fetchApplications = (jobId) =>
    fetch(`${BASE}/api/jobs/${jobId}/applications`)
      .then(r => r.ok ? r.json() : [])
      .then(setApplications)
      .catch(() => {});

  const handlePost = async () => {
    if (!form.title || !form.company || !form.deadline) return;
    setSaving(true);
    try {
      const res = await fetch(`${BASE}/api/jobs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, alumniId: user.id, alumniName: user.name }),
      });
      if (res.ok) {
        const saved = await res.json();
        setJobs(prev => [saved, ...prev]);
        setShowForm(false);
        setForm(EMPTY_FORM);
      } else {
        alert("Failed to post. Please try again.");
      }
    } catch {
      alert("Network error. Is the backend running?");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const res = await fetch(`${BASE}/api/jobs/${id}`, { method: "DELETE" }).catch(() => null);
    if (res && res.ok) {
      setJobs(prev => prev.filter(j => j.id !== id));
      if (selectedJob?.id === id) { setSelectedJob(null); setApplications([]); }
    }
  };

  const handleStatusChange = async (appId, status) => {
    setUpdatingId(appId);
    try {
      const res = await fetch(`${BASE}/api/jobs/applications/${appId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setApplications(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
      } else {
        alert("Failed to update status. Please try again.");
      }
    } catch {
      alert("Network error updating status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const openApplications = (job) => {
    setSelectedJob(job);
    setTab("applications");
    fetchApplications(job.id);
  };

  const navItems = [
    { label: "Dashboard", path: "/alumni-dashboard" },
    { label: "Profile", path: "/alumni-profile" },
    { label: "Career", path: "/alumni-career" },
    { label: "Mentorship", path: "/alumni-mentorship" },
    { label: "Internships", path: "/alumni-internships" },
    { label: "Posts", path: "/alumni-post" },
    { label: "Directory", path: "/directory" },
    { label: "Inbox", path: "/alumni-inbox" },
  ];

  const card = {
    background: colors.card, borderRadius: 14,
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
    padding: 20, marginBottom: 16, color: colors.textPrimary,
  };

  const inputStyle = {
    width: "100%", padding: "9px 12px", borderRadius: 8,
    border: `1px solid ${colors.border}`, background: colors.bg,
    color: colors.textPrimary, fontSize: 14, boxSizing: "border-box",
    outline: "none",
  };

  return (
    <div style={{ background: colors.bg, minHeight: "100vh", fontFamily: "Segoe UI, sans-serif" }}>

      {/* LOGOUT MODAL */}
      {showLogout && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(6,30,41,0.45)", backdropFilter: "blur(6px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: colors.card, padding: "28px 30px", borderRadius: 12, width: 340, textAlign: "center" }}>
            <h3 style={{ color: colors.textPrimary, marginBottom: 8 }}>Confirm Logout</h3>
            <p style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 20 }}>You are about to logout from the Alumni Dashboard.</p>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setShowLogout(false)} style={{ flex: 1, padding: 10, borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.card, color: colors.textPrimary, cursor: "pointer" }}>Cancel</button>
              <button onClick={() => { localStorage.clear(); navigate("/login"); }} style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: "#1D546D", color: "#fff", fontWeight: 600, cursor: "pointer" }}>Logout</button>
            </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <header style={{ background: "#041822", borderBottom: "1px solid #0a2535", position: "sticky", top: 0, zIndex: 1000 }}>
        <div style={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 40px", boxSizing: "border-box" }}>
          <img src={logo} alt="GradLink" style={{ height: 42, objectFit: "contain", cursor: "pointer" }} onClick={() => navigate("/alumni-dashboard")} />
          <div style={{ display: "flex", alignItems: "center", gap: 28, fontSize: 14, fontWeight: 500, marginLeft: 40, flex: 1 }}>
            {navItems.map(item => {
              const isActive = location.pathname === item.path;
              return (
                <span key={item.path} onClick={() => navigate(item.path)}
                  style={{ cursor: "pointer", color: isActive ? "#5F9598" : "#E2E8F0", fontWeight: isActive ? 600 : 500, borderBottom: isActive ? "2px solid #5F9598" : "2px solid transparent", paddingBottom: 4, transition: "all 0.2s ease" }}>
                  {item.label}
                </span>
              );
            })}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <Badge badgeContent={notifCount || 0} color="error">
              <NotificationsNoneIcon style={{ color: "#E2E8F0", fontSize: 24, cursor: "pointer" }} />
            </Badge>
            <ChatBubbleOutlineIcon onClick={() => navigate("/alumni-inbox")} style={{ color: "#E2E8F0", cursor: "pointer", fontSize: 24 }} />
            <div onClick={toggleTheme} style={{ cursor: "pointer" }}>
              {theme === "light" ? <FiMoon size={22} color="#E2E8F0" /> : <FiSun size={22} color="#E2E8F0" />}
            </div>
            <LogoutIcon onClick={() => setShowLogout(true)} style={{ color: "#E2E8F0", cursor: "pointer", fontSize: 24 }} />
          </div>
        </div>
      </header>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>

        {/* PAGE HEADER */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 26, color: colors.textPrimary }}>Job & Internship Postings</h1>
            <p style={{ margin: "6px 0 0", fontSize: 14, color: colors.textSecondary }}>Post opportunities for students and manage applications</p>
          </div>
          <button onClick={() => setShowForm(true)}
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", borderRadius: 10, border: "none", background: "#1D546D", color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
            <FiPlus size={16} /> Post Opportunity
          </button>
        </div>

        {/* STATS */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 28 }}>
          {[
            { label: "Total Postings", value: jobs.length, color: "#1D546D" },
            { label: "Jobs", value: jobs.filter(j => j.type === "Job").length, color: "#5F9598" },
            { label: "Internships", value: jobs.filter(j => j.type === "Internship").length, color: "#F59E0B" },
          ].map(s => (
            <div key={s.label} style={{ ...card, marginBottom: 0, textAlign: "center" }}>
              <p style={{ fontSize: 30, fontWeight: 800, color: s.color, margin: "0 0 4px" }}>{s.value}</p>
              <p style={{ fontSize: 13, color: colors.textSecondary, margin: 0 }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* TABS */}
        <div style={{ display: "flex", gap: 4, marginBottom: 20, background: colors.card, borderRadius: 10, padding: 4, width: "fit-content", border: `1px solid ${colors.border}` }}>
          {[{ key: "listings", label: "My Listings", icon: <FiBriefcase size={14} /> },
            { key: "applications", label: selectedJob ? `Applications — ${selectedJob.title}` : "Applications", icon: <FiUsers size={14} /> }
          ].map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 18px", borderRadius: 8, border: "none", background: tab === t.key ? "#1D546D" : "transparent", color: tab === t.key ? "#fff" : colors.textSecondary, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* LISTINGS TAB */}
        {tab === "listings" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 18 }}>
            {jobs.length === 0 && (
              <div style={{ ...card, gridColumn: "1/-1", textAlign: "center", padding: 40 }}>
                <FiBriefcase size={40} color={colors.textSecondary} style={{ marginBottom: 12 }} />
                <p style={{ color: colors.textSecondary, fontSize: 15 }}>No postings yet. Click "Post Opportunity" to get started.</p>
              </div>
            )}
            {jobs.map(job => (
              <div key={job.id} style={card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 16, color: colors.textPrimary }}>{job.title}</h3>
                    <p style={{ margin: "3px 0 0", fontSize: 14, color: "#1D546D", fontWeight: 600 }}>{job.company}</p>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: job.type === "Job" ? "#DBEAFE" : "#FEF3C7", color: job.type === "Job" ? "#1E40AF" : "#92400E" }}>
                      {job.type}
                    </span>
                    <FiTrash2 size={15} color="#EF4444" style={{ cursor: "pointer" }} onClick={() => handleDelete(job.id)} />
                  </div>
                </div>
                <div style={{ fontSize: 13, color: colors.textSecondary, lineHeight: 1.8 }}>
                  {job.location && <div>📍 {job.location}</div>}
                  {job.duration && <div>⏱ {job.duration}</div>}
                  {job.stipend && <div>💰 {job.stipend}</div>}
                  {job.deadline && <div>📅 Deadline: {job.deadline}</div>}
                </div>
                {job.skills && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
                    {job.skills.split(",").map(s => (
                      <span key={s} style={{ padding: "3px 9px", background: colors.bg, borderRadius: 6, fontSize: 11, color: colors.textPrimary, border: `1px solid ${colors.border}` }}>{s.trim()}</span>
                    ))}
                  </div>
                )}
                <button onClick={() => openApplications(job)}
                  style={{ marginTop: 14, width: "100%", padding: "9px 0", borderRadius: 8, border: "none", background: "#1D546D", color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
                  View Applications
                </button>
              </div>
            ))}
          </div>
        )}

        {/* APPLICATIONS TAB */}
        {tab === "applications" && (
          <div>
            {!selectedJob ? (
              <div style={{ ...card, textAlign: "center", padding: 40 }}>
                <p style={{ color: colors.textSecondary }}>Select a job listing to view its applications.</p>
              </div>
            ) : applications.length === 0 ? (
              <div style={{ ...card, textAlign: "center", padding: 40 }}>
                <FiUsers size={36} color={colors.textSecondary} style={{ marginBottom: 10 }} />
                <p style={{ color: colors.textSecondary }}>No applications yet for <strong>{selectedJob.title}</strong>.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {applications.map(app => {
                  const actions = STATUS_ACTIONS[app.status] || [];
                  const sc = STATUS_COLORS[app.status] || { bg: "#F3F4F6", text: "#374151" };
                  return (
                    <div key={app.id} style={{ ...card, marginBottom: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                        <Avatar style={{ width: 46, height: 46, background: "#1D546D", fontWeight: 700, fontSize: 18 }}>
                          {app.studentName?.charAt(0)?.toUpperCase() || "S"}
                        </Avatar>
                        <div style={{ flex: 1 }}>
                          <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: colors.textPrimary }}>{app.studentName}</p>
                          <p style={{ margin: "2px 0 0", fontSize: 13, color: colors.textSecondary }}>{app.studentDepartment}</p>
                          <p style={{ margin: "2px 0 0", fontSize: 12, color: colors.textSecondary }}>
                            Applied: {new Date(app.appliedAt).toLocaleDateString()}
                          </p>
                        </div>

                        {/* Current status badge */}
                        <span style={{
                          padding: "5px 14px", borderRadius: 20, fontSize: 12,
                          fontWeight: 700, background: sc.bg, color: sc.text,
                          whiteSpace: "nowrap"
                        }}>
                          {app.status === "InterviewScheduled" ? "Interview Scheduled" : app.status}
                        </span>

                        {/* Resume download */}
                        {app.resumeBase64 && (
                          <a href={app.resumeBase64} download={`${app.studentName}_resume.pdf`}
                            style={{ padding: "7px 14px", borderRadius: 8, border: "1px solid #1D546D", color: "#1D546D", fontSize: 12, fontWeight: 600, textDecoration: "none", whiteSpace: "nowrap" }}>
                            📄 Resume
                          </a>
                        )}
                      </div>

                      {/* Action buttons */}
                      {actions.length > 0 && (
                        <div style={{ display: "flex", gap: 8, marginTop: 14, paddingTop: 14, borderTop: `1px solid ${colors.border}` }}>
                          <span style={{ fontSize: 12, color: colors.textSecondary, alignSelf: "center", marginRight: 4 }}>Move to:</span>
                          {actions.map(action => {
                            const ac = ACTION_LABELS[action];
                            return (
                              <button
                                key={action}
                                disabled={updatingId === app.id}
                                onClick={() => handleStatusChange(app.id, action)}
                                style={{
                                  padding: "6px 16px", borderRadius: 8, border: `1px solid ${ac.color}`,
                                  background: updatingId === app.id ? "#F3F4F6" : ac.bg,
                                  color: ac.color, fontWeight: 600, fontSize: 13,
                                  cursor: updatingId === app.id ? "not-allowed" : "pointer",
                                  opacity: updatingId === app.id ? 0.6 : 1,
                                  transition: "all 0.15s"
                                }}
                              >
                                {updatingId === app.id ? "Saving..." : ac.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* POST FORM MODAL */}
      {showForm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(6,30,41,0.5)", backdropFilter: "blur(6px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ background: colors.card, borderRadius: 16, padding: 28, width: "100%", maxWidth: 560, maxHeight: "90vh", overflowY: "auto" }}>
            <h3 style={{ margin: "0 0 20px", color: colors.textPrimary, fontSize: 18 }}>Post New Opportunity</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {[
                { key: "title", label: "Job Title *", full: true },
                { key: "company", label: "Company *" },
                { key: "location", label: "Location" },
                { key: "duration", label: "Duration" },
                { key: "stipend", label: "Stipend / Salary" },
                { key: "deadline", label: "Application Deadline *" },
                { key: "skills", label: "Required Skills (comma-separated)", full: true },
              ].map(f => (
                <div key={f.key} style={{ gridColumn: f.full ? "1/-1" : "auto" }}>
                  <label style={{ fontSize: 12, color: colors.textSecondary, display: "block", marginBottom: 4 }}>{f.label}</label>
                  <input value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    style={inputStyle} placeholder={f.label.replace(" *", "")} />
                </div>
              ))}
              <div>
                <label style={{ fontSize: 12, color: colors.textSecondary, display: "block", marginBottom: 4 }}>Type</label>
                <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} style={inputStyle}>
                  <option value="Internship">Internship</option>
                  <option value="Job">Job</option>
                </select>
              </div>
              <div style={{ gridColumn: "1/-1" }}>
                <label style={{ fontSize: 12, color: colors.textSecondary, display: "block", marginBottom: 4 }}>Description</label>
                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  rows={3} style={{ ...inputStyle, resize: "vertical" }} placeholder="Job description..." />
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button onClick={() => { setShowForm(false); setForm(EMPTY_FORM); }}
                style={{ flex: 1, padding: 10, borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.card, color: colors.textPrimary, cursor: "pointer" }}>
                Cancel
              </button>
              <button onClick={handlePost} disabled={saving}
                style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: "#1D546D", color: "#fff", fontWeight: 600, cursor: "pointer", opacity: saving ? 0.7 : 1 }}>
                {saving ? "Posting..." : "Post Opportunity"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
