import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/gradlink-dark.png";
const Contact = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ name: "", email: "", role: "", message: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/api/contact/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await res.text();
      if (!res.ok) {
        setError(data);
      } else {
        setSuccess("Your inquiry has been submitted to the AMS Help Desk.");
        setFormData({ name: "", email: "", role: "", message: "" });
      }
    } catch {
      setError("Server error. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const container = {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0 20px"
  };

  const labelStyle = {
    fontWeight: "600",
    color: "#1B3A52",
    marginBottom: "5px",
    display: "block"
  };

  const inputStyle = {
    width: "100%",
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    marginBottom: "15px",
    fontSize: "15px"
  };

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: "#F4F7FA", minHeight: "100vh" }}>
      
      {/* ================= HEADER ================= */}
      <div
        style={{
          background: "#041822",
          boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
          position: "sticky",
          top: 0,
          zIndex: 1000,
          height: "64px",
          display: "flex",
          alignItems: "center",
          padding: "0 40px",
          boxSizing: "border-box",
          justifyContent: "space-between",
        }}
      >
          <div onClick={() => navigate("/")} style={{ display: "flex", alignItems: "center", cursor: "pointer" }}>
            <img src={logo} alt="GradLink Logo" style={{ height: "48px", width: "auto", objectFit: "contain" }} />
          </div>

          <div style={{ display: "flex", gap: "28px" }}>
            {[
              { name: "Home", path: "/" },
              { name: "About", path: "/about" },
              { name: "Alumni", path: "/alumni" },
              { name: "Events", path: "/events" },
              { name: "Mentorship", path: "/mentorship" },
              { name: "Contact", path: "/contact" }
            ].map((item, index) => (
              <div
                key={index}
                onClick={() => navigate(item.path)}
                className="nav-item"
                style={{
                  cursor: "pointer",
                  fontWeight: "500",
                  fontSize: "14px",
                  color: item.name === "Contact" ? "#5F9598" : "#E2E8F0",
                  position: "relative",
                  paddingBottom: "5px"
                }}
              >
                {item.name}
                <span className="nav-underline" style={{ width: item.name === "Contact" ? "100%" : "0%" }} />
              </div>
            ))}
          </div>
      </div>

      {/* ================= PAGE TITLE ================= */}
      <div style={{ ...container, padding: "30px 0 10px 0" }}>
        <h1 style={{ fontSize: "34px", color: "#1B3A52" }}>
          Contact – Alumni Management System (AMS)
        </h1>
        <p style={{ color: "#555", fontSize: "17px", marginTop: "8px" }}>
          For alumni queries, mentorship support, and institutional communication,
          please contact the GradLink AMS Help Desk.
        </p>
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div
        style={{
          ...container,
          display: "flex",
          gap: "40px",
          paddingBottom: "50px",
          flexWrap: "wrap"
        }}
      >
        {/* ===== LEFT: CONTACT INFORMATION ===== */}
        <div
          style={{
            flex: "1",
            background: "white",
            padding: "25px",
            borderRadius: "10px",
            boxShadow: "0 4px 15px rgba(0,0,0,0.05)"
          }}
        >
          <h2 style={{ color: "#1B3A52", marginBottom: "15px" }}>
            AMS Help Desk Information
          </h2>

          <p><strong>Institution:</strong> GradLink Alumni Portal</p>
          <p><strong>Department:</strong> Alumni Relations & Engagement</p>
          <p><strong>Email:</strong> support@gradlinkams.edu</p>
          <p><strong>Phone:</strong> +91 98765 43210</p>
          <p><strong>Office Hours:</strong> Monday – Friday (9:00 AM – 5:00 PM)</p>

          <hr style={{ margin: "20px 0" }} />

          <h3 style={{ color: "#1B3A52" }}>Purpose of Contact</h3>
          <ul style={{ lineHeight: "1.8", color: "#444" }}>
            <li>Alumni Registration Support</li>
            <li>Mentorship Program Queries</li>
            <li>Event Participation Assistance</li>
            <li>Profile & Data Management Issues</li>
            <li>Institutional Collaboration Requests</li>
          </ul>
        </div>

        {/* ===== RIGHT: CONTACT FORM ===== */}
        <div
          style={{
            flex: "1",
            background: "white",
            padding: "25px",
            borderRadius: "10px",
            boxShadow: "0 4px 15px rgba(0,0,0,0.05)"
          }}
        >
          <h2 style={{ color: "#1B3A52", marginBottom: "15px" }}>
            Submit an Inquiry
          </h2>

          <form onSubmit={handleSubmit}>
            <label style={labelStyle}>Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              style={inputStyle}
              placeholder="Enter your name"
            />

            <label style={labelStyle}>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              style={inputStyle}
              placeholder="Enter your email"
            />

            <label style={labelStyle}>User Role</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
              style={inputStyle}
            >
              <option value="">Select Role</option>
              <option value="Alumni">Alumni</option>
              <option value="Faculty">Faculty</option>
              <option value="Student">Student</option>
            </select>

            <label style={labelStyle}>Message / Query</label>
            <textarea
              name="message"
              rows="4"
              value={formData.message}
              onChange={handleChange}
              required
              style={inputStyle}
              placeholder="Enter your query related to AMS..."
            />

            {error && <p style={{ color: "red", marginBottom: "10px", fontSize: "14px" }}>{error}</p>}
            {success && <p style={{ color: "green", marginBottom: "10px", fontSize: "14px" }}>{success}</p>}

            <button
              type="submit"
              disabled={loading}
              style={{
                backgroundColor: "#1B3A52",
                color: "white",
                padding: "10px 20px",
                border: "none",
                borderRadius: "6px",
                cursor: loading ? "not-allowed" : "pointer",
                fontWeight: "600",
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading ? "Submitting..." : "Submit Inquiry"}
            </button>
          </form>
        </div>
      </div>

      {/* ================= STYLES ================= */}
      <style>
        {`
          .nav-item {
            position: relative;
          }

          .nav-underline {
            position: absolute;
            left: 0;
            bottom: 0;
            height: 2px;
            background: #1B3A52;
            transition: width 0.3s ease;
          }

          .nav-item:hover .nav-underline {
            width: 100%;
          }
        `}
      </style>
    </div>
  );
};

export default Contact;