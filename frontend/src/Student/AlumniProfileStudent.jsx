import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import StudentHeader from "./StudentHeader";

const AlumniProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const colors = {
    primary: "#041822",
    secondary: "#1D546D",
    background: "#F3F4F4",
    card: "#FFFFFF",
    border: "#E5E7EB",
    textLight: "#6B7280",
  };

  const container = {
    maxWidth: "900px",
    margin: "0 auto",
    padding: "0 24px",
  };

  // Dummy Alumni Data (Later fetch using API)
  const alumniData = {
    1: {
      name: "Arun Kumar",
      domain: "Software Development",
      company: "TCS",
      yearPassed: "2018",
      post: "Senior Developer",
      badges: ["Top Mentor", "5+ Years Experience", "Workshop Speaker"],
    },
    2: {
      name: "Meena S",
      domain: "Cloud Computing",
      company: "Infosys",
      yearPassed: "2017",
      post: "Cloud Engineer",
      badges: ["AWS Certified", "Career Coach"],
    },
    3: {
      name: "Karthik R",
      domain: "Full Stack Development",
      company: "Zoho",
      yearPassed: "2019",
      post: "Software Engineer",
      badges: ["React Expert", "Hackathon Winner"],
    },
  };

  const alum = alumniData[id];

  if (!alum) {
    return <h3 style={{ textAlign: "center" }}>Alumni Not Found</h3>;
  }

  return (
    <div
      style={{
        fontFamily: "Segoe UI, sans-serif",
        background: colors.background,
        minHeight: "100vh",
      }}
    >
      <StudentHeader notificationCount={4} />

      {/* MAIN */}
      <main style={{ ...container, padding: "40px 0" }}>
        <div
          style={{
            background: colors.card,
            padding: "30px",
            borderRadius: "12px",
            border: `1px solid ${colors.border}`,
            boxShadow: "0 8px 22px rgba(6,30,41,0.08)",
          }}
        >
          <h2 style={{ color: colors.primary }}>{alum.name}</h2>

          <p style={{ color: colors.textLight }}>
            Domain: <strong>{alum.domain}</strong>
          </p>

          <p>
            Company: <strong>{alum.company}</strong>
          </p>

          <p>
            Year Passed: <strong>{alum.yearPassed}</strong>
          </p>

          <p>
            Post: <strong>{alum.post}</strong>
          </p>

          <h4 style={{ marginTop: "20px", color: colors.secondary }}>
            Badges
          </h4>

          <div style={{ marginTop: "10px" }}>
            {alum.badges.map((badge, index) => (
              <span
                key={index}
                style={{
                  background: colors.background,
                  padding: "6px 12px",
                  borderRadius: "20px",
                  fontSize: "12px",
                  marginRight: "8px",
                  display: "inline-block",
                  marginBottom: "8px",
                }}
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AlumniProfile;