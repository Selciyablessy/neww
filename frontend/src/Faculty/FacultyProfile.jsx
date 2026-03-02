import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import logoDark from "../assets/darktheme.png";
import logoLight from "../assets/gradlink-dark.png";
import {
  FiUsers,
  FiCalendar,
  FiUserCheck,
  FiBarChart2,
  FiUser,
  FiBookOpen,
  FiEdit2, // ⭐ ADD THIS
} from "react-icons/fi";
const FacultyProfile = () => {
  const navigate = useNavigate();
  const { colors } = useTheme();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  /* ========================== 🖼 IMAGE STATES ========================== */
  const [profileImage, setProfileImage] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
const [isEditing, setIsEditing] = useState(false); // ⭐ NEW
  /* ========================== 📄 FORM STATE ========================== */
  const [formData, setFormData] = useState({
  name: "Dr. Meena Krishnan",
  email: "meena@university.edu",
  phone: "+91 9876543210",
  linkedin: "https://www.linkedin.com/in/meena-krishnan",
  department: "Computer Science",
  designation: "Associate Professor",
  experience: "8 Years",
  specialization: "Artificial Intelligence",
  monitoringClass: "Third Year",
  monitoringSection: "Section A",
});

  /* ========================== 🧭 NAV ITEMS ========================== */
  const navItems = [
    {
      label: "Manage Students",
      icon: <FiBookOpen size={16} />,
      path: "/manage-students",
    },
    {
      label: "Alumni Interaction",
      icon: <FiUsers size={16} />,
      path: "/alumni-interaction",
    },
    {
      label: "Manage Events",
      icon: <FiCalendar size={16} />,
      path: "/manage-events",
    },
    {
      label: "Mentorship Panel",
      icon: <FiUserCheck size={16} />,
      path: "/mentorship",
    },
    {
      label: "Reports & Analytics",
      icon: <FiBarChart2 size={16} />,
      path: "/reports",
    },
    {
      label: "Faculty Profile",
      icon: <FiUser size={16} />,
      path: "/faculty-profile",
      active: true,
    },
  ];

  /* ========================== 🖼 IMAGE HANDLERS ========================== */
  const handleProfileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(URL.createObjectURL(file));
    }
  };

  const handleCoverUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImage(URL.createObjectURL(file));
    }
  };

  /* ========================== 📄 FORM HANDLER ========================== */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  /* ========================== 🎨 STYLES ========================== */
  const styles = {
    page: {
      fontFamily: "Segoe UI, sans-serif",
      background: colors.bg,
      minHeight: "100vh",
    },
    container: {
      maxWidth: "1250px",
      margin: "0 auto",
      padding: "0 24px",
    },
    header: {
      background: "#041822",
      borderBottom: `1px solid ${colors.border}`,
    },
    card: {
      background: colors.card,
      borderRadius: "14px",
      border: `1px solid ${colors.border}`,
      boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
    },
    sectionTitle: {
      fontSize: "18px",
      fontWeight: "600",
      color: colors.textPrimary,
      marginBottom: "22px",
    },
    fieldGroup: {
      display: "flex",
      flexDirection: "column",
      gap: "6px",
    },
    label: {
      fontSize: "13px",
      fontWeight: "500",
      color: "#475569",
    },
    input: {
      height: "44px",
      padding: "0 14px",
      borderRadius: "8px",
      border: `1px solid ${colors.border}`,
      fontSize: "14px",
      background: "#ffffff",
      outline: "none",
    },
    saveBtn: {
      padding: "10px 22px",
      borderRadius: "8px",
      border: "none",
      background: colors.secondary,
      color: "#fff",
      fontWeight: "600",
      cursor: "pointer",
      boxShadow: "0 4px 12px rgba(29,84,109,0.2)",
    },
    cancelBtn: {
      padding: "10px 18px",
      borderRadius: "8px",
      border: `1px solid ${colors.border}`,
      background: "#fff",
      cursor: "pointer",
      fontWeight: "500",
    },
  };

  return (
    <div style={styles.page}>
      {/* ================= HEADER (PERFECTLY ALIGNED) ================= */}
      <header style={styles.header}>
        <div
          style={{
            ...styles.container,
            height: "64px", // ✅ same as dashboard
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            onClick={() => navigate("/faculty-dashboard")}
            style={{
              display: "flex",
              alignItems: "center",
              cursor: "pointer",
              gap: "8px",
            }}
          >
            <img
              src={logoLight}
              alt="GradLink"
              style={{
                height: "48px",
                width: "auto",
                objectFit: "contain",
                display: "block",
              }}
            />
          </div>

          {/* Navigation */}
          <nav
            style={{
              display: "flex",
              alignItems: "center",
              gap: "26px",
              fontSize: "14px",
              fontWeight: "500",
              color: colors.navText,
            }}
          >
            {navItems.map((item, i) => (
              <div
                key={i}
                onClick={() => navigate(item.path)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  cursor: "pointer",
                  color: item.active ? colors.accent : "#E2E8F0",
                  fontWeight: item.active ? "600" : "500",
                  borderBottom: item.active
                    ? `2px solid ${colors.accent}`
                    : "2px solid transparent",
                  paddingBottom: "4px",
                  transition: "all 0.2s ease",
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </div>
            ))}
          </nav>
        </div>
      </header>

      {/* ================= MAIN CONTENT ================= */}
      <div style={{ ...styles.container, paddingTop: "28px" }}>
        <h1 style={{ margin: 0, fontSize: "26px", color: colors.textPrimary }}>
          Faculty Profile
        </h1>
        <p style={{ color: colors.textPrimary, marginBottom: "24px" }}>
          Manage and update your personal and professional information.
        </p>

        {/* ================= COVER + PROFILE (PREMIUM LINKEDIN STYLE) ================= */}
        <div
          style={{
            ...styles.card,
            marginBottom: "24px",
            overflow: "visible", // ⭐ allows profile overlap (IMPORTANT)
            position: "relative",
          }}
        >
          {/* COVER PHOTO */}
          <div
onClick={() => {
  if (isEditing) {
    document.getElementById("coverUpload").click();
  }
}}            style={{
              height: "220px",
              background: coverImage
                ? `linear-gradient(rgba(0,0,0,0.15), rgba(0,0,0,0.15)), url(${coverImage}) center/cover no-repeat`
                : "linear-gradient(135deg, #1D546D, #5F9598)",
              cursor: "pointer",
              position: "relative",
              borderTopLeftRadius: "14px",
              borderTopRightRadius: "14px",
            }}
          >
            <input
              id="coverUpload"
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleCoverUpload}
            />

            <span
              style={{
                position: "absolute",
                bottom: "14px",
                right: "18px",
                background: "rgba(0,0,0,0.6)",
                color: "#fff",
                padding: "6px 12px",
                borderRadius: "6px",
                fontSize: "12px",
                fontWeight: "500",
              }}
            >
              Upload Cover Photo
            </span>
          </div>

          {/* PROFILE SECTION */}
          <div
            style={{
              padding: "24px",
              display: "flex",
              alignItems: "center",
              gap: "20px",
              marginTop: "-70px", // ⭐ perfect overlap
              position: "relative",
              zIndex: 2,
            }}
          >
            {/* PROFILE IMAGE */}
            <div
             onClick={() => {
  if (isEditing) {
    document.getElementById("profileUpload").click();
  }
}}
              style={{
                position: "relative", // ⭐ required for zIndex
                zIndex: 3,
                width: "120px",
                height: "120px",
                borderRadius: "50%",
                background: profileImage
                  ? `url(${profileImage}) center/cover no-repeat`
                  : colors.secondary,
                color: "#fff",
                fontSize: "40px",
                fontWeight: "600",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "5px solid #fff",
                cursor: "pointer",
                boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
              }}
            >
              {!profileImage && formData.name.charAt(0)}
            </div>

            <input
              id="profileUpload"
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleProfileUpload}
            />

            {/* NAME + DETAILS */}
            <div>
              <div
  style={{
    display: "flex",
    alignItems: "center",
    gap: "10px",
  }}
>
  <h2 style={{ margin: 0, color: colors.textPrimary }}>
    {formData.name}
  </h2>

  {/* ✏️ EDIT PENCIL */}
  <div
    onClick={() => setIsEditing(!isEditing)}
    title={isEditing ? "Disable Editing" : "Edit Profile"}
    style={{
      width: "36px",
      height: "36px",
      borderRadius: "8px",
      background: isEditing ? "#EAF6F8" : "#F1F5F9",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      border: `1px solid ${colors.border}`,
      transition: "all 0.2s ease",
    }}
  >
    <FiEdit2 size={16} color={colors.secondary} />
  </div>
</div>
              <p style={{ margin: "6px 0", color: colors.textPrimary }}>
                {formData.designation} • {formData.department}
              </p>
              <p style={{ fontSize: "13px", color: colors.textPrimary }}>
                Click profile photo to upload image
              </p>
            </div>
          </div>
        </div>

        {/* ================= PERSONAL INFO ================= */}
        <div style={{ ...styles.card, padding: "28px", marginBottom: "24px" }}>
          <div style={{ ...styles.sectionTitle, color: colors.textPrimary }}>Personal Information</div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "24px",
            }}
          >
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Full Name</label>
              <input
  name="name"
  value={formData.name}
  onChange={handleChange}
  disabled={!isEditing}
  style={{
    ...styles.input,
    background: !isEditing ? "#F8FAFC" : "#ffffff",
    cursor: !isEditing ? "not-allowed" : "text",
  }}
/>
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Email Address</label>
              <input
  name="email"
  value={formData.email}
  onChange={handleChange}
  disabled={!isEditing}
  style={{
    ...styles.input,
    background: !isEditing ? "#F8FAFC" : "#ffffff",
    cursor: !isEditing ? "not-allowed" : "text",
  }}
/>
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Phone Number</label>
              <input
  name="phone"
  value={formData.phone}
  onChange={handleChange}
  disabled={!isEditing}
  style={{
    ...styles.input,
    background: !isEditing ? "#F8FAFC" : "#ffffff",
    cursor: !isEditing ? "not-allowed" : "text",
  }}
/>
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Department</label>
              <select
  name="department"
  value={formData.department}
  onChange={handleChange}
  disabled={!isEditing}
  style={{
    ...styles.input,
    background: !isEditing ? "#F8FAFC" : "#ffffff",
    cursor: !isEditing ? "not-allowed" : "pointer",
  }}
>
                <option>Computer Science</option>
                <option>Information Technology</option>
                <option>Electronics</option>
                <option>Mechanical</option>
              </select>
            </div>
            <div style={styles.fieldGroup}>
  <label style={styles.label}>LinkedIn Profile</label>
  <input
  name="linkedin"
  type="url"
  placeholder="https://www.linkedin.com/in/your-profile"
  value={formData.linkedin}
  onChange={handleChange}
  disabled={!isEditing}
  style={{
    ...styles.input,
    background: !isEditing ? "#F8FAFC" : "#ffffff",
    cursor: !isEditing ? "not-allowed" : "text",
  }}
/>
</div>
          </div>
        </div>

        {/* ================= PROFESSIONAL INFO ================= */}
        <div style={{ ...styles.card, padding: "28px" }}>
          <div style={{ ...styles.sectionTitle, color: colors.textPrimary }}>Professional Information</div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "24px",
            }}
          >
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Designation</label>
              <input
  name="designation"
  value={formData.designation}
  onChange={handleChange}
  disabled={!isEditing}
  style={{
    ...styles.input,
    background: !isEditing ? "#F8FAFC" : "#ffffff",
    cursor: !isEditing ? "not-allowed" : "text",
  }}
/>
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Years of Experience</label>
             <input
  name="experience"
  value={formData.experience}
  onChange={handleChange}
  disabled={!isEditing}
  style={{
    ...styles.input,
    background: !isEditing ? "#F8FAFC" : "#ffffff",
    cursor: !isEditing ? "not-allowed" : "text",
  }}
/>
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Monitoring Class</label>
              <select
  name="monitoringClass"
  value={formData.monitoringClass}
  onChange={handleChange}
  disabled={!isEditing}
  style={{
    ...styles.input,
    background: !isEditing ? "#F8FAFC" : "#ffffff",
    cursor: !isEditing ? "not-allowed" : "pointer",
  }}
>
                <option>First Year</option>
                <option>Second Year</option>
                <option>Third Year</option>
                <option>Fourth Year</option>
              </select>
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Monitoring Section</label>
              <select
  name="monitoringSection"
  value={formData.monitoringSection}
  onChange={handleChange}
  disabled={!isEditing}
  style={{
    ...styles.input,
    background: !isEditing ? "#F8FAFC" : "#ffffff",
    cursor: !isEditing ? "not-allowed" : "pointer",
  }}
>
                <option>Section A</option>
                <option>Section B</option>
                <option>Section C</option>
                <option>Section D</option>
              </select>
            </div>

            <div style={{ ...styles.fieldGroup, gridColumn: "1 / -1" }}>
              <label style={styles.label}>Specialization</label>
              <input
  name="specialization"
  value={formData.specialization}
  onChange={handleChange}
  disabled={!isEditing}
  style={{
    ...styles.input,
    background: !isEditing ? "#F8FAFC" : "#ffffff",
    cursor: !isEditing ? "not-allowed" : "text",
  }}
/>
            </div>
          </div>

          <div
            style={{
              marginTop: "30px",
              display: "flex",
              justifyContent: "flex-end",
              gap: "12px",
            }}
          >
            <button
              onClick={() => navigate("/faculty-dashboard")}
              style={styles.cancelBtn}
            >
              Cancel
            </button>
<button
  onClick={() => setIsEditing(false)}
  disabled={!isEditing}
  style={{
    ...styles.saveBtn,
    opacity: !isEditing ? 0.6 : 1,
    cursor: !isEditing ? "not-allowed" : "pointer",
  }}
>
  Save Changes
</button>          </div>
        </div>
      </div>
    </div>
  );
};

export default FacultyProfile;