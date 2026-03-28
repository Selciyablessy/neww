import React from "react";
import { useNavigate } from "react-router-dom";
import NotificationPage from "../components/NotificationPage";
import FacultyHeader from "./FacultyHeader";

const Notifications = () => {
  const navigate = useNavigate();
  const faculty = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    <div style={{ minHeight: "100vh", background: "#F0F4F8", fontFamily: "Segoe UI, sans-serif" }}>
      <FacultyHeader />
      <NotificationPage userId={faculty.id} role="Faculty" onBack={() => navigate("/faculty-dashboard")} />
    </div>
  );
};

export default Notifications;
