import React, { useState, useEffect } from "react";
import { Avatar, Badge } from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import SearchIcon from "@mui/icons-material/Search";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import logo from "../assets/gradlink-dark.png";
import "./AlumniDirectory.css";

const AVATAR_COLORS = ["#1D546D", "#5F9598", "#2E7D8C", "#3A6B7A", "#4A8FA3", "#1B6B7A"];

const AlumniDirectory = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const loggedInUser = JSON.parse(localStorage.getItem("user") || "{}");
  const [showLogout, setShowLogout] = useState(false);
  const [alumniData, setAlumniData] = useState([]);
  const [search, setSearch] = useState("");
  const [batchFilter, setBatchFilter] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [batches, setBatches] = useState([]);
  const DEPARTMENTS = ["CSE", "EEE", "ECE", "CIVIL", "MECH", "IT", "AIDS"];
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetch(`http://localhost:8080/api/alumni/${loggedInUser.id}`)
      .then((r) => r.ok ? r.json() : null)
      .then((data) => { if (data?.id) localStorage.setItem("user", JSON.stringify(data)); })
      .catch(() => {})
      .finally(() => fetchDirectory());
  }, []);

  const fetchDirectory = (name = "", batch = "", department = "") => {
    setLoading(true);
    const params = new URLSearchParams();
    if (name) params.append("name", name);
    if (batch) params.append("batch", batch);
    if (department) params.append("department", department);
    fetch(`http://localhost:8080/api/alumni/search?${params.toString()}`)
      .then((r) => r.ok ? r.json() : [])
      .then((data) => {
        if (!Array.isArray(data)) return;
        const others = data.filter((a) => a.id !== loggedInUser.id);
        setAlumniData(others);
        if (!name && !batch && !department) {
          setBatches([...new Set(others.map((a) => a.batch).filter(Boolean))].sort());
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  const handleSearch = () => fetchDirectory(search, batchFilter, deptFilter);
  const handleReset = () => {
    setSearch(""); setBatchFilter(""); setDeptFilter("");
    fetchDirectory();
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
      {/* LOGOUT MODAL */}
      <AnimatePresence>
        {showLogout && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(6,30,41,0.5)", backdropFilter: "blur(6px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.2 }}
              style={{ background: "#fff", padding: "28px 30px", borderRadius: "14px", width: "340px", textAlign: "center", boxShadow: "0 14px 35px rgba(6,30,41,0.18)", border: "1px solid #E5E7EB" }}>
              <div style={{ width: 50, height: 50, borderRadius: 12, background: "#f0f4f8", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 20 }}>⎋</div>
              <h3 style={{ color: "#041822", marginBottom: 6, fontSize: 18, fontWeight: 600 }}>Confirm Logout</h3>
              <p style={{ fontSize: 13.5, color: "#6B7280", marginBottom: 24, lineHeight: 1.6 }}>You are about to logout from the Alumni Dashboard.</p>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setShowLogout(false)} style={{ flex: 1, padding: 10, borderRadius: 8, border: "1px solid #E5E7EB", background: "#fff", color: "#041822", fontWeight: 500, cursor: "pointer" }}>Cancel</button>
                <button onClick={() => { localStorage.clear(); navigate("/login"); }} style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: "#1D546D", color: "white", fontWeight: 600, cursor: "pointer" }}>Logout</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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

      {/* PAGE */}
      <div className="dir-page">
        {/* PAGE HEADER */}
        <div className="dir-page-header">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div className="dir-header-icon"><PeopleAltOutlinedIcon style={{ fontSize: 22, color: "#5F9598" }} /></div>
            <div>
              <h2 className="dir-title">Alumni Directory</h2>
              <p className="dir-subtitle">{loading ? "Loading..." : `${alumniData.length} alumni found`}</p>
            </div>
          </div>
        </div>

        {/* FILTERS */}
        <div className="dir-filters">
          <div className="dir-search-wrap">
            <SearchIcon style={{ color: "#9CA3AF", fontSize: 18, position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
            <input
              className="dir-search-input"
              type="text"
              placeholder="Search by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
          </div>
          <select className="dir-select" value={batchFilter} onChange={(e) => { setBatchFilter(e.target.value); fetchDirectory(search, e.target.value, deptFilter); }}>
            <option value="">All Batches</option>
            {batches.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
          <select className="dir-select" value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); fetchDirectory(search, batchFilter, e.target.value); }}>
            <option value="">All Departments</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <button className="dir-btn-primary" onClick={handleSearch}>Search</button>
          <button className="dir-btn-ghost" onClick={handleReset}>Reset</button>
        </div>

        {/* GRID */}
        {loading ? (
          <div className="dir-empty">Loading alumni...</div>
        ) : alumniData.length === 0 ? (
          <div className="dir-empty">No alumni found.</div>
        ) : (
          <div className="dir-grid">
            {alumniData.map((alumni, i) => {
              const color = AVATAR_COLORS[i % AVATAR_COLORS.length];
              return (
                <motion.div
                  className="dir-card"
                  key={alumni.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.04 }}
                  whileHover={{ y: -4, boxShadow: "0 8px 28px rgba(4,24,34,0.12)" }}
                >
                  <div className="dir-card-banner" style={{ background: `linear-gradient(135deg, ${color}cc, #041822)` }} />
                  <Avatar className="dir-avatar" style={{ background: color, fontSize: 26, fontWeight: 700 }}>
                    {alumni.name?.charAt(0)?.toUpperCase() || "A"}
                  </Avatar>
                  <h3 className="dir-card-name">{alumni.name}</h3>
                  <p className="dir-card-meta">
                    {alumni.department || "—"}{alumni.batch ? ` · ${alumni.batch}` : ""}
                  </p>
                  <p className="dir-card-job">{alumni.jobTitle || "Alumni"}</p>
                  <div className="dir-card-actions">
                    <button className="dir-card-btn-outline" onClick={() => navigate(`/alumni/${alumni.id}`)}>View Profile</button>
                    <button className="dir-card-btn-fill" style={{ background: color }} onClick={() => navigate(`/alumni-inbox?connectWith=${alumni.id}`)}>Message</button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};

export default AlumniDirectory;
