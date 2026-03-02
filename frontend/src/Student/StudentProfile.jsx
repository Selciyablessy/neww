import React, { useState } from "react";
import StudentHeader from "./StudentHeader";
import StudentSidebar from "./StudentSidebar";

const StudentProfileDashboard = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [resumeFile, setResumeFile] = useState("");

  const [formData, setFormData] = useState({
    name: "Sornaa M",
    email: "sornaa@email.com",
    phone: "9876543210",
    registerNumber: "21CS101",
    department: "Computer Science",
    year: "3",
    section: "A",
    cgpa: "8.7",
    skills: "React, JavaScript, Node.js",
    internship: "Frontend Developer Intern",
    linkedin: "https://linkedin.com/in/yourprofile",
    github: "https://github.com/yourprofile",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleResumeUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setResumeFile(file.name);
    }
  };

  return (
    <div style={styles.container}>
      <StudentHeader notificationCount={4} />

      <div style={{ display: "flex", flex: 1 }}>
        <StudentSidebar />

        <div style={styles.content}>
      {/* Header */}
      <div style={styles.header}>
        <h2>Student Profile Dashboard</h2>
        <button
          onClick={() => setIsEditing(!isEditing)}
          style={styles.editBtn}
        >
          {isEditing ? "Cancel Edit" : "Edit Profile"}
        </button>
      </div>

      {/* PERSONAL INFORMATION */}
      <div style={styles.card}>
        <h3 style={styles.sectionTitle}>Personal Information</h3>

        <div style={styles.grid}>
          {[
            { label: "Full Name", name: "name" },
            { label: "Email Address", name: "email" },
            { label: "Phone Number", name: "phone" },
            { label: "Register Number", name: "registerNumber" },
            { label: "Department", name: "department" },
            { label: "Year", name: "year" },
            { label: "Section", name: "section" },
            { label: "CGPA", name: "cgpa" },
          ].map((field) => (
            <div key={field.name} style={styles.fieldGroup}>
              <label style={styles.label}>{field.label}</label>
              <input
                type="text"
                name={field.name}
                value={formData[field.name]}
                onChange={handleChange}
                disabled={!isEditing}
                style={{
                  ...styles.input,
                  backgroundColor: !isEditing ? "#F1F5F9" : "#fff",
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* PROFESSIONAL INFORMATION */}
      <div style={styles.card}>
        <h3 style={styles.sectionTitle}>Professional Information</h3>

        <div style={styles.grid}>
          {[
            { label: "Technical Skills", name: "skills" },
            { label: "Internship Experience", name: "internship" },
            { label: "LinkedIn Profile", name: "linkedin" },
            { label: "GitHub Profile", name: "github" },
          ].map((field) => (
            <div key={field.name} style={styles.fieldGroup}>
              <label style={styles.label}>{field.label}</label>
              <input
                type="text"
                name={field.name}
                value={formData[field.name]}
                onChange={handleChange}
                disabled={!isEditing}
                style={{
                  ...styles.input,
                  backgroundColor: !isEditing ? "#F1F5F9" : "#fff",
                }}
              />
            </div>
          ))}
        </div>

        {/* Resume Upload */}
        <div style={{ marginTop: "30px" }}>
          <label style={styles.label}>Resume Upload</label>

          <div style={styles.resumeBox}>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleResumeUpload}
              disabled={!isEditing}
            />
            {resumeFile && (
              <p style={{ marginTop: "10px", fontSize: "14px" }}>
                Uploaded: {resumeFile}
              </p>
            )}
          </div>
        </div>

        {/* Save Button */}
        <div style={styles.buttonContainer}>
          <button
            onClick={() => setIsEditing(false)}
            disabled={!isEditing}
            style={{
              ...styles.saveBtn,
              opacity: !isEditing ? 0.6 : 1,
            }}
          >
            Save Changes
          </button>
        </div>
      </div>
      </div>
      </div>
    </div>
  );
};

export default StudentProfileDashboard;

/* ===================== STYLES ===================== */

const styles = {
  container: {
    backgroundColor: "#F8FAFC",
    minHeight: "100vh",
    fontFamily: "Arial, sans-serif",
    display: "flex",
    flexDirection: "column",
  },

  content: {
    padding: "40px",
    flex: 1,
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "30px",
  },

  editBtn: {
    padding: "10px 18px",
    backgroundColor: "#2563EB",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },

  card: {
    backgroundColor: "#ffffff",
    padding: "30px",
    borderRadius: "10px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    marginBottom: "30px",
  },

  sectionTitle: {
    marginBottom: "20px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
    gap: "20px",
  },

  fieldGroup: {
    display: "flex",
    flexDirection: "column",
  },

  label: {
    fontSize: "14px",
    fontWeight: "600",
    marginBottom: "6px",
  },

  input: {
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #CBD5E1",
    fontSize: "14px",
  },

  resumeBox: {
    border: "1px dashed #CBD5E1",
    padding: "20px",
    borderRadius: "8px",
    marginTop: "8px",
  },

  buttonContainer: {
    marginTop: "30px",
    display: "flex",
    justifyContent: "flex-end",
  },

  saveBtn: {
    padding: "10px 20px",
    backgroundColor: "#16A34A",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
};