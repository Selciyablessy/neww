import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Avatar, Badge } from "@mui/material";
import { motion } from "framer-motion";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import logo from "../assets/gradlink-dark.png";
import "./PublicAlumniProfile.css";

const navItems = [
  { label: "Dashboard", path: "/alumni-dashboard" },
  { label: "Profile", path: "/alumni-profile" },
  { label: "Career", path: "/alumni-career" },
  { label: "Mentorship", path: "/alumni-mentorship" },
  { label: "Posts", path: "/alumni-post" },
  { label: "Directory", path: "/directory" },
];

const PublicAlumniProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [alumni, setAlumni] = useState(null);
  const [career, setCareer] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLogout, setShowLogout] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    Promise.all([
      fetch(`http://localhost:8080/api/alumni/${id}`).then((r) => r.ok ? r.json() : null),
      fetch(`http://localhost:8080/api/career/alumni/${id}`).then((r) => r.ok ? r.json() : []),
    ])
      .then(([alumniData, careerData]) => {
        setAlumni(alumniData?.id ? alumniData : null);
        setCareer(Array.isArray(careerData) ? careerData : []);
      })
      .catch(() => setAlumni(null))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <>
      {/* LOGOUT MODAL */}
      {showLogout && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(6,30,41,0.5)", backdropFilter: "blur(6px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "#fff", padding: "28px 30px", borderRadius: 14, width: 340, textAlign: "center", boxShadow: "0 14px 35px rgba(6,30,41,0.18)" }}>
            <div style={{ width: 50, height: 50, borderRadius: 12, background: "#f0f4f8", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 20 }}>⎋</div>
            <h3 style={{ color: "#041822", marginBottom: 6, fontSize: 18, fontWeight: 600 }}>Confirm Logout</h3>
            <p style={{ fontSize: 13.5, color: "#6B7280", marginBottom: 24, lineHeight: 1.6 }}>You are about to logout from the Alumni Dashboard.</p>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setShowLogout(false)} style={{ flex: 1, padding: 10, borderRadius: 8, border: "1px solid #E5E7EB", background: "#fff", color: "#041822", fontWeight: 500, cursor: "pointer" }}>Cancel</button>
              <button onClick={() => navigate("/login")} style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: "#1D546D", color: "white", fontWeight: 600, cursor: "pointer" }}>Logout</button>
            </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <header style={{ background: "#041822", borderBottom: "1px solid #0a2535", position: "sticky", top: 0, zIndex: 1000 }}>
        <div style={{ height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 40px", boxSizing: "border-box" }}>
          <img src={logo} alt="GradLink" style={{ height: 42, objectFit: "contain", cursor: "pointer" }} onClick={() => navigate("/alumni-dashboard")} />
          <div style={{ display: "flex", alignItems: "center", gap: 28, fontSize: 14, fontWeight: 500, marginLeft: 40, flex: 1 }}>
            {navItems.map((item) => {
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
            <Badge badgeContent={3} color="error">
              <NotificationsNoneIcon style={{ color: "#E2E8F0", fontSize: 24, cursor: "pointer" }} />
            </Badge>
            <ChatBubbleOutlineIcon onClick={() => navigate("/alumni-inbox")} style={{ color: "#E2E8F0", cursor: "pointer", fontSize: 24 }} />
            <LogoutIcon onClick={() => setShowLogout(true)} style={{ color: "#E2E8F0", cursor: "pointer", fontSize: 24 }} />
          </div>
        </div>
      </header>

      <div className="pub-page">
        {/* BACK */}
        <button className="pub-back-btn" onClick={() => navigate("/directory")}>
          <ArrowBackIcon style={{ fontSize: 16 }} /> Back to Directory
        </button>

        {loading ? (
          <div className="pub-empty">Loading profile...</div>
        ) : !alumni ? (
          <div className="pub-empty">Alumni not found.</div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <div className="pub-layout">
              {/* LEFT COLUMN */}
              <div className="pub-left">
                {/* Profile Card */}
                <div className="pub-card">
                  <div className="pub-banner" />
                  <Avatar className="pub-avatar">{alumni.name?.charAt(0)?.toUpperCase() || "A"}</Avatar>
                  <h2 className="pub-name">{alumni.name}</h2>
                  {alumni.jobTitle && <p className="pub-jobtitle">{alumni.jobTitle}</p>}
                  <div className="pub-tags">
                    {alumni.department && (
                      <span className="pub-tag"><SchoolOutlinedIcon style={{ fontSize: 13 }} /> {alumni.department}</span>
                    )}
                    {alumni.batch && (
                      <span className="pub-tag"><WorkOutlineIcon style={{ fontSize: 13 }} /> Batch {alumni.batch}</span>
                    )}
                  </div>
                  {alumni.linkedin && (
                    <a href={alumni.linkedin} target="_blank" rel="noreferrer" className="pub-linkedin">
                      <LinkedInIcon style={{ fontSize: 16 }} /> LinkedIn
                    </a>
                  )}
                  <div className="pub-actions">
                    <button className="pub-btn-fill" onClick={() => navigate("/alumni-inbox")}>Message</button>
                  </div>
                </div>

                {/* About */}
                {alumni.about && (
                  <div className="pub-section">
                    <h3 className="pub-section-title">About</h3>
                    <p className="pub-about-text">{alumni.about}</p>
                  </div>
                )}
              </div>

              {/* RIGHT COLUMN — Career */}
              <div className="pub-right">
                <div className="pub-section">
                  <h3 className="pub-section-title">Career Timeline</h3>
                  {career.length === 0 ? (
                    <p style={{ color: "#9CA3AF", fontSize: 14 }}>No career entries added yet.</p>
                  ) : (
                    <div className="pub-timeline">
                      {career.map((entry, i) => (
                        <div className="pub-timeline-item" key={entry.id}>
                          <div className="pub-timeline-dot" />
                          {i < career.length - 1 && <div className="pub-timeline-line" />}
                          <div className="pub-timeline-content">
                            <p className="pub-tl-role">{entry.title}</p>
                            <p className="pub-tl-company">{entry.organization}</p>
                            <p className="pub-tl-dates">{entry.startDate} — {entry.endDate || "Present"}</p>
                            {entry.description && <p className="pub-tl-desc">{entry.description}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </>
  );
};

export default PublicAlumniProfile;
