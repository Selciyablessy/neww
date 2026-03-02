import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import logo from "../assets/gradlink-dark.png";
import {
  FiUsers,
  FiUserCheck,
  FiBriefcase,
  FiBook,
  FiUser,
  FiList,
} from "react-icons/fi";

const StudentLayoutHeader = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const colors = {
    primary: "#041822",
    accent: "#5F9598",
    navText: "#E2E8F0",
    border: "#E5E7EB",
  };

  const navItems = [
    { label: "Alumni List", icon: <FiUsers size={16} />, path: "/alumni-list" },
    { label: "Request Mentorship", icon: <FiUserCheck size={16} />, path: "/request-mentorship" },
    { label: "My Mentorship", icon: <FiList size={16} />, path: "/my-mentorship" },
    { label: "Workshops", icon: <FiBook size={16} />, path: "/student-workshops" },
    { label: "Internships", icon: <FiBriefcase size={16} />, path: "/student-internships" },
    { label: "Profile", icon: <FiUser size={16} />, path: "/student-profile" },
  ];

  const container = {
    maxWidth: "1250px",
    margin: "0 auto",
    padding: "0 24px",
  };

  return (
    <header
      style={{
        background: colors.primary,
        borderBottom: `1px solid ${colors.border}`,
      }}
    >
      <div
        style={{
          ...container,
          height: "64px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          onClick={() => navigate("/student-dashboard")}
          style={{
            display: "flex",
            alignItems: "center",
            cursor: "pointer",
          }}
        >
          <img
            src={logo}
            alt="GradLink Logo"
            style={{
              height: "48px",
              objectFit: "contain",
            }}
          />
        </div>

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
                  color: isActive ? colors.accent : colors.navText,
                  fontWeight: isActive ? "600" : "500",
                  borderBottom: isActive
                    ? `2px solid ${colors.accent}`
                    : "2px solid transparent",
                  paddingBottom: "4px",
                  transition: "all 0.2s ease",
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </div>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

export default StudentLayoutHeader;
