import React from "react";
import NotificationsIcon from "@mui/icons-material/Notifications";
import { Badge } from "@mui/material";
import { useNavigate } from "react-router-dom";
import useWebSocketNotifications from "../hooks/useWebSocketNotifications";
import "./Navbar.css";

function Navbar({ setMenuOpen }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const { unreadCount } = useWebSocketNotifications(user.id, "Alumni");

  return (
    <div className="navbar">
      <button className="menu-btn" onClick={() => setMenuOpen(true)}>☰</button>

      <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
        <div className="notification-wrapper" onClick={() => navigate("/alumni-notifications")}>
          <Badge badgeContent={unreadCount > 0 ? unreadCount : null} color="error">
            <NotificationsIcon className="nav-icon" />
          </Badge>
        </div>
      </div>
    </div>
  );
}

export default Navbar;

