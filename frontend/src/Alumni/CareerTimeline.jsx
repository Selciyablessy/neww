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
  const [showLogout, setShowLogout] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  /* ---------- PROFILE STATIC DATA ---------- */
  const profile = {
    name: "Arjun Kumar",
    degree: "B.Tech Computer Science",
    graduationYear: "2022",
    location: "Bangalore, India",
  };

  /* ---------- TIMELINE STATE ---------- */
  const [timeline, setTimeline] = useState([
    {
      id: 1,
      title: "Graduated B.Tech CSE",
      organization: "ABC Engineering College",
      start: "2018",
      end: "2022",
      description: "Completed degree with distinction.",
    },
    {
      id: 2,
      title: "Intern – Frontend Developer",
      organization: "TCS",
      start: "Jan 2022",
      end: "Jun 2022",
      description: "Worked on React dashboard project.",
    },
    {
      id: 3,
      title: "Software Engineer",
      organization: "Google",
      start: "Aug 2022",
      end: "Present",
      description: "Building scalable web applications.",
    },
  ]);

  /* ---------- GET CURRENT JOB FROM TIMELINE ---------- */
  const currentJob =
    timeline.find((item) => item.end === "Present") ||
    timeline[timeline.length - 1];

  /* ---------- FORM STATE ---------- */
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    organization: "",
    start: "",
    end: "",
    description: "",
  });

  /* ---------- HANDLE INPUT ---------- */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /* ---------- ADD OR UPDATE ENTRY ---------- */
  const handleSubmit = (e) => {
    e.preventDefault();

    if (editingId) {
      // Update existing entry
      setTimeline(
        timeline.map((item) =>
          item.id === editingId ? { ...formData, id: editingId } : item
        )
      );
    } else {
      // Add new entry
      const newEntry = { ...formData, id: Date.now() };
      setTimeline([...timeline, newEntry]);
    }

    // Reset form
    setFormData({
      title: "",
      organization: "",
      start: "",
      end: "",
      description: "",
    });

    setEditingId(null);
    setShowForm(false);
  };

  /* ---------- EDIT ENTRY ---------- */
  const handleEdit = (item) => {
    setFormData(item);
    setEditingId(item.id);
    setShowForm(true);
  };

  /* ---------- DELETE ENTRY ---------- */
  const handleDelete = (id) => {
    setTimeline(timeline.filter((item) => item.id !== id));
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
                  onClick={() => navigate("/login")}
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

        <p>
          {profile.degree} • {profile.graduationYear}
        </p>

        {currentJob && (
          <p>
            {currentJob.title} at <strong>{currentJob.organization}</strong>
          </p>
        )}

        <p>{profile.location}</p>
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
            name="start"
            placeholder="Start Date"
            value={formData.start}
            onChange={handleChange}
            required
          />

          <input
            name="end"
            placeholder="End Date or Present"
            value={formData.end}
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

          <button type="submit" className="save-btn">
            {editingId ? "Update Entry" : "Save Entry"}
          </button>
        </form>
      )}

      {/* ---------- TIMELINE ---------- */}
      <div className="timeline">
        {timeline.map((item) => (
          <div key={item.id} className="timeline-item">
            <div className="timeline-dot" />

            <div className="timeline-content">
              <h3>{item.title}</h3>
              <p className="org">{item.organization}</p>
              <p className="date">
                {item.start} – {item.end}
              </p>
              <p className="desc">{item.description}</p>

              <div className="timeline-actions">
                <button onClick={() => handleEdit(item)}>Edit</button>
                <button onClick={() => handleDelete(item.id)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      </div>
    </>
  );
};

export default CareerTimeline;