import React, { useEffect, useState } from "react";
import logo from "../assets/gradlink-light.png";
import { useNavigate } from "react-router-dom";

const LandingPage = () => {
const navigate = useNavigate();
  const [top3, setTop3] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8080/api/alumni/top3")
      .then(r => r.ok ? r.json() : [])
      .then(data => setTop3(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const medals = ["🥇", "🥈", "🥉"];
  const medalColors = ["#F59E0B", "#94A3B8", "#B45309"];
  const medalBg = ["#FFFBEB", "#F8FAFC", "#FEF3C7"];

  const container = {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0 20px"
  };

  const navLink = {
    margin: "0 15px",
    cursor: "pointer",
    fontWeight: "500"
  };

  return (
    <div style={{ fontFamily: "Segoe UI, sans-serif", background: "#F4F7FA" }}>

      {/* ================= TOP CONTACT BAR ================= */}
      <div style={{
        backgroundColor: "#0F2A3F",
        color: "white",
        fontSize: "14px"
      }}>
        <div style={{
          ...container,
          display: "flex",
          justifyContent: "space-between",
          padding: "8px 0"
        }}>
          <div>📧 alumni@university.edu | 📞 +91 98765 43210</div>
          <div>LinkedIn | Twitter</div>
        </div>
      </div>

      {/* ================= MAIN HEADER ================= */}
      <div style={{
        backgroundColor: "white",
        boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
        position: "sticky",
        top: 0,
        zIndex: 1000,
        transition: "all 0.3s ease"
      }}>
        <div style={{
          ...container,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "10px 0"
        }}>

          {/* LOGO */}
          {/* NEW GRADLINK LIGHT LOGO (NO TEXT) */}
{/* ===== BIG LOGO + SMALL HEADER (BEST FIX) ===== */}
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
    alt="Gradlink"
    style={{
      height: "50px",   // 🔥 BIG logo
      width: "auto",    // keeps natural width (no squish)
      objectFit: "contain",
      transform: "scale(1.4)", // 🔥 visually bigger without increasing header
      transformOrigin: "left center"
    }}
  />
</div>
          {/* NAVIGATION */}
          {/* NAVIGATION */}
<div style={{ display: "flex", alignItems: "center", gap: "25px" }}>
  {[
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Alumni", path: "/alumni" },
    { name: "Events", path: "/events" },
    { name: "Mentorship", path: "/mentorship" },
  ].map((item, index) => (
    <div
      key={index}
      onClick={() => navigate(item.path)}
      style={{
        position: "relative",
        cursor: "pointer",
        fontWeight: "500",
        paddingBottom: "4px"
      }}
      onMouseEnter={e => {
        e.target.style.color = "#1B3A52";
        e.target.children[0].style.width = "100%";
      }}
      onMouseLeave={e => {
        e.target.style.color = "#333";
        e.target.children[0].style.width = "0%";
      }}
    >
      {item.name}
      <div style={{
        position: "absolute",
        left: 0,
        bottom: 0,
        height: "2px",
        width: "0%",
        backgroundColor: "#1B3A52",
        transition: "0.3s"
      }}></div>
    </div>
  ))}
</div>


          {/* BUTTONS */}
          <div>
           <button
  onClick={() => navigate("/login")}
  style={{
    padding: "8px 20px",
    borderRadius: "20px",
    border: "1px solid #1B3A52",
    background: "white",
    color: "#1B3A52",
    marginRight: "10px",
    cursor: "pointer",
    transition: "0.3s"
  }}
  onMouseEnter={e => {
    e.target.style.background = "#1B3A52";
    e.target.style.color = "white";
  }}
  onMouseLeave={e => {
    e.target.style.background = "white";
    e.target.style.color = "#1B3A52";
  }}
>
  Login
</button>

          <button
  onClick={() => navigate("/register")}  // 🔥 THIS LINE IS MISSING
  style={{
    padding: "8px 20px",
    borderRadius: "20px",
    border: "none",
    background: "#1B3A52",
    color: "white",
    cursor: "pointer",
    transition: "0.3s"
  }}
  onMouseEnter={e => e.target.style.opacity = "0.85"}
  onMouseLeave={e => e.target.style.opacity = "1"}
>
  Register
</button>
          </div>

        </div>
      </div>

      {/* ================= HERO SECTION ================= */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        minHeight: "90vh",
        padding: "80px",
        background: "linear-gradient(135deg, #0F2A3F, #1B3A52)",
        position: "relative",
        overflow: "hidden",
        color: "white"
      }}>

        {/* Floating Gradient Circle */}
        <div style={{
          position: "absolute",
          top: "-100px",
          right: "-100px",
          width: "350px",
          height: "350px",
          background: "radial-gradient(circle, #F4A261, transparent 70%)",
          borderRadius: "50%",
          opacity: 0.4,
          animation: "float 6s ease-in-out infinite"
        }}></div>

        {/* LEFT SIDE */}
        <div style={{
          flex: 1,
          zIndex: 2,
          animation: "fadeInUp 1.2s ease forwards"
        }}>
          <h1 style={{
            fontSize: "60px",
            fontWeight: "800",
            lineHeight: "1.2",
            marginBottom: "20px"
          }}>
            Connect. <br />
            Inspire. <br />
            Grow.
          </h1>

          <p style={{
            fontSize: "18px",
            opacity: 0.9,
            marginBottom: "30px",
            maxWidth: "500px"
          }}>
            GRADLINK empowers alumni to stay connected,
            mentor future leaders, and build lifelong
            professional networks.
          </p>

          <div style={{ display: "flex", gap: "20px" }}>
            <button style={{
              padding: "14px 28px",
              borderRadius: "30px",
              border: "none",
              background: "#F4A261",
              color: "#0F2A3F",
              fontWeight: "700",
              cursor: "pointer",
              transition: "0.3s"
            }}
            onMouseEnter={e => e.target.style.transform = "scale(1.05)"}
            onMouseLeave={e => e.target.style.transform = "scale(1)"}
            >
              Join Now
            </button>

            <button style={{
              padding: "14px 28px",
              borderRadius: "30px",
              border: "2px solid white",
              background: "transparent",
              color: "white",
              fontWeight: "600",
              cursor: "pointer",
              transition: "0.3s"
            }}
            onMouseEnter={e => {
              e.target.style.background = "white";
              e.target.style.color = "#1B3A52";
            }}
            onMouseLeave={e => {
              e.target.style.background = "transparent";
              e.target.style.color = "white";
            }}
            >
              Explore Network
            </button>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          zIndex: 2,
          animation: "floatImage 5s ease-in-out infinite"
        }}>
          <div style={{
            width: "450px",
            height: "450px",
            borderRadius: "30px",
            overflow: "hidden",
            backdropFilter: "blur(20px)",
            background: "rgba(255,255,255,0.1)",
            border: "1px solid rgba(255,255,255,0.2)",
            boxShadow: "0 25px 60px rgba(0,0,0,0.4)",
            transform: "rotate(-5deg)",
            transition: "0.4s"
          }}
          onMouseEnter={e => e.currentTarget.style.transform = "rotate(0deg) scale(1.05)"}
          onMouseLeave={e => e.currentTarget.style.transform = "rotate(-5deg)"}
          >
            <img
              src="https://images.unsplash.com/photo-1523580846011-d3a5bc25702b"
              alt="Alumni"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover"
              }}
            />
          </div>
        </div>

      </div>

      {/* ================= ABOUT SECTION (RESTORED) ================= */}
      <div style={{ background: "white", padding: "80px 0" }}>
        <div style={{
          ...container,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "40px"
        }}>
          <div style={{ flex: 1, minWidth: "300px" }}>
            <h2 style={{ color: "#1B3A52", marginBottom: "20px" }}>
              About Our Alumni Community
            </h2>
            <p style={{ lineHeight: "1.8", color: "#555" }}>
              Our alumni network connects graduates across industries,
              enabling mentorship programs, career growth opportunities,
              fundraising initiatives, and institutional collaboration.
            </p>
          </div>

          <div style={{ flex: 1, minWidth: "300px" }}>
            <img
              src="https://images.unsplash.com/photo-1573164574572-cb89e39749b4"
              alt="Alumni Meet"
              style={{ width: "100%", borderRadius: "12px" }}
            />
          </div>
        </div>
      </div>

      {/* ================= TOP ALUMNI SECTION ================= */}
      <div style={{ background: "#F4F7FA", padding: "80px 0" }}>
        <div style={{ ...container, textAlign: "center" }}>
          <h2 style={{ color: "#1B3A52", marginBottom: 8, fontSize: 32, fontWeight: 800 }}>🏆 Top Alumni</h2>
          <p style={{ color: "#6B7280", marginBottom: 48, fontSize: 15 }}>Recognized for their outstanding contributions in mentorship, workshops & internships</p>
          <div style={{ display: "flex", justifyContent: "center", gap: 28, flexWrap: "wrap" }}>
            {top3.length === 0 ? (
              <p style={{ color: "#9CA3AF", fontSize: 14 }}>No alumni data yet.</p>
            ) : top3.map((alumni, i) => (
              <div key={alumni.id} style={{
                background: medalBg[i],
                borderRadius: 20,
                padding: "32px 28px",
                width: 260,
                boxShadow: i === 0 ? "0 8px 32px rgba(245,158,11,0.18)" : "0 4px 16px rgba(0,0,0,0.07)",
                border: `2px solid ${medalColors[i]}22`,
                transform: i === 0 ? "scale(1.06)" : "scale(1)",
                transition: "transform 0.3s",
                textAlign: "center",
              }}
                onMouseEnter={e => e.currentTarget.style.transform = "scale(1.08)"}
                onMouseLeave={e => e.currentTarget.style.transform = i === 0 ? "scale(1.06)" : "scale(1)"}
              >
                <div style={{ fontSize: 48, marginBottom: 8 }}>{medals[i]}</div>
                <div style={{ width: 64, height: 64, borderRadius: "50%", background: `linear-gradient(135deg, #0F2A3F, #1B3A52)`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px", fontSize: 26, fontWeight: 700, color: "#fff" }}>
                  {alumni.name?.charAt(0)?.toUpperCase() || "A"}
                </div>
                <h3 style={{ margin: "0 0 4px", fontSize: 17, fontWeight: 700, color: "#1B3A52" }}>{alumni.name}</h3>
                {alumni.jobTitle && <p style={{ margin: "0 0 4px", fontSize: 13, color: "#1D546D", fontWeight: 500 }}>{alumni.jobTitle}</p>}
                <p style={{ margin: "0 0 16px", fontSize: 12, color: "#6B7280" }}>{alumni.department}{alumni.batch ? ` · Batch ${alumni.batch}` : ""}</p>
                <div style={{ display: "flex", justifyContent: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
                  <span style={{ background: "#E8F4F8", color: "#1D546D", fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20 }}>🎓 {alumni.mentorCount} mentored</span>
                  <span style={{ background: "#F5F3FF", color: "#8B5CF6", fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20 }}>🎤 {alumni.workshopCount} workshops</span>
                  <span style={{ background: "#ECFDF5", color: "#10B981", fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20 }}>💼 {alumni.internshipCount} internships</span>
                </div>
                <div style={{ background: medalColors[i] + "22", borderRadius: 12, padding: "10px 0" }}>
                  <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: medalColors[i] }}>{alumni.score}</p>
                  <p style={{ margin: 0, fontSize: 11, color: "#6B7280", fontWeight: 600 }}>ACTIVITY SCORE</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ================= FOOTER ================= */}
      <div style={{
        backgroundColor: "#0F2A3F",
        color: "white",
        padding: "30px 0"
      }}>
        <div style={{ ...container, textAlign: "center" }}>
          © 2026 GRADLINK Alumni Portal | All Rights Reserved
        </div>
      </div>

      {/* KEYFRAMES */}
      <style>
        {`
          @keyframes float {
            0% { transform: translateY(0px); }
            50% { transform: translateY(25px); }
            100% { transform: translateY(0px); }
          }

          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(40px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes floatImage {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
            100% { transform: translateY(0px); }
          }
        `}
      </style>

    </div>
  );
};

export default LandingPage;
