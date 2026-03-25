import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Avatar, Badge } from "@mui/material";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import logo from "../assets/gradlink-dark.png";
import "./CareerTimeline.css";

const CareerTimeline = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const loggedInUser = JSON.parse(localStorage.getItem("user") || "{}");
  const alumniId = loggedInUser.id;
  const [showLogout, setShowLogout] = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const profile = {
    name: loggedInUser.name || "Alumni",
    degree: loggedInUser.department ? `B.Tech ${loggedInUser.department}` : "Alumni",
    graduationYear: loggedInUser.batch || "",
  };

  /* ---------- TIMELINE STATE ---------- */
  const [timeline, setTimeline] = useState([]);

  useEffect(() => {
    if (!alumniId) return;
    fetch(`http://localhost:8080/api/career/alumni/${alumniId}`)
      .then((r) => r.ok ? r.json() : [])
      .then((data) => {
        if (!Array.isArray(data)) return;
        // deduplicate by id in case of StrictMode double-fetch
        const unique = data.filter((item, idx, arr) => arr.findIndex((x) => x.id === item.id) === idx);
        setTimeline(unique);
      })
      .catch(() => {});
  }, []);

  /* ---------- GET CURRENT JOB FROM TIMELINE ---------- */
  const currentJob =
    timeline.find((item) => item.endDate === "Present") ||
    timeline[timeline.length - 1];

  /* ---------- FORM STATE ---------- */
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    organization: "",
    startDate: "",
    endDate: "",
    description: "",
  });

  /* ---------- HANDLE INPUT ---------- */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /* ---------- ADD OR UPDATE ENTRY ---------- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const payload = { ...formData, alumniId };

    try {
      if (editingId) {
        const res = await fetch(`http://localhost:8080/api/career/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const updated = await res.json();
        setTimeline((prev) => prev.map((item) => (item.id === editingId ? updated : item)));
      } else {
        const res = await fetch(`http://localhost:8080/api/career`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const created = await res.json();
        setTimeline((prev) => [...prev, created]);
      }
    } catch (err) {
      console.error("Career submit error:", err);
    }

    setFormData({ title: "", organization: "", startDate: "", endDate: "", description: "" });
    setEditingId(null);
    setShowForm(false);
    setSubmitting(false);
  };

  /* ---------- EDIT ENTRY ---------- */
  const handleEdit = (item) => {
    setFormData({ title: item.title, organization: item.organization, startDate: item.startDate, endDate: item.endDate, description: item.description });
    setEditingId(item.id);
    setShowForm(true);
  };

  /* ---------- DELETE ENTRY ---------- */
  const handleDelete = async (id) => {
    await fetch(`http://localhost:8080/api/career/${id}`, { method: "DELETE" });
    setTimeline((prev) => prev.filter((item) => item.id !== id));
  };

  const headerStyles = {
    header: {
      background: "#041822",
      borderBottom: "1px solid #E5E7EB",
      position: "sticky",
      top: 0,
      zIndex: 1000,
      width: "100%",
    },
    container: {
      height: "64px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 40px",
      boxSizing: "border-box",
    },
    logo: {
      height: "42px",
      cursor: "pointer",
      objectFit: "contain",
    },
    navCenter: {
      display: "flex",
      alignItems: "center",
      gap: "28px",
      color: "#E2E8F0",
      fontSize: "14px",
      fontWeight: 500,
      marginLeft: "40px",
    },
    rightMenu: {
      display: "flex",
      alignItems: "center",
      gap: "20px",
      color: "#E2E8F0",
    },
    iconWrapper: {
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
    },
  };

  const navItems = [
    { label: "Dashboard", path: "/alumni-dashboard" },
    { label: "Profile", path: "/alumni-profile" },
    { label: "Career", path: "/alumni-career" },
    { label: "Mentorship", path: "/alumni-mentorship" },
    { label: "Posts", path: "/alumni-post" },
    { label: "Directory", path: "/directory" },
  ];

  return (
    <>
      {/* ===== LOGOUT MODAL ===== */}
      <AnimatePresence>
        {showLogout && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(6,30,41,0.45)",
              backdropFilter: "blur(6px)",
              zIndex: 9999,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{
                background: "#FFFFFF",
                padding: "28px 30px",
                borderRadius: "12px",
                width: "340px",
                textAlign: "center",
                boxShadow: "0 14px 35px rgba(6,30,41,0.15)",
                border: "1px solid #E5E7EB",
              }}
            >
              <div
                style={{
                  width: "50px",
                  height: "50px",
                  borderRadius: "12px",
                  background: "#F3F4F4",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 16px",
                  fontSize: "20px",
                  color: "#041822",
                  fontWeight: "600",
                }}
              >
                ⎋
              </div>

              <h3
                style={{
                  color: "#041822",
                  marginBottom: "6px",
                  fontSize: "18px",
                  fontWeight: "600",
                }}
              >
                Confirm Logout
              </h3>

              <p
                style={{
                  fontSize: "13.5px",
                  color: "#6B7280",
                  marginBottom: "24px",
                  lineHeight: "1.6",
                }}
              >
                You are about to logout from the Alumni Dashboard.
                Please confirm to continue.
              </p>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={() => setShowLogout(false)}
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid #E5E7EB",
                    background: "#ffffff",
                    color: "#041822",
                    fontWeight: "500",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>

                <button
                  onClick={() => { localStorage.clear(); navigate("/login"); }}
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: "#1D546D",
                    color: "white",
                    fontWeight: "600",
                    cursor: "pointer",
                  }}
                >
                  Logout
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <header style={headerStyles.header}>
        <div style={headerStyles.container}>
          <img
            src={logo}
            alt="GradLink"
            style={headerStyles.logo}
            onClick={() => navigate("/alumni-dashboard")}
          />

          <div style={headerStyles.navCenter}>
            {navItems.map((item, index) => {
              const isActive = location.pathname === item.path;
              return (
                <span
                  key={index}
                  onClick={() => navigate(item.path)}
                  style={{
                    cursor: "pointer",
                    color: isActive ? "#5F9598" : "#E2E8F0",
                    fontWeight: isActive ? 600 : 500,
                    borderBottom: isActive
                      ? "2px solid #5F9598"
                      : "2px solid transparent",
                    paddingBottom: "4px",
                    transition: "all 0.2s ease",
                  }}
                >
                  {item.label}
                </span>
              );
            })}
          </div>

          <div style={headerStyles.rightMenu}>
            <div style={headerStyles.iconWrapper}>
              <Badge badgeContent={3} color="error">
                <NotificationsNoneIcon style={{ color: "#E2E8F0", fontSize: "24px" }} />
              </Badge>
            </div>

            <ChatBubbleOutlineIcon
              style={{ color: "#E2E8F0", cursor: "pointer", fontSize: "24px" }}
            />

            <LogoutIcon
              onClick={() => setShowLogout(true)}
              style={{ color: "#E2E8F0", cursor: "pointer", fontSize: "24px" }}
            />
          </div>
        </div>
      </header>

      <div className="career-container">
      <h1 className="career-title">Career Timeline</h1>

      {/* ---------- PROFILE CARD (AUTO CURRENT JOB) ---------- */}
      <div className="profile-card">
        <h2>{profile.name}</h2>

        <p>{profile.degree} • {profile.graduationYear}</p>
      </div>

      {/* ---------- ADD BUTTON ---------- */}
      <button className="add-btn" onClick={() => setShowForm(!showForm)}>
        {showForm ? "Close Form" : "Add Career Entry"}
      </button>

      {/* ---------- FORM ---------- */}
      {showForm && (
        <form className="career-form" onSubmit={handleSubmit}>
          <input
            name="title"
            placeholder="Role / Achievement Title"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <input
            name="organization"
            placeholder="Organization"
            value={formData.organization}
            onChange={handleChange}
            required
          />

          <input
            name="startDate"
            placeholder="Start Date"
            value={formData.startDate}
            onChange={handleChange}
            required
          />

          <input
            name="endDate"
            placeholder="End Date or Present"
            value={formData.endDate}
            onChange={handleChange}
            required
          />

          <textarea
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleChange}
            required
          />

          <button type="submit" className="save-btn" disabled={submitting}>
            {submitting ? "Saving..." : (editingId ? "Update Entry" : "Save Entry")}
          </button>
        </form>
      )}

      {/* ---------- TIMELINE ---------- */}
      <div className="timeline">
        {timeline.length === 0 ? (
          <p style={{ color: "#6b7280", fontSize: "14px", padding: "10px 0" }}>No career entries yet. Click "Add Career Entry" to get started.</p>
        ) : (
          timeline.map((item) => (
            <div key={item.id} className="timeline-item">
              <div className="timeline-dot" />
              <div className="timeline-content">
                <h3>{item.title}</h3>
                <p className="org">{item.organization}</p>
                <p className="date">{item.startDate} – {item.endDate}</p>
                <p className="desc">{item.description}</p>
                <div className="timeline-actions">
                  <button onClick={() => handleEdit(item)}>Edit</button>
                  <button onClick={() => handleDelete(item.id)}>Delete</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
      </div>
    </>
  );
};

export default CareerTimeline;