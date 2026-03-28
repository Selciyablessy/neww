import React from "react";
import { useNavigate } from "react-router-dom";
import StudentHeader from "./StudentHeader";
import NotificationPage from "../components/NotificationPage";

const StudentNotifications = () => {
  const navigate = useNavigate();
  const student = JSON.parse(localStorage.getItem("user") || "{}");
  return (
    <div style={{ minHeight: "100vh", background: "#F0F4F8", fontFamily: "Segoe UI, sans-serif" }}>
      <StudentHeader />
      <NotificationPage userId={student.id} role="Student" />
    </div>
  );
};

export default StudentNotifications;
