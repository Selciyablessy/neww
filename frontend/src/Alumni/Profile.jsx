import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Avatar,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Badge,
} from "@mui/material";

import VerifiedIcon from "@mui/icons-material/Verified";
import EditIcon from "@mui/icons-material/Edit";
import DownloadIcon from "@mui/icons-material/Download";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import logo from "../assets/gradlink-dark.png";
import "./Profile.css";

const Profile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [showLogout, setShowLogout] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [profile, setProfile] = useState({
    name: "Arun Kumar",
    role: "Senior Software Engineer",
    email: "arun@email.com",
    phone: "+91 9876543210",
    batch: "2021",
    about:
      "Passionate full-stack developer with 4+ years of experience building scalable applications.",
  });

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    setOpen(false);
  };

  // ===== INLINE HEADER STYLES ONLY (REFERENCE MATCH) =====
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
      padding: "0 40px", // ⭐ exact spacing like your reference pages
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
      gap: "28px", // ⭐ exact span spacing you wanted
      color: "#E2E8F0",
      fontSize: "14px",
      fontWeight: 500,
      marginLeft: "40px", // ⭐ aligns perfectly after logo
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

      {/* ===== HEADER (EXACT REFERENCE STYLE - UNDERLINE HIGHLIGHT) ===== */}
      <header style={headerStyles.header}>
        <div style={headerStyles.container}>
          {/* LOGO */}
          <img
            src={logo}
            alt="GradLink"
            style={headerStyles.logo}
            onClick={() => navigate("/alumni-dashboard")}
          />

          {/* NAV ITEMS (DYNAMIC ACTIVE LIKE MANAGE EVENTS) */}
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
                      ? "2px solid #5F9598" // ⭐ underline highlight (not box)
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

          {/* RIGHT ICONS */}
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

      {/* ===== ORIGINAL PROFILE CONTENT (UNCHANGED) ===== */}
      <div className="profile-container">
        {/* COVER */}
        <div className="cover-section">
          <div className="cover-overlay">
            <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
              <Avatar className="profile-avatar">
                {profile.name.charAt(0)}
              </Avatar>

              <div>
                <h2>{profile.name}</h2>
                <p>{profile.role}</p>

                <div className="verified-badge">
                  <VerifiedIcon style={{ fontSize: 16 }} />
                  Verified Alumni
                </div>
              </div>
            </div>

            <Button
              variant="contained"
              startIcon={<EditIcon />}
              className="edit-btn"
              onClick={() => setOpen(true)}
            >
              Edit Profile
            </Button>
          </div>
        </div>

        {/* DASHBOARD */}
        <div className="profile-dashboard">
          {/* LEFT SIDEBAR */}
          <div className="profile-sidebar">
            <Card className="profile-card">
              <CardContent>
                <Typography className="section-title">Contact</Typography>

                <div className="contact-item">
                  <EmailIcon fontSize="small" />
                  {profile.email}
                </div>

                <div className="contact-item">
                  <PhoneIcon fontSize="small" />
                  {profile.phone}
                </div>

                <div className="contact-item">
                  <LinkedInIcon fontSize="small" />
                  linkedin.com/in/arun
                </div>
              </CardContent>
            </Card>

            <div className="alumni-id-card">
              <h4>Alumni ID</h4>
              <p><strong>Batch:</strong> 2021</p>
              <p><strong>Department:</strong> CSE</p>
              <p><strong>ID:</strong> ALM-2021-045</p>

              <Button
                fullWidth
                variant="contained"
                startIcon={<DownloadIcon />}
                className="download-btn"
              >
                Download ID
              </Button>
            </div>
          </div>

          {/* RIGHT CONTENT */}
          <div className="profile-content">
            <Card className="profile-card">
              <CardContent>
                <Typography className="section-title">About</Typography>
                <Typography>{profile.about}</Typography>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* EDIT MODAL */}
        <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Edit Profile</DialogTitle>

          <DialogContent>
            <TextField fullWidth margin="normal" label="Full Name" name="name" value={profile.name} onChange={handleChange} />
            <TextField fullWidth margin="normal" label="Role" name="role" value={profile.role} onChange={handleChange} />
            <TextField fullWidth margin="normal" label="Email" name="email" value={profile.email} onChange={handleChange} />
            <TextField fullWidth margin="normal" label="Phone" name="phone" value={profile.phone} onChange={handleChange} />
            <TextField fullWidth multiline rows={4} margin="normal" label="About" name="about" value={profile.about} onChange={handleChange} />
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSave}>
              Save Changes
            </Button>
          </DialogActions>
        </Dialog>
      </div>
    </>
  );
};

export default Profile;