import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Avatar, Button, TextField, Dialog, DialogTitle,
  DialogContent, DialogActions, Badge, MenuItem,
} from "@mui/material";
import VerifiedIcon from "@mui/icons-material/Verified";
import EditIcon from "@mui/icons-material/Edit";
import DownloadIcon from "@mui/icons-material/Download";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import WorkIcon from "@mui/icons-material/Work";
import SchoolIcon from "@mui/icons-material/School";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import logo from "../assets/gradlink-dark.png";
import "./Profile.css";

const DEPARTMENTS = ["CSE", "EEE", "ECE", "CIVIL", "MECH", "IT", "AIDS"];

const Profile = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [notifCount, setNotifCount] = useState(0);
  const [saveError, setSaveError] = useState("");
  const [errors, setErrors] = useState({});

  const loggedInUser = JSON.parse(localStorage.getItem("user") || "{}");

  const [profile, setProfile] = useState({
    name: "", jobTitle: "", email: "", phone: "",
    batch: "", department: "", about: "", linkedin: "", skills: "",
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    fetch(`http://localhost:8080/api/notifications/${loggedInUser.id}/count`)
      .then((r) => r.ok ? r.json() : { count: 0 })
      .then((d) => setNotifCount(d.count || 0))
      .catch(() => {});
    fetch(`http://localhost:8080/api/alumni/${loggedInUser.id}`)
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data?.id) {
          setProfile({
            name: data.name || "",
            jobTitle: data.jobTitle || "",
            email: data.email || "",
            phone: data.phone || "",
            batch: data.batch || "",
            department: data.department || "",
            about: data.about || "",
            linkedin: data.linkedin || "",
            skills: data.skills || "",
          });
          localStorage.setItem("user", JSON.stringify(data));
        }
      })
      .catch(() => {
        // fallback to localStorage
        setProfile({
          name: loggedInUser.name || "",
          jobTitle: loggedInUser.jobTitle || "",
          email: loggedInUser.email || "",
          phone: loggedInUser.phone || "",
          batch: loggedInUser.batch || "",
          department: loggedInUser.department || "",
          about: loggedInUser.about || "",
          linkedin: loggedInUser.linkedin || "",
          skills: loggedInUser.skills || "",
        });
      });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile({ ...profile, [name]: value });
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!profile.name.trim()) e.name = "Full name is required.";
    else if (profile.name.trim().length < 2) e.name = "Name must be at least 2 characters.";

    if (!profile.email.trim()) e.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) e.email = "Enter a valid email address.";

    if (profile.phone && !/^[0-9]{10}$/.test(profile.phone)) e.phone = "Phone must be exactly 10 digits.";

    if (!profile.batch.trim()) e.batch = "Batch year is required.";
    else if (!/^[0-9]{4}$/.test(profile.batch)) e.batch = "Batch must be a 4-digit year (e.g. 2022).";
    else if (parseInt(profile.batch) < 1980 || parseInt(profile.batch) > new Date().getFullYear()) e.batch = `Batch must be between 1980 and ${new Date().getFullYear()}.`;

    if (!profile.department) e.department = "Please select a department.";

    if (profile.linkedin && !/^https?:\/\/(www\.)?linkedin\.com\/in\/[\w-]+\/?$/.test(profile.linkedin))
      e.linkedin = "Enter a valid LinkedIn URL (e.g. https://linkedin.com/in/yourname).";

    if (profile.about && profile.about.trim().length > 0 && profile.about.trim().length < 10)
      e.about = "About must be at least 10 characters.";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    try {
      const res = await fetch(`http://localhost:8080/api/alumni/${loggedInUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (!res.ok) throw new Error(await res.text());
      const updated = await res.json();
      localStorage.setItem("user", JSON.stringify(updated));
      setOpen(false);
      setSaveError("");
      setErrors({});
    } catch (e) {
      setSaveError(e.message);
    }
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
    <div className="profile-page">

      {/* LOGOUT MODAL */}
      <AnimatePresence>
        {showLogout && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(6,30,41,0.45)", backdropFilter: "blur(6px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.2 }}
              style={{ background: "#fff", padding: "28px 30px", borderRadius: "12px", width: "340px", textAlign: "center", boxShadow: "0 14px 35px rgba(6,30,41,0.15)", border: "1px solid #E5E7EB" }}>
              <div style={{ width: "50px", height: "50px", borderRadius: "12px", background: "#F3F4F4", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: "20px" }}>⎋</div>
              <h3 style={{ color: "#041822", marginBottom: "6px", fontSize: "18px", fontWeight: "600" }}>Confirm Logout</h3>
              <p style={{ fontSize: "13.5px", color: "#6B7280", marginBottom: "24px", lineHeight: "1.6" }}>You are about to logout from the Alumni Dashboard.</p>
              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={() => setShowLogout(false)} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "1px solid #E5E7EB", background: "#fff", color: "#041822", fontWeight: "500", cursor: "pointer" }}>Cancel</button>
                <button onClick={() => { localStorage.clear(); navigate("/login"); }} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "none", backgroundColor: "#1D546D", color: "white", fontWeight: "600", cursor: "pointer" }}>Logout</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER */}
      <header style={{ background: "#041822", borderBottom: "1px solid #0a2535", position: "sticky", top: 0, zIndex: 1000 }}>
        <div style={{ height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 40px", boxSizing: "border-box" }}>

          {/* LOGO */}
          <img src={logo} alt="GradLink" style={{ height: "42px", objectFit: "contain", cursor: "pointer" }} onClick={() => navigate("/alumni-dashboard")} />

          {/* NAV CENTER */}
          <div style={{ display: "flex", alignItems: "center", gap: "28px", fontSize: "14px", fontWeight: 500, marginLeft: "40px", flex: 1 }}>
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <span key={item.path} onClick={() => navigate(item.path)}
                  style={{ cursor: "pointer", color: isActive ? "#5F9598" : "#E2E8F0", fontWeight: isActive ? 600 : 500, borderBottom: isActive ? "2px solid #5F9598" : "2px solid transparent", paddingBottom: "4px", transition: "all 0.2s ease" }}>
                  {item.label}
                </span>
              );
            })}
          </div>

          {/* RIGHT ICONS */}
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <Badge badgeContent={notifCount || 0} color="error">
              <NotificationsNoneIcon style={{ color: "#E2E8F0", fontSize: "24px", cursor: "pointer" }} onClick={() => { if (notifCount > 0) { fetch(`http://localhost:8080/api/notifications/${loggedInUser.id}/read-all`, { method: "PATCH" }).then(() => setNotifCount(0)).catch(() => {}); } }} />
            </Badge>
            <ChatBubbleOutlineIcon onClick={() => navigate("/alumni-inbox")} style={{ color: "#E2E8F0", cursor: "pointer", fontSize: "24px" }} />
            <LogoutIcon onClick={() => setShowLogout(true)} style={{ color: "#E2E8F0", cursor: "pointer", fontSize: "24px" }} />
          </div>

        </div>
      </header>

      {/* COVER BANNER */}
      <div className="cover-banner" />

      {/* PROFILE HEADER CARD */}
      <div className="profile-header-card">
        <div className="profile-header-top">
          <div style={{ display: "flex", alignItems: "flex-end", gap: "20px", flex: 1 }}>
            <div className="profile-avatar-wrap">
              <Avatar className="profile-avatar">{profile.name ? profile.name.charAt(0).toUpperCase() : "A"}</Avatar>
            </div>
            <div className="profile-header-info">
              <h2>{profile.name || "Alumni Name"}</h2>
              <p className="job-title">{profile.jobTitle || "Job Title not set"}</p>
              <div className="profile-meta-row">
                {profile.department && (
                  <span className="meta-tag"><SchoolIcon style={{ fontSize: 13 }} />{profile.department}</span>
                )}
                {profile.batch && (
                  <span className="meta-tag"><WorkIcon style={{ fontSize: 13 }} />Batch {profile.batch}</span>
                )}
                <span className="verified-badge"><VerifiedIcon style={{ fontSize: 13 }} />Verified Alumni</span>
              </div>
            </div>
          </div>
          <Button variant="contained" startIcon={<EditIcon />} className="edit-btn" onClick={() => setOpen(true)}>
            Edit Profile
          </Button>
        </div>
      </div>

      {/* BODY GRID */}
      <div className="profile-body">

        {/* LEFT SIDEBAR */}
        <div>
          {/* Contact Card */}
          <div className="p-card">
            <p className="p-card-title">Contact Info</p>

            <div className="contact-item">
              <EmailIcon fontSize="small" style={{ color: "#1D546D", flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: "11px", color: "#9CA3AF", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px", marginBottom: "2px" }}>Email</p>
                <p style={{ fontSize: "13.5px", color: "#041822", wordBreak: "break-all" }}>{profile.email || "Not provided"}</p>
              </div>
            </div>

            <div className="contact-item">
              <PhoneIcon fontSize="small" style={{ color: "#1D546D", flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: "11px", color: "#9CA3AF", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px", marginBottom: "2px" }}>Phone</p>
                <p style={{ fontSize: "13.5px", color: "#041822" }}>{profile.phone || "Not provided"}</p>
              </div>
            </div>

            <div className="contact-item">
              <LinkedInIcon fontSize="small" style={{ color: "#1D546D", flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: "11px", color: "#9CA3AF", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.4px", marginBottom: "2px" }}>LinkedIn</p>
                {profile.linkedin
                  ? <a href={profile.linkedin} target="_blank" rel="noreferrer" style={{ fontSize: "13.5px", color: "#1D546D", textDecoration: "none", wordBreak: "break-all" }}>{profile.linkedin}</a>
                  : <p style={{ fontSize: "13.5px", color: "#041822" }}>Not provided</p>}
              </div>
            </div>
          </div>

          {/* Alumni ID Card */}
          <div className="alumni-id-card">
            <h4>🎓 Alumni ID Card</h4>
            <p><strong>Name:</strong> {profile.name || "N/A"}</p>
            <p><strong>Batch:</strong> {profile.batch || "N/A"}</p>
            <p><strong>Department:</strong> {profile.department || "N/A"}</p>
            <p><strong>ID:</strong> ALM-{profile.batch || "0000"}-{loggedInUser.id || "000"}</p>
            <Button
              variant="contained"
              startIcon={<DownloadIcon />}
              fullWidth
              className="download-btn"
              onClick={() => {
                const content = `ALUMNI ID CARD\n\nName: ${profile.name || "N/A"}\nBatch: ${profile.batch || "N/A"}\nDepartment: ${profile.department || "N/A"}\nID: ALM-${profile.batch || "0000"}-${loggedInUser.id || "000"}\nEmail: ${profile.email || "N/A"}`;
                const blob = new Blob([content], { type: "text/plain" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `AlumniID-${loggedInUser.id || "000"}.txt`;
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              Download ID
            </Button>
          </div>
        </div>

        {/* RIGHT CONTENT */}
        <div>
          {/* About Card */}
          <div className="p-card">
            <p className="p-card-title">About</p>
            <p className="about-text">{profile.about || "No bio added yet. Click Edit Profile to add your bio."}</p>
          </div>

          {/* Skills Card */}
          <div className="p-card">
            <p className="p-card-title">Skills</p>
            {profile.skills
              ? <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "4px" }}>
                  {profile.skills.split(",").map(s => s.trim()).filter(Boolean).map(skill => (
                    <span key={skill} style={{ background: "#E8F4F5", color: "#1D546D", padding: "4px 12px", borderRadius: "20px", fontSize: "13px", fontWeight: 500 }}>{skill}</span>
                  ))}
                </div>
              : <p style={{ fontSize: "13.5px", color: "#9CA3AF" }}>No skills added yet. Click Edit Profile to add your skills.</p>
            }
          </div>

          {/* Details Card */}
          <div className="p-card">
            <p className="p-card-title">Profile Details</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
              {[
                { label: "Full Name", value: profile.name },
                { label: "Job Title", value: profile.jobTitle },
                { label: "Department", value: profile.department },
                { label: "Batch", value: profile.batch },
                { label: "Email", value: profile.email },
                { label: "Phone", value: profile.phone },
              ].map((item) => (
                <div key={item.label}>
                  <p style={{ fontSize: "11px", fontWeight: 700, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "4px" }}>{item.label}</p>
                  <p style={{ fontSize: "14px", color: "#041822", fontWeight: 500 }}>{item.value || "—"}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* EDIT MODAL */}
      <Dialog open={open} onClose={() => { setOpen(false); setErrors({}); setSaveError(""); }} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogContent>
          {saveError && <p style={{ color: "#DC2626", fontSize: "13px", marginBottom: "8px", background: "#FEE2E2", padding: "8px 12px", borderRadius: 6 }}>⚠️ {saveError}</p>}
          <TextField fullWidth margin="normal" label="Full Name" name="name" value={profile.name} onChange={handleChange}
            error={!!errors.name} helperText={errors.name} required />
          <TextField fullWidth margin="normal" label="Job Title" name="jobTitle" value={profile.jobTitle} onChange={handleChange}
            error={!!errors.jobTitle} helperText={errors.jobTitle} />
          <TextField fullWidth margin="normal" label="Email" name="email" value={profile.email} onChange={handleChange}
            error={!!errors.email} helperText={errors.email} required />
          <TextField fullWidth margin="normal" label="Phone (10 digits)" name="phone" value={profile.phone}
            onChange={(e) => { const v = e.target.value.replace(/[^0-9]/g, "").slice(0, 10); setProfile({ ...profile, phone: v }); setErrors((p) => ({ ...p, phone: "" })); }}
            error={!!errors.phone} helperText={errors.phone || (profile.phone ? `${profile.phone.length}/10 digits` : "")} inputProps={{ maxLength: 10 }} />
          <TextField fullWidth margin="normal" label="Batch (Year)" name="batch" value={profile.batch} onChange={handleChange}
            error={!!errors.batch} helperText={errors.batch} required inputProps={{ maxLength: 4 }} />
          <TextField fullWidth select margin="normal" label="Department" name="department" value={profile.department} onChange={handleChange}
            error={!!errors.department} helperText={errors.department} required>
            {DEPARTMENTS.map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
          </TextField>
          <TextField fullWidth margin="normal" label="LinkedIn URL" name="linkedin" value={profile.linkedin} onChange={handleChange}
            error={!!errors.linkedin} helperText={errors.linkedin || "e.g. https://linkedin.com/in/yourname"} />
          <TextField fullWidth multiline rows={4} margin="normal" label="About" name="about" value={profile.about} onChange={handleChange}
            error={!!errors.about} helperText={errors.about || `${profile.about.length} characters`} />
          <TextField fullWidth margin="normal" label="Skills (comma-separated)" name="skills" value={profile.skills} onChange={handleChange}
            helperText="e.g. React, Java, Machine Learning" />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setOpen(false); setErrors({}); setSaveError(""); }}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} style={{ backgroundColor: "#1D546D" }}>Save Changes</Button>
        </DialogActions>
      </Dialog>

    </div>
  );
};

export default Profile;
