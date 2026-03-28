import React from "react";
import { useNavigate } from "react-router-dom";
import NotificationPage from "../components/NotificationPage";
import AlumniHeader from "./AlumniHeader";

const navItems = [
  { label: "Dashboard",   path: "/alumni-dashboard" },
  { label: "Profile",     path: "/alumni-profile" },
  { label: "Mentorship",  path: "/alumni-mentorship" },
  { label: "Internships", path: "/alumni-internships" },
  { label: "Workshops",   path: "/alumni-workshops" },
  { label: "Badges",      path: "/alumni-badges" },
  { label: "Inbox",       path: "/alumni-inbox" },
  { label: "Notifications", path: "/alumni-notifications" },
];

const AlumniNotifications = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    <div style={{ minHeight: "100vh", background: "#F0F4F8", fontFamily: "Segoe UI, sans-serif" }}>
      <AlumniHeader />
      <NotificationPage userId={user.id} role="Alumni" onBack={() => navigate("/alumni-dashboard")} />
    </div>
  );
};

export default AlumniNotifications;
