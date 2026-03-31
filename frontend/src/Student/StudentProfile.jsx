import React, { useState, useEffect, useRef } from "react";
import StudentHeader from "./StudentHeader";

const colors = {
  primary: "#041822",
  secondary: "#1D546D",
  accent: "#5F9598",
  background: "#F3F4F4",
  card: "#FFFFFF",
  border: "#E5E7EB",
  textLight: "#6B7280",
};

const inputStyle = (editing) => ({
  width: "100%",
  padding: "10px 12px",
  borderRadius: "8px",
  border: `1px solid ${colors.border}`,
  fontSize: "14px",
  outline: "none",
  boxSizing: "border-box",
  background: editing ? "#fff" : "#F8FAFC",
  color: colors.primary,
  fontFamily: "Segoe UI, sans-serif",
});

const labelStyle = {
  fontSize: "13px",
  fontWeight: "600",
  color: colors.textLight,
  marginBottom: "5px",
  display: "block",
};

const StudentProfile = () => {
  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    personalEmail: "",
    phone: "",
    registerNumber: "",
    department: "",
    year: "",
    section: "",
    batch: "",
    cgpa: "",
    skills: "",
    internship: "",
    linkedin: "",
    github: "",
    profilePic: "",
    coverPhoto: "",
  });

  const profilePicRef = useRef();
  const coverPhotoRef = useRef();

  const toBase64 = (file) => new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload = () => res(reader.result);
    reader.onerror = rej;
    reader.readAsDataURL(file);
  });

  const handleImageUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    const b64 = await toBase64(file);
    setFormData((prev) => ({ ...prev, [field]: b64 }));
  };

  const [fieldErrors, setFieldErrors] = useState({});

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetch(`http://localhost:8080/api/student`)
      .then((r) => r.json())
      .then((students) => {
        const me = students.find((s) => s.id === storedUser.id);
        if (me) populate(me);
        else populate(storedUser);
      })
      .catch(() => populate(storedUser));
  }, []);

  const populate = (s) => {
    setFormData({
      name: s.name || "",
      email: s.email || "",
      personalEmail: s.personalEmail || "",
      phone: s.phone || "",
      registerNumber: s.registerNumber || "",
      department: s.department || "",
      year: s.year || "",
      section: s.section || "",
      batch: s.batch || "",
      cgpa: s.cgpa || "",
      skills: s.skills || "",
      internship: s.internship || "",
      linkedin: s.linkedin || "",
      github: s.github || "",
      profilePic: s.profilePic || "",
      coverPhoto: s.coverPhoto || "",
    });
  };

  const validate = () => {
    const errs = {};
    if (formData.phone && !/^\d{10}$/.test(formData.phone))
      errs.phone = "Phone number must be exactly 10 digits.";
    if (formData.personalEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.personalEmail))
      errs.personalEmail = "Enter a valid email address.";
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSave = async () => {
    const errs = validate();
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }
    setSaving(true);
    setErrorMsg("");
    try {
      const res = await fetch(`http://localhost:8080/api/student/${storedUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error(await res.text());
      const updated = await res.json();
      localStorage.setItem("user", JSON.stringify({ ...storedUser, ...updated }));
      setIsEditing(false);
      setSuccessMsg("Profile updated successfully!");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (e) {
      setErrorMsg(e.message || "Failed to save.");
    }
    setSaving(false);
  };

  const personalFields = [
    { label: "Full Name", name: "name" },
    { label: "Official Email", name: "email" },
    { label: "Personal Email", name: "personalEmail" },
    { label: "Mobile Number", name: "phone" },
    { label: "Register Number", name: "registerNumber" },
    { label: "Department", name: "department" },
    { label: "Year", name: "year" },
    { label: "Section", name: "section" },
    { label: "Batch", name: "batch" },
    { label: "CGPA", name: "cgpa" },
  ];

  const professionalFields = [
    { label: "Technical Skills", name: "skills" },
    { label: "Internship Experience", name: "internship" },
    { label: "LinkedIn Profile", name: "linkedin" },
    { label: "GitHub Profile", name: "github" },
  ];

  const initials = formData.name ? formData.name.charAt(0).toUpperCase() : "S";

  return (
    <div style={{ backgroundColor: colors.background, minHeight: "100vh", fontFamily: "Segoe UI, sans-serif", display: "flex", flexDirection: "column" }}>
      <StudentHeader />

      {/* Toast */}
      {successMsg && (
        <div style={{ position: "fixed", top: "80px", right: "24px", zIndex: 9999, background: "#10B981", color: "#fff", padding: "12px 20px", borderRadius: "10px", fontWeight: "600", fontSize: "14px", boxShadow: "0 4px 16px rgba(0,0,0,0.15)" }}>
          {successMsg}
        </div>
      )}

      <div style={{ background: colors.card, borderBottom: `1px solid ${colors.border}`, padding: "14px 40px", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: colors.primary }}>My Profile</span>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
        <span style={{ fontSize: 12, color: colors.textLight }}>View and update your personal and professional information</span>
      </div>

      <main style={{ flex: 1, padding: "36px 40px" }}>

        {/* Profile Header Card */}
        <div style={{ background: colors.card, borderRadius: "16px", border: `1px solid ${colors.border}`, marginBottom: "24px", boxShadow: "0 4px 16px rgba(0,0,0,0.05)", overflow: "hidden" }}>

          {/* Cover Photo */}
          <div style={{ position: "relative", height: "140px", background: formData.coverPhoto ? `url(${formData.coverPhoto}) center/cover no-repeat` : "linear-gradient(135deg, #1D546D, #5F9598)", cursor: isEditing ? "pointer" : "default" }}
            onClick={() => isEditing && coverPhotoRef.current.click()}>
            {isEditing && (
              <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.35)", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", color: "#fff", fontSize: "13px", fontWeight: "600" }}>
                <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                Change Cover Photo
              </div>
            )}
            <input ref={coverPhotoRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleImageUpload(e, "coverPhoto")} />
          </div>

          {/* Avatar + Info + Buttons */}
          <div style={{ padding: "0 32px 24px", display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: "16px" }}>
              {/* Avatar */}
              <div style={{ position: "relative", marginTop: "-36px" }}>
                <div style={{ width: "80px", height: "80px", borderRadius: "50%", border: "3px solid #fff", background: formData.profilePic ? "transparent" : "linear-gradient(135deg, #1D546D, #5F9598)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", fontWeight: "700", color: "#fff", overflow: "hidden", cursor: isEditing ? "pointer" : "default", flexShrink: 0 }}
                  onClick={() => isEditing && profilePicRef.current.click()}>
                  {formData.profilePic
                    ? <img src={formData.profilePic} alt="profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    : initials}
                  {isEditing && (
                    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <svg width="16" height="16" fill="none" stroke="#fff" strokeWidth="2" viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                    </div>
                  )}
                </div>
                <input ref={profilePicRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleImageUpload(e, "profilePic")} />
              </div>
              <div style={{ paddingBottom: "4px" }}>
                <h2 style={{ margin: 0, fontSize: "20px", color: colors.primary, fontWeight: "700" }}>{formData.name || "Student"}</h2>
                <p style={{ margin: "2px 0 0", fontSize: "13px", color: colors.textLight }}>{formData.email}</p>
                <p style={{ margin: "2px 0 0", fontSize: "13px", color: colors.textLight }}>{formData.department}{formData.year ? ` · Year ${formData.year}` : ""}{formData.section ? ` · Section ${formData.section}` : ""}</p>
              </div>
            </div>
            <div style={{ display: "flex", gap: "10px", paddingBottom: "4px" }}>
              {isEditing ? (
                <>
                  <button onClick={() => { setIsEditing(false); setErrorMsg(""); setFieldErrors({}); }}
                    style={{ padding: "10px 18px", borderRadius: "8px", border: `1px solid ${colors.border}`, background: "#fff", color: colors.textLight, fontWeight: "600", cursor: "pointer", fontSize: "14px" }}>
                    Cancel
                  </button>
                  <button onClick={handleSave} disabled={saving}
                    style={{ padding: "10px 20px", borderRadius: "8px", border: "none", background: "#10B981", color: "#fff", fontWeight: "600", cursor: "pointer", fontSize: "14px", opacity: saving ? 0.7 : 1 }}>
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </>
              ) : (
                <button onClick={() => setIsEditing(true)}
                  style={{ padding: "10px 20px", borderRadius: "8px", border: "none", background: colors.secondary, color: "#fff", fontWeight: "600", cursor: "pointer", fontSize: "14px" }}>
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>

        {errorMsg && (
          <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: "8px", padding: "12px 16px", marginBottom: "16px", color: "#EF4444", fontSize: "14px" }}>
            {errorMsg}
          </div>
        )}

        {/* Personal Information */}
        <div style={{ background: colors.card, borderRadius: "16px", border: `1px solid ${colors.border}`, padding: "28px 32px", marginBottom: "24px", boxShadow: "0 4px 16px rgba(0,0,0,0.05)" }}>
          <h3 style={{ margin: "0 0 20px", fontSize: "16px", fontWeight: "700", color: colors.primary }}>Personal Information</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "18px" }}>
            {personalFields.map((f) => (
              <div key={f.name}>
                <label style={labelStyle}>{f.label}</label>
                <input
                  type="text"
                  name={f.name}
                  value={formData[f.name]}
                  onChange={handleChange}
                  disabled={!isEditing || f.name === "email"}
                  style={{ ...inputStyle(isEditing && f.name !== "email"), ...(fieldErrors[f.name] ? { borderColor: "#EF4444" } : {}) }}
                />
                {fieldErrors[f.name] && (
                  <span style={{ fontSize: "12px", color: "#EF4444", marginTop: "4px", display: "block" }}>{fieldErrors[f.name]}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Professional Information */}
        <div style={{ background: colors.card, borderRadius: "16px", border: `1px solid ${colors.border}`, padding: "28px 32px", boxShadow: "0 4px 16px rgba(0,0,0,0.05)" }}>
          <h3 style={{ margin: "0 0 20px", fontSize: "16px", fontWeight: "700", color: colors.primary }}>Professional Information</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "18px" }}>
            {professionalFields.map((f) => (
              <div key={f.name}>
                <label style={labelStyle}>{f.label}</label>
                <input
                  type="text"
                  name={f.name}
                  value={formData[f.name]}
                  onChange={handleChange}
                  disabled={!isEditing}
                  style={inputStyle(isEditing)}
                />
              </div>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
};

export default StudentProfile;
