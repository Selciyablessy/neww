import React, { useState, useEffect } from "react";
import { Avatar, Badge } from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import LogoutIcon from "@mui/icons-material/Logout";
import logo from "../assets/gradlink-dark.png";
import "./AlumniDirectory.css";

const AlumniDirectory = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showLogout, setShowLogout] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const alumniData = [
    { id: 1, name: "Meena R", batch: "2018", department: "CSE", company: "Infosys" },
    { id: 2, name: "Karthik S", batch: "2017", department: "IT", company: "TCS" },
    { id: 3, name: "Rahul P", batch: "2019", department: "ECE", company: "Wipro" },
  ];

  const [search, setSearch] = useState("");
  const [batchFilter, setBatchFilter] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [connections, setConnections] = useState({});

  const handleConnect = (id) => {
    setConnections((prev) => ({
      ...prev,
      [id]: "pending",
    }));
  };

  const handleCancel = (id) => {
    setConnections((prev) => ({
      ...prev,
      [id]: "none",
    }));
  };

  const handleAccept = (id) => {
    setConnections((prev) => ({
      ...prev,
      [id]: "connected",
    }));
  };

  const filteredAlumni = alumniData.filter(
    (alumni) =>
      alumni.name.toLowerCase().includes(search.toLowerCase()) &&
      (batchFilter === "" || alumni.batch === batchFilter) &&
      (deptFilter === "" || alumni.department === deptFilter)
  );

  const renderConnectButton = (id) => {
    const status = connections[id] || "none";

    if (status === "none") {
      return (
        <button className="connect-btn" onClick={() => handleConnect(id)}>
          Connect
        </button>
      );
    }

    if (status === "pending") {
      return (
        <button className="pending-btn" onClick={() => handleCancel(id)}>
          Pending ✓
        </button>
      );
    }

    if (status === "connected") {
      return (
        <button className="connected-btn">
          Connected ✓
        </button>
      );
    }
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

      <div className="directory-container">
        <h2>Alumni Directory</h2>

        <div className="filters">
          <input
            type="text"
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select onChange={(e) => setBatchFilter(e.target.value)}>
            <option value="">All Batches</option>
            <option value="2017">2017</option>
            <option value="2018">2018</option>
            <option value="2019">2019</option>
          </select>

          <select onChange={(e) => setDeptFilter(e.target.value)}>
            <option value="">All Departments</option>
            <option value="CSE">CSE</option>
            <option value="IT">IT</option>
            <option value="ECE">ECE</option>
          </select>
        </div>

        <div className="alumni-grid">
          {filteredAlumni.map((alumni) => (
            <div className="alumni-card" key={alumni.id}>
              <Avatar className="alumni-avatar">
                {alumni.name.charAt(0)}
              </Avatar>

              <h3>{alumni.name}</h3>
              <p>{alumni.department} • {alumni.batch}</p>
              <p className="company">{alumni.company}</p>

              <div className="card-buttons">
                <button
                  className="view-btn"
                  onClick={() => navigate(`/alumni/${alumni.id}`)}
                >
                  View Profile
                </button>

                {renderConnectButton(alumni.id)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default AlumniDirectory;
