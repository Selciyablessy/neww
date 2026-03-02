import React, { useRef } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/gradlink-dark.png";
const About = () => {
  const navigate = useNavigate();

  const overviewRef = useRef(null);
  const missionRef = useRef(null);
  const visionRef = useRef(null);
  const featuresRef = useRef(null);
  const importanceRef = useRef(null);
  const techRef = useRef(null);

  const scrollToSection = (ref) => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const sectionTitle = {
    fontSize: "28px",
    color: "#1B3A52",
    marginBottom: "10px",
    fontWeight: "700",
    borderBottom: "2px solid #e5e7eb",
    paddingBottom: "6px"
  };

  const paragraph = {
    fontSize: "16.5px",
    lineHeight: "1.9",
    color: "#444",
    textAlign: "justify",
    marginBottom: "18px"
  };

  const navItems = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
        { name: "Alumni", path: "/alumni" },
              { name: "Events", path: "/events" },
              { name: "Mentorship", path: "/mentorship" },
    { name: "Contact", path: "/contact" }
  ];

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: "#F4F7FA" }}>
      
      {/* ================= HEADER ================= */}
      <div
        style={{
          background:"#041822",
          boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
          position: "sticky",
          top: 0,
          zIndex: 1000,
          padding: "16px 30px"
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          {/* LOGO */}
          {/* LOGO */}
<div
  onClick={() => navigate("/")}
  style={{
    display: "flex",
    alignItems: "center",
    cursor: "pointer"
  }}
>
  <img
  src={logo}
  alt="GradLink Logo"
  style={{
    height: "43px",            // same base height as login/signup
    width: "auto",
    objectFit: "contain",
    transform: "scale(1.6)",   // 🔥 makes logo bigger visually
    transformOrigin: "left center" // keeps alignment clean
  }}
/>
</div>

          {/* NAVIGATION WITH HOVER EFFECT */}
          <div style={{ display: "flex", gap: "28px" }}>
            {navItems.map((item, index) => (
              <div
                key={index}
                onClick={() => navigate(item.path)}
                className="nav-item"
                style={{
                  cursor: "pointer",
                  fontWeight: "500",
                  color: item.name === "About" ? "#1B3A52" : "#d6e0ea",
                  position: "relative",
                  paddingBottom: "5px",
                  transition: "color 0.3s ease"
                }}
              >
                {item.name}
                <span
                  className="nav-underline"
                  style={{
                    width: item.name === "About" ? "100%" : "0%"
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ================= FULL LEFT SIDEBAR ================= */}
      <div
        style={{
          position: "fixed",
          top: "80px",
          left: 0,
          width: "280px",
          height: "calc(100vh - 80px)",
          background: "white",
          borderRight: "1px solid #e5e7eb",
          padding: "25px",
          overflowY: "auto"
        }}
      >
        <h3 style={{ color: "#1B3A52", marginBottom: "20px" }}>
          Contents
        </h3>

        {[
          { title: "Overview", ref: overviewRef },
          { title: "Mission", ref: missionRef },
          { title: "Vision", ref: visionRef },
          { title: "Key Features", ref: featuresRef },
          { title: "Importance", ref: importanceRef },
          { title: "Technology Stack", ref: techRef }
        ].map((item, index) => (
          <div
            key={index}
            onClick={() => scrollToSection(item.ref)}
            className="toc-item"
            style={{
              cursor: "pointer",
              padding: "10px 0",
              color: "#1B3A52",
              fontSize: "16px",
              borderBottom: "1px solid #f1f1f1"
            }}
          >
            {index + 1}. {item.title}
          </div>
        ))}
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div
        style={{
          marginLeft: "300px",
          padding: "40px 60px",
          maxWidth: "1000px"
        }}
      >
        <h1 style={{ fontSize: "36px", color: "#1B3A52", marginBottom: "25px" }}>
          GradLink Alumni Portal Documentation
        </h1>

        <section ref={overviewRef}>
          <h2 style={sectionTitle}>1. Overview</h2>
          <p style={paragraph}>
            GradLink Alumni Portal is a comprehensive Alumni Management System
            designed to connect alumni, students, and institutions through a
            centralized digital platform. It supports networking, mentorship,
            and long-term institutional engagement.
          </p>
        </section>

        <section ref={missionRef}>
          <h2 style={sectionTitle}>2. Mission</h2>
          <p style={paragraph}>
            The mission of GradLink is to build a collaborative alumni ecosystem
            that enhances career growth, knowledge sharing, and professional
            networking between graduates and students.
          </p>
        </section>

        <section ref={visionRef}>
          <h2 style={sectionTitle}>3. Vision</h2>
          <p style={paragraph}>
            Our vision is to create a scalable alumni engagement platform that
            fosters lifelong institutional relationships and global alumni
            connectivity.
          </p>
        </section>

        <section ref={featuresRef}>
          <h2 style={sectionTitle}>4. Key Features</h2>
          <p style={paragraph}>
            The system includes alumni profiles, mentorship modules, event
            management, networking dashboards, and institutional communication
            tools for continuous alumni interaction.
          </p>
        </section>

        <section ref={importanceRef}>
          <h2 style={sectionTitle}>5. Importance for Institutions</h2>
          <p style={paragraph}>
            GradLink helps institutions maintain alumni databases, improve
            placement opportunities, organize reunions, and strengthen academic
            and professional communities.
          </p>
        </section>

        <section ref={techRef}>
          <h2 style={sectionTitle}>6. Technology Stack</h2>
          <p style={paragraph}>
            The platform is built using React.js for frontend UI, Spring Boot
            for backend APIs, and MySQL for secure and scalable alumni data
            management.
          </p>
        </section>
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
            width: 0%;
          }

          .nav-item:hover {
            color: #1B3A52 !important;
          }

          .nav-item:hover .nav-underline {
            width: 100% !important;
          }

          .toc-item:hover {
            background: #f4f7fa;
            padding-left: 6px;
            transition: 0.2s;
            font-weight: 600;
          }
        `}
      </style>
    </div>
  );
};

export default About;
