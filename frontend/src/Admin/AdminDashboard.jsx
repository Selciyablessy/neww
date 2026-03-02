import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import {
  FiUsers,
  FiBell,
  FiCalendar,
  FiCheckCircle,
  FiTrendingUp,
  FiSun,
  FiMoon,
} from "react-icons/fi";
import {
  LineChart,
  Line,
  XAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import logo from "../assets/sample.png";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [notifications] = useState(7);
  const [showLogout, setShowLogout] = useState(false);
  const { theme, toggleTheme, colors } = useTheme();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const analyticsData = [
    { month: "Jan", users: 120 },
    { month: "Feb", users: 210 },
    { month: "Mar", users: 320 },
    { month: "Apr", users: 450 },
    { month: "May", users: 580 },
    { month: "Jun", users: 720 },
  ];

  const stats = [
    {
      title: "Total Alumni",
      value: "1,240",
      icon: <FiUsers size={26} />,
      color: "#1D546D",
    },
    {
      title: "Active Users",
      value: "320",
      icon: <FiTrendingUp size={26} />,
      color: "#0EA5E9",
    },
    {
      title: "Events Hosted",
      value: "28",
      icon: <FiCalendar size={26} />,
      color: "#10B981",
    },
    {
      title: "Pending Approvals",
      value: "12",
      icon: <FiCheckCircle size={26} />,
      color: "#F59E0B",
    },
  ];

  const quickActions = [
    { title: "Manage Alumni", path: "/admin/manage-alumni" },
    { title: "Manage Faculty", path: "/admin/manage-faculty" },
    { title: "Manage Students", path: "/admin/manage-students" },
    { title: "User Approvals", path: "/admin/approvals" },
    { title: "Profile Settings", path: "/admin-profile" },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: colors.bg,
        fontFamily: "Segoe UI, sans-serif",
      }}
    >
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
                background: colors.card,
                padding: "28px 30px",
                borderRadius: "12px",
                width: "340px",
                textAlign: "center",
                boxShadow: "0 14px 35px rgba(6,30,41,0.15)",
                border: `1px solid ${colors.border}`,
              }}
            >
              <div
                style={{
                  width: "50px",
                  height: "50px",
                  borderRadius: "12px",
                  background: colors.bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 16px",
                  fontSize: "20px",
                  color: colors.textPrimary,
                  fontWeight: "600",
                }}
              >
                ⎋
              </div>

              <h3
                style={{
                  color: colors.textPrimary,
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
                  color: colors.textSecondary,
                  marginBottom: "24px",
                  lineHeight: "1.6",
                }}
              >
                You are about to logout from the Admin Dashboard.
                Please confirm to continue.
              </p>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  onClick={() => setShowLogout(false)}
                  style={{
                    flex: 1,
                    padding: "10px",
                    borderRadius: "8px",
                    border: `1px solid ${colors.border}`,
                    background: colors.card,
                    color: colors.textPrimary,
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

      <header
        style={{
          background: colors.headerBg,
          height: "64px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          color: colors.headerText,
          padding: "0 30px",
        }}
      >
        <img
          src={logo}
          alt="GradLink"
          style={{ height: 45, cursor: "pointer" }}
          onClick={() => navigate("/admin-dashboard")}
        />

        <div style={{ display: "flex", alignItems: "center", gap: "25px" }}>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/manage-alumni")}>Alumni</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/manage-faculty")}>Faculty</span>
          <span style={{ cursor: "pointer" }} onClick={() => navigate("/admin/manage-students")}>Students</span>

          <div style={{ position: "relative" }}>
            <FiBell size={22} color={colors.headerText} />
            <span
              style={{
                position: "absolute",
                top: "-8px",
                right: "-10px",
                background: "red",
                borderRadius: "50%",
                padding: "2px 6px",
                fontSize: "10px",
              }}
            >
              {notifications}
            </span>
          </div>

          <div onClick={toggleTheme} style={{ cursor: "pointer", display: "flex", alignItems: "center" }}>
            {theme === "light" ? <FiMoon size={22} color={colors.headerText} /> : <FiSun size={22} color={colors.headerText} />}
          </div>

          <button
            onClick={() => setShowLogout(true)}
            style={{
              background: colors.accent,
              border: "none",
              padding: "8px 16px",
              borderRadius: "8px",
              color: "#fff",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <div style={{ padding: "30px 40px" }}>
        <h2 style={{ color: colors.textPrimary, marginBottom: "5px" }}>
          Welcome back, Admin 👋
        </h2>
        <p style={{ color: colors.textSecondary }}>
          Here's what's happening in your alumni portal today.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "20px",
            marginTop: "30px",
          }}
        >
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              whileHover={{ y: -8, scale: 1.02 }}
              style={{
                background: colors.card,
                borderRadius: "16px",
                padding: "24px",
                boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <h3 style={{ margin: 0, color: stat.color }}>
                  {stat.value}
                </h3>
                <p style={{ margin: 0, color: colors.textSecondary }}>
                  {stat.title}
                </p>
              </div>
              <div
                style={{
                  background: `${stat.color}20`,
                  padding: "12px",
                  borderRadius: "12px",
                  color: stat.color,
                }}
              >
                {stat.icon}
              </div>
            </motion.div>
          ))}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 1fr",
            gap: "25px",
            marginTop: "35px",
          }}
        >
          <div
            style={{
              background: colors.card,
              borderRadius: "16px",
              padding: "25px",
              boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
            }}
          >
            <h3 style={{ marginBottom: "20px", color: colors.textPrimary }}>
              User Growth Analytics
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analyticsData}>
                <XAxis dataKey="month" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke="#1D546D"
                  strokeWidth={3}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div
            style={{
              background: colors.card,
              borderRadius: "16px",
              padding: "25px",
              boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
            }}
          >
            <h3 style={{ marginBottom: "15px", color: colors.textPrimary }}>
              Quick Actions
            </h3>
            {quickActions.map((action, i) => (
              <motion.div
                key={i}
                whileHover={{ x: 5 }}
                onClick={() => navigate(action.path)}
                style={{
                  padding: "12px",
                  borderRadius: "10px",
                  marginBottom: "10px",
                  cursor: "pointer",
                  background: colors.bg,
                  fontWeight: "500",
                  color: colors.textPrimary,
                }}
              >
                {action.title}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
