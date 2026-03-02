import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FiHome,
  FiUsers,
  FiUserCheck,
  FiList,
  FiBook,
  FiBriefcase,
  FiUser,
} from "react-icons/fi";

const StudentSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const colors = {
    primary: "#041822",
    secondary: "#1D546D",
    accent: "#5F9598",
  };

  const navItems = [
    { icon: <FiHome size={22} />, path: "/student-dashboard", label: "Home" },
    { icon: <FiUsers size={22} />, path: "/alumni-list", label: "Alumni" },
    { icon: <FiUserCheck size={22} />, path: "/request-mentorship", label: "Request" },
    { icon: <FiList size={22} />, path: "/my-mentorship", label: "Sessions" },
    { icon: <FiBook size={22} />, path: "/student-workshops", label: "Workshops" },
    { icon: <FiBriefcase size={22} />, path: "/student-internships", label: "Internships" },
    { icon: <FiUser size={22} />, path: "/student-profile", label: "Profile" },
  ];

  return (
    <aside
      style={{
        width: "90px",
        background: colors.primary,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: "24px",
        gap: "8px",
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
              flexDirection: "column",
              alignItems: "center",
              gap: "4px",
              cursor: "pointer",
              padding: "8px",
            }}
          >
            <div
              style={{
                width: "56px",
                height: "56px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "12px",
                background: isActive ? colors.accent : "transparent",
                color: "#E2E8F0",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.background = colors.secondary;
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.background = "transparent";
              }}
            >
              {item.icon}
            </div>
            <span
              style={{
                fontSize: "10px",
                color: isActive ? colors.accent : "#94A3B8",
                fontWeight: isActive ? "600" : "500",
                textAlign: "center",
              }}
            >
              {item.label}
            </span>
          </div>
        );
      })}
    </aside>
  );
};

export default StudentSidebar;
