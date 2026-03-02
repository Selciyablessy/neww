import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import logoDark from "../assets/darktheme.png";
import logoLight from "../assets/gradlink-dark.png";
import {
  FiUserPlus,
  FiUsers,
  FiCalendar,
  FiUserCheck,
  FiBarChart2,
  FiUser,
  FiBookOpen,
} from "react-icons/fi";
import AlumniTable from "../components/AlumniTable";
import ChatBox from "../components/ChatBox";

const AlumniInteraction = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { colors } = useTheme();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  /* ========================== 🧠 CHAT STATES ========================== */
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [requests, setRequests] = useState({});
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState({});

  /* ========================== 🔎 FILTER STATES ========================== */
  const [search, setSearch] = useState("");
  const [domainFilter, setDomainFilter] = useState("All");

  /* ========================== 👨‍🎓 ALUMNI DATA ========================== */
  const alumni = [
    {
      id: 1,
      name: "Priya Sharma",
      company: "Google",
      domain: "Software Engineering",
      batch: "2019",
      mentorship: "Available",
    },
    {
      id: 2,
      name: "Karthik R",
      company: "Infosys",
      domain: "Data Science",
      batch: "2018",
      mentorship: "Busy",
    },
    {
      id: 3,
      name: "Ananya S",
      company: "Microsoft",
      domain: "Cloud Computing",
      batch: "2020",
      mentorship: "Available",
    },
  ];

  /* ========================== 🔍 FILTER OPTIONS ========================== */
  const domains = ["All", ...new Set(alumni.map((a) => a.domain))];

  const filteredAlumni = alumni.filter((a) => {
    const matchSearch =
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.company.toLowerCase().includes(search.toLowerCase());

    const matchDomain =
      domainFilter === "All" || a.domain === domainFilter;

    return matchSearch && matchDomain;
  });

  /* ========================== 🔗 CONNECT LOGIC ========================== */
  const handleConnect = (alumniObj) => {
    // ⭐ Select alumni so chat box opens
    setSelectedAlumni(alumniObj);

    // If already accepted, just open chat
    if (requests[alumniObj.id] === "ACCEPTED") return;

    // Send request
    setRequests((prev) => ({
      ...prev,
      [alumniObj.id]: "PENDING",
    }));

    // Simulate alumni acceptance (replace with backend later)
    setTimeout(() => {
      setRequests((prev) => ({
        ...prev,
        [alumniObj.id]: "ACCEPTED",
      }));
    }, 3000);
  };

  /* ========================== 💬 SEND MESSAGE ========================== */
  const handleSendMessage = () => {
    if (!message.trim() || !selectedAlumni) return;

    setMessages((prev) => ({
      ...prev,
      [selectedAlumni.id]: [
        ...(prev[selectedAlumni.id] || []),
        { sender: "faculty", text: message },
      ],
    }));

    setMessage("");
  };

  /* ========================== 🧭 NAV ITEMS ========================== */
  const navItems = [
    {
      label: "Manage Students",
      icon: <FiBookOpen size={16} />,
      path: "/manage-students",
    },
    {
      label: "Alumni Interaction",
      icon: <FiUsers size={16} />,
      path: "/alumni-interaction",
    },
    {
      label: "Manage Events",
      icon: <FiCalendar size={16} />,
      path: "/manage-events",
    },
    {
      label: "Mentorship Panel",
      icon: <FiUserCheck size={16} />,
      path: "/mentorship",
    },
    {
      label: "Reports & Analytics",
      icon: <FiBarChart2 size={16} />,
      path: "/reports",
    },
    {
      label: "Faculty Profile",
      icon: <FiUser size={16} />,
      path: "/faculty-profile",
    },
  ];

  /* ========================== 🎨 STYLES ========================== */
  const styles = {
    page: {
      fontFamily: "Segoe UI, sans-serif",
      background: colors.bg,
      minHeight: "100vh",
    },
    container: {
      maxWidth: "1250px",
      margin: "0 auto",
      padding: "0 24px",
    },
    header: {
      background: "#041822",
      borderBottom: `1px solid ${colors.border}`,
    },
    card: {
      background: colors.card,
      borderRadius: "14px",
      border: `1px solid ${colors.border}`,
      boxShadow: "0 6px 18px rgba(0,0,0,0.05)",
      overflow: "hidden",
    },
    tableGrid: {
      display: "grid",
      gridTemplateColumns: "2fr 2fr 2.2fr 1fr 1.6fr 1.6fr",
      alignItems: "center",
      padding: "18px 24px",
      columnGap: "18px",
    },
  };

  return (
    <div style={styles.page}>
      {/* ================= HEADER (YOUR ORIGINAL STYLE) ================= */}
      <header style={styles.header}>
        <div
          style={{
            ...styles.container,
            height: "64px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            onClick={() => navigate("/faculty-dashboard")}
            style={{
              display: "flex",
              alignItems: "center",
              cursor: "pointer",
              gap: "8px",
            }}
          >
            <img
              src={logoLight}
              alt="GradLink"
              style={{
                height: "48px",
                width: "auto",
                objectFit: "contain",
                display: "block",
              }}
            />
          </div>

          {/* Navigation with Active Underline */}
          <nav
            style={{
              display: "flex",
              alignItems: "center",
              gap: "26px",
              fontSize: "14px",
              fontWeight: "500",
            }}
          >
            {navItems.map((item, i) => {
              const isActive = location.pathname === item.path;

              return (
                <div
                  key={i}
                  onClick={() => navigate(item.path)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    cursor: "pointer",
                    color: isActive ? colors.accent : "#E2E8F0",
                    fontWeight: isActive ? "600" : "500",
                    borderBottom: isActive
                      ? `2px solid ${colors.accent}`
                      : "2px solid transparent",
                    paddingBottom: "4px",
                    transition: "all 0.2s ease",
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center" }}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>
              );
            })}
          </nav>
        </div>
      </header>

      {/* ================= MAIN ================= */}
      <div
        style={{
          ...styles.container,
          paddingTop: "28px",
          paddingBottom: "40px",
        }}
      >
        <h1 style={{ margin: 0, fontSize: "26px", color: colors.textPrimary }}>
          Alumni Interaction
        </h1>
        <p style={{ color: colors.textPrimary, marginBottom: "24px" }}>
          Connect with alumni for mentorship, networking, and collaboration.
        </p>

        {/* FILTER PANEL */}
        <div
          style={{
            ...styles.card,
            padding: "18px",
            marginBottom: "22px",
            display: "flex",
            gap: "14px",
            flexWrap: "wrap",
          }}
        >
          <input
            type="text"
            placeholder="Search by name or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              flex: "1 1 280px",
              padding: "11px 14px",
              borderRadius: "8px",
              border: `1px solid ${colors.border}`,
              outline: "none",
              fontSize: "14px",
            }}
          />

          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            style={{
              padding: "10px 14px",
              borderRadius: "8px",
              border: `1px solid ${colors.border}`,
              background: "#fff",
              cursor: "pointer",
            }}
          >
            {domains.map((d, i) => (
              <option key={i} value={d}>
                {d === "All" ? "All Domains" : d}
              </option>
            ))}
          </select>

          <button
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "10px 16px",
              borderRadius: "8px",
              border: "none",
              background: colors.secondary,
              color: "#fff",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            <FiUserPlus /> Invite Alumni
          </button>
        </div>

        {/* ⭐ TABLE COMPONENT */}
        <AlumniTable
          filteredAlumni={filteredAlumni}
          styles={styles}
          colors={colors}
          requests={requests}
          handleConnect={handleConnect}
          setSelectedAlumni={setSelectedAlumni}
        />

        {/* ⭐ CHAT BOX (OPENS BELOW TABLE) */}
        <ChatBox
          selectedAlumni={selectedAlumni}
          requests={requests}
          messages={messages}
          message={message}
          setMessage={setMessage}
          handleSendMessage={handleSendMessage}
          colors={colors}
          styles={styles}
        />
      </div>
    </div>
  );
};

export default AlumniInteraction;