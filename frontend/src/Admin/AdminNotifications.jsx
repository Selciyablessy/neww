import React from "react";
import { useNavigate } from "react-router-dom";
import NotificationPage from "../components/NotificationPage";
import AdminHeader from "./AdminHeader";

const AdminNotifications = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    <div style={{ minHeight: "100vh", background: "#F0F4F8", fontFamily: "Segoe UI, sans-serif" }}>
      <AdminHeader />
      <NotificationPage userId={user.id} role="Admin" onBack={() => navigate("/admin-dashboard")} />
    </div>
  );
};

export default AdminNotifications;
