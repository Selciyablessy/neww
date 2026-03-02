import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import StudentHeader from "./StudentHeader";
import StudentSidebar from "./StudentSidebar";

const AlumniList = () => {
  const navigate = useNavigate();

  const colors = {
    primary: "#041822",
    secondary: "#1D546D",
    accent: "#5F9598",
    background: "#F3F4F4",
    card: "#FFFFFF",
    border: "#E5E7EB",
    textLight: "#6B7280",
  };

  const container = {
    maxWidth: "1250px",
    margin: "0 auto",
    padding: "0 24px",
  };

  const [showDialog, setShowDialog] = useState(false);
  const [selectedAlumni, setSelectedAlumni] = useState(null);

  // Dummy Data
  const [alumni] = useState([
    {
      id: 1,
      name: "Arun Kumar",
      batch: "2018",
      department: "CSE",
      company: "TCS",
      role: "Senior Developer",
      skills: ["Java", "Spring Boot", "Microservices"],
    },
    {
      id: 2,
      name: "Meena S",
      batch: "2017",
      department: "IT",
      company: "Infosys",
      role: "Cloud Engineer",
      skills: ["AWS", "DevOps", "Docker"],
    },
    {
      id: 3,
      name: "Karthik R",
      batch: "2019",
      department: "ECE",
      company: "Zoho",
      role: "Software Engineer",
      skills: ["React", "Node.js", "MongoDB"],
    },
  ]);

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [batchFilter, setBatchFilter] = useState("");

  const filteredAlumni = alumni.filter((alum) => {
    return (
      alum.name.toLowerCase().includes(search.toLowerCase()) &&
      (departmentFilter === "" || alum.department === departmentFilter) &&
      (batchFilter === "" || alum.batch === batchFilter)
    );
  });

  const handleRequestClick = (alum) => {
    setSelectedAlumni(alum);
    setShowDialog(true);
  };

  const handleProceed = () => {
    setShowDialog(false);
    navigate("/request-mentorship");
  };

  return (
    <div
      style={{
        fontFamily: "Segoe UI, sans-serif",
        background: colors.background,
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <StudentHeader notificationCount={4} />

      <div style={{ display: "flex", flex: 1 }}>
        <StudentSidebar />

        <main style={{ flex: 1, padding: "40px" }}>
        <h2 style={{ color: colors.primary, marginBottom: "10px" }}>
          Explore Alumni Network
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "22px",
          }}
        >
          {filteredAlumni.map((alum) => (
            <div
              key={alum.id}
              style={{
                background: colors.card,
                borderRadius: "12px",
                padding: "20px",
                border: `1px solid ${colors.border}`,
              }}
            >
              <h3 style={{ color: colors.secondary }}>{alum.name}</h3>
              <p style={{ fontSize: "14px", color: colors.textLight }}>
                {alum.department} • Batch {alum.batch}
              </p>
              <p style={{ fontSize: "14px" }}>
                {alum.role} at <strong>{alum.company}</strong>
              </p>

              <div style={{ marginTop: "15px", display: "flex", gap: "10px" }}>
  <button
    onClick={() => navigate(`/alumni-profile/${alum.id}`)}
    style={{
      flex: 1,
      padding: "8px",
      borderRadius: "8px",
      border: `1px solid ${colors.secondary}`,
      background: "#fff",
      cursor: "pointer",
    }}
  >
    View Profile
  </button>

  <button
    onClick={() => handleRequestClick(alum)}
    style={{
      flex: 1,
      padding: "8px",
      borderRadius: "8px",
      border: "none",
      backgroundColor: colors.secondary,
      color: "#fff",
      cursor: "pointer",
    }}
  >
    Request
  </button>
</div>
            </div>
          ))}
        </div>
      </main>

      {/* ================= DIALOG ================= */}
      {showDialog && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "#fff",
              padding: "30px",
              borderRadius: "12px",
              width: "380px",
              textAlign: "center",
            }}
          >
            <h3 style={{ color: colors.secondary }}>
              Send Mentorship Request
            </h3>

            <p style={{ marginTop: "10px", fontSize: "14px" }}>
              Your request will be sent to faculty. Faculty will review and
              assign an appropriate alumni mentor.
            </p>

            {selectedAlumni && (
              <p style={{ marginTop: "10px", fontWeight: "500" }}>
                Selected Alumni: {selectedAlumni.name}
              </p>
            )}

            <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
              <button
                onClick={handleProceed}
                style={{
                  flex: 1,
                  padding: "8px",
                  backgroundColor: colors.secondary,
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Proceed
              </button>

              <button
                onClick={() => setShowDialog(false)}
                style={{
                  flex: 1,
                  padding: "8px",
                  backgroundColor: "#E5E7EB",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default AlumniList;
