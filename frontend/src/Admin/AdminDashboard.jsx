import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiUsers, FiBell, FiCalendar, FiCheckCircle, FiTrendingUp, FiMessageSquare } from "react-icons/fi";
import { LineChart, Line, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import logo from "../assets/sample.png";

const colors = {
  bg: "#F4F7FA",
  card: "#FFFFFF",
  header: "#0F0E0E",
  textPrimary: "#0F0E0E",
  textSecondary: "#6B7280",
  accent: "#1D546D",
  border: "#E5E7EB",
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [notifications] = useState(0);
  const [showLogout, setShowLogout] = useState(false);
  const [queries, setQueries] = useState([]);
  const [querySearch, setQuerySearch] = useState("");
  const [queryRole, setQueryRole] = useState("All");
  const [stats, setStats] = useState({ totalAlumni: 0, totalFaculty: 0, totalStudents: 0, totalEvents: 0, pendingAlumni: 0, pendingFaculty: 0, pendingStudents: 0, activeMentorships: 0 });

  useEffect(() => {
    window.scrollTo(0, 0);
    fetch("http://localhost:8080/api/contact/all")
      .then((res) => res.ok ? res.json() : [])
      .then((data) => setQueries(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Failed to fetch queries:", err));
    fetch("http://localhost:8080/api/admin/stats")
      .then((res) => res.ok ? res.json() : {})
      .then((data) => setStats(s => ({ ...s, ...data })))
      .catch(() => {});
  }, []);

  const roleColor = (role) => {
    switch (role) {
      case "Alumni":  return { bg: "#3B82F620", color: "#3B82F6" };
      case "Faculty": return { bg: "#8B5CF620", color: "#8B5CF6" };
      case "Student": return { bg: "#10B98120", color: "#10B981" };
      case "Admin":   return { bg: "#F59E0B20", color: "#F59E0B" };
      default:        return { bg: "#E5E7EB",   color: "#6B7280" };
    }
  };

  const recentQueries = [...queries]
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
    .slice(0, 1);

  const filteredQueries = recentQueries.filter((q) => {
    const matchSearch =
      q.name.toLowerCase().includes(querySearch.toLowerCase()) ||
      q.email.toLowerCase().includes(querySearch.toLowerCase()) ||
      q.message.toLowerCase().includes(querySearch.toLowerCase());
    const matchRole = queryRole === "All" || q.role === queryRole;
    return matchSearch && matchRole;
  });

  const analyticsData = [
    { month: "Jan", users: 120 },
    { month: "Feb", users: 210 },
    { month: "Mar", users: 320 },
    { month: "Apr", users: 450 },
    { month: "May", users: 580 },
    { month: "Jun", users: 720 },
  ];

  const statCards = [
    { title: "Total Alumni", value: stats.totalAlumni, icon: <FiUsers size={26} />, color: "#1D546D" },
    { title: "Total Faculty", value: stats.totalFaculty, icon: <FiTrendingUp size={26} />, color: "#0EA5E9" },
    { title: "Total Students", value: stats.totalStudents, icon: <FiUsers size={26} />, color: "#10B981" },
    { title: "Total Events", value: stats.totalEvents, icon: <FiCalendar size={26} />, color: "#8B5CF6" },
    { title: "Pending Approvals", value: stats.pendingAlumni + stats.pendingFaculty + stats.pendingStudents, icon: <FiCheckCircle size={26} />, color: "#F59E0B" },
    { title: "Active Mentorships", value: stats.activeMentorships, icon: <FiTrendingUp size={26} />, color: "#EF4444" },
  ];

  const quickActions = [
    { title: "Manage Alumni", path: "/admin/manage-alumni" },
    { title: "Manage Faculty", path: "/admin/manage-faculty" },
    { title: "Manage Students", path: "/admin/manage-students" },
    { title: "View All Events", path: "/admin/events" },
    { title: "User Approvals", path: "/admin/approvals" },
    { title: "View Queries", path: "/admin/queries" },
    { title: "Inbox", path: "/admin/inbox" },
    { title: "Profile Settings", path: "/admin-profile" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, fontFamily: "Segoe UI, sans-serif" }}>

      <AnimatePresence>
        {showLogout && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(6,30,41,0.45)", backdropFilter: "blur(6px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} transition={{ duration: 0.2 }}
              style={{ background: colors.card, padding: "28px 30px", borderRadius: "12px", width: "340px", textAlign: "center", boxShadow: "0 14px 35px rgba(6,30,41,0.15)", border: `1px solid ${colors.border}` }}
            >
              <div style={{ width: "50px", height: "50px", borderRadius: "12px", background: colors.bg, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: "20px", fontWeight: "600" }}>⎋</div>
              <h3 style={{ color: colors.textPrimary, marginBottom: "6px", fontSize: "18px", fontWeight: "600" }}>Confirm Logout</h3>
              <p style={{ fontSize: "13.5px", color: colors.textSecondary, marginBottom: "24px", lineHeight: "1.6" }}>
                You are about to logout from the Admin Dashboard. Please confirm to continue.
              </p>
              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={() => setShowLogout(false)} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: `1px solid ${colors.border}`, background: colors.card, color: colors.textPrimary, fontWeight: "500", cursor: "pointer" }}>Cancel</button>
                <button onClick={() => navigate("/login")} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: "none", backgroundColor: colors.accent, color: "white", fontWeight: "600", cursor: "pointer" }}>Logout</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <header style={{ background: colors.header, height: "64px", display: "flex", justifyContent: "space-between", alignItems: "center", color: "#fff", padding: "0 30px" }}>
        <img src={logo} alt="GradLink" style={{ height: 45, cursor: "pointer" }} onClick={() => navigate("/admin-dashboard")} />
        <div style={{ display: "flex", alignItems: "center", gap: "25px" }}>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/manage-alumni")}>Alumni</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/manage-faculty")}>Faculty</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/manage-students")}>Students</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/events")}>Events</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/queries")}>Queries</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/inbox")}>Inbox</span>
          <div style={{ position: "relative" }}>
            <FiBell size={22} color="#fff" />
            <span style={{ position: "absolute", top: "-8px", right: "-10px", background: "red", borderRadius: "50%", padding: "2px 6px", fontSize: "10px" }}>{notifications}</span>
          </div>
          <button onClick={() => setShowLogout(true)} style={{ background: colors.accent, border: "none", padding: "8px 16px", borderRadius: "8px", color: "#fff", cursor: "pointer", fontWeight: "600" }}>Logout</button>
        </div>
      </header>

      <div style={{ padding: "30px 40px" }}>
        <h2 style={{ color: colors.textPrimary, marginBottom: "5px" }}>Welcome back, Admin 👋</h2>
        <p style={{ color: colors.textSecondary }}>Here's what's happening in your alumni portal today.</p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px", marginTop: "30px" }}>
          {statCards.map((stat, index) => (
            <motion.div key={index} whileHover={{ y: -8, scale: 1.02 }}
              style={{ background: colors.card, borderRadius: "16px", padding: "24px", boxShadow: "0 10px 25px rgba(0,0,0,0.08)", display: "flex", justifyContent: "space-between", alignItems: "center" }}
            >
              <div>
                <h3 style={{ margin: 0, color: stat.color }}>{stat.value}</h3>
                <p style={{ margin: 0, color: colors.textSecondary }}>{stat.title}</p>
              </div>
              <div style={{ background: `${stat.color}20`, padding: "12px", borderRadius: "12px", color: stat.color }}>{stat.icon}</div>
            </motion.div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "25px", marginTop: "35px" }}>
          <div style={{ background: colors.card, borderRadius: "16px", padding: "25px", boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}>
            <h3 style={{ marginBottom: "20px", color: colors.textPrimary }}>User Growth Analytics</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analyticsData}>
                <XAxis dataKey="month" />
                <Tooltip />
                <Line type="monotone" dataKey="users" stroke="#1D546D" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div style={{ background: colors.card, borderRadius: "16px", padding: "25px", boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}>
            <h3 style={{ marginBottom: "15px", color: colors.textPrimary }}>Quick Actions</h3>
            {quickActions.map((action, i) => (
              <motion.div key={i} whileHover={{ x: 5 }} onClick={() => navigate(action.path)}
                style={{ padding: "12px", borderRadius: "10px", marginBottom: "10px", cursor: "pointer", background: colors.bg, fontWeight: "500", color: colors.textPrimary }}
              >
                {action.title}
              </motion.div>
            ))}
          </div>
        {/* Queries Section */}
        <div style={{ background: colors.card, borderRadius: "16px", padding: "25px", boxShadow: "0 10px 30px rgba(0,0,0,0.08)", marginTop: "35px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <FiMessageSquare size={20} color={colors.accent} />
              <h3 style={{ margin: 0, color: colors.textPrimary }}>Recent Queries</h3>
              <span style={{ background: "#1D546D20", color: colors.accent, borderRadius: "12px", padding: "2px 10px", fontSize: "12px", fontWeight: "600" }}>Latest</span>
            </div>
            <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
              <input
                type="text"
                placeholder="Search queries..."
                value={querySearch}
                onChange={(e) => setQuerySearch(e.target.value)}
                style={{ padding: "8px 14px", borderRadius: "8px", border: "1px solid #E5E7EB", fontSize: "13px", width: "200px" }}
              />
              <div style={{ display: "flex", gap: "6px" }}>
                {["All", "Alumni", "Faculty", "Student", "Admin"].map((role) => (
                  <button key={role} onClick={() => setQueryRole(role)}
                    style={{ padding: "6px 12px", borderRadius: "20px", border: "1px solid #E5E7EB", cursor: "pointer", fontSize: "12px", fontWeight: "500",
                      background: queryRole === role ? colors.accent : "#fff",
                      color: queryRole === role ? "#fff" : colors.textSecondary }}
                  >{role}</button>
                ))}
              </div>
            </div>
          </div>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #E5E7EB" }}>
                {["#", "Name", "Email", "Role", "Message", "Submitted At"].map((h) => (
                  <th key={h} style={{ padding: "10px 12px", textAlign: "left", color: colors.textPrimary, fontWeight: "600", fontSize: "13px" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredQueries.length === 0 ? (
                <tr><td colSpan={6} style={{ padding: "30px", textAlign: "center", color: colors.textSecondary }}>No queries found.</td></tr>
              ) : (
                filteredQueries.map((q, i) => {
                  const rc = roleColor(q.role);
                  return (
                    <tr key={q.id} style={{ borderBottom: "1px solid #E5E7EB" }}>
                      <td style={{ padding: "10px 12px", color: colors.textSecondary, fontSize: "13px" }}>{i + 1}</td>
                      <td style={{ padding: "10px 12px", fontWeight: "500", fontSize: "14px" }}>{q.name}</td>
                      <td style={{ padding: "10px 12px", color: colors.textSecondary, fontSize: "13px" }}>{q.email}</td>
                      <td style={{ padding: "10px 12px" }}>
                        <span style={{ padding: "4px 12px", borderRadius: "12px", fontSize: "12px", fontWeight: "600", background: rc.bg, color: rc.color }}>{q.role}</span>
                      </td>
                      <td style={{ padding: "10px 12px", maxWidth: "300px", fontSize: "13px", color: "#374151", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{q.message}</td>
                      <td style={{ padding: "10px 12px", color: colors.textSecondary, fontSize: "13px", whiteSpace: "nowrap" }}>
                        {q.submittedAt ? new Date(q.submittedAt).toLocaleString() : "—"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          <div style={{ marginTop: "16px", textAlign: "right" }}>
            <button onClick={() => navigate("/admin/queries")}
              style={{ padding: "8px 20px", background: colors.accent, color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "13px" }}>
              View All Queries
            </button>
          </div>
        </div>

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
