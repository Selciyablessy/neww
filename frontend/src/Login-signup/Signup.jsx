import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import logo from "../assets/gradlink-dark.png";
const Signup = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "",
    batch: "",
    jobTitle: "",
    phone: "",
    department: "",
    linkedin: "",
    about: "",
    skills: "",
    registerNumber: "",
    year: "",
    section: "",
    cgpa: "",
    github: "",
    personalEmail: "",
    // Faculty-specific
    designation: "",
    experience: "",
    specialization: "",
    monitoringClass: "",
    monitoringSection: "",
  });

  // 🔐 Password Rules
  const password = formData.password;
  const passwordRules = {
    length: password.length >= 8,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };

  const isPasswordValid =
    passwordRules.length &&
    passwordRules.lowercase &&
    passwordRules.uppercase &&
    passwordRules.number &&
    passwordRules.special;

  const isMatch =
    formData.confirmPassword &&
    formData.password === formData.confirmPassword;

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  };

  const handleNext = () => {
    const { name, email, password, confirmPassword } = formData;
    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill all basic & security fields.");
      return;
    }
    if (!isPasswordValid) {
      setError("Password must include small, capital, number & special character.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }
    setError("");
    setStep(2);
  };

  const handleRoleNext = () => {
    if (!formData.role) {
      setError("Please select your role.");
      return;
    }
    if (formData.role === "Alumni" || formData.role === "Student" || formData.role === "Faculty") {
      setError("");
      setStep(3);
      return;
    }
    setError("");
    handleRegister();
  };

  const handleRegister = async () => {
    const { role } = formData;
    if (!role) { setError("Please select your role."); return; }
    await submitForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitForm();
  };

  const validateFacultyFields = () => {
    const { department, designation, experience, phone, linkedin } = formData;
    if (!department.trim()) { setError("Department is required."); return false; }
    if (!designation.trim()) { setError("Designation is required."); return false; }
    if (experience.trim() && !/^\d+\s*(years?)?$/i.test(experience.trim())) { setError("Experience must be a number (e.g. 5 or 5 years)."); return false; }
    if (phone.trim() && !/^[0-9]{10}$/.test(phone.trim())) { setError("Phone number must be exactly 10 digits."); return false; }
    if (linkedin.trim() && !/^https?:\/\/(www\.)?linkedin\.com\/in\/[\w-]+\/?$/.test(linkedin.trim())) { setError("Enter a valid LinkedIn URL (e.g. https://linkedin.com/in/yourname)."); return false; }
    return true;
  };

  const validateStudentFields = () => {
    const { registerNumber, department, year, batch, cgpa, phone, personalEmail, linkedin, github } = formData;
    if (!registerNumber.trim()) { setError("Register Number is required."); return false; }
    if (registerNumber.trim().length < 5) { setError("Register Number must be at least 5 characters."); return false; }
    if (!department.trim()) { setError("Department is required."); return false; }
    if (!year.trim()) { setError("Year is required."); return false; }
    if (!batch.trim()) { setError("Batch is required (e.g., 2023-2027)."); return false; }
    if (!/^\d{4}-\d{4}$/.test(batch.trim())) { setError("Batch must be in format YYYY-YYYY (e.g. 2023-2027)."); return false; }
    if (cgpa.trim() && (isNaN(cgpa) || parseFloat(cgpa) < 0 || parseFloat(cgpa) > 10)) { setError("CGPA must be a number between 0 and 10."); return false; }
    if (phone.trim() && !/^[0-9]{10}$/.test(phone.trim())) { setError("Phone number must be exactly 10 digits."); return false; }
    if (personalEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalEmail.trim())) { setError("Enter a valid personal email address."); return false; }
    if (linkedin.trim() && !/^https?:\/\/(www\.)?linkedin\.com\/in\/[\w-]+\/?$/.test(linkedin.trim())) { setError("Enter a valid LinkedIn URL (e.g. https://linkedin.com/in/yourname)."); return false; }
    if (github.trim() && !/^https?:\/\/(www\.)?github\.com\/[\w-]+\/?$/.test(github.trim())) { setError("Enter a valid GitHub URL (e.g. https://github.com/yourusername)."); return false; }
    return true;
  };

  const validateAlumniFields = () => {
    const { jobTitle, phone, batch, department, linkedin, about } = formData;
    if (!jobTitle.trim() && !phone.trim() && !batch.trim() && !department.trim() && !about.trim()) {
      setError("Please fill in all the required Alumni details."); return false;
    }
    if (!jobTitle.trim()) { setError("Job Title is required."); return false; }
    if (jobTitle.trim().length < 2) { setError("Job Title must be at least 2 characters."); return false; }
    if (!phone.trim()) { setError("Phone Number is required."); return false; }
    if (!/^[0-9]{10}$/.test(phone.trim())) { setError("Phone number must be exactly 10 digits (numbers only)."); return false; }
    if (!batch.trim()) { setError("Batch (Graduation Year) is required."); return false; }
    if (!/^[0-9]{4}$/.test(batch.trim())) { setError("Batch must be a valid 4-digit year (e.g. 2022)."); return false; }
    if (parseInt(batch) < 1980 || parseInt(batch) > new Date().getFullYear()) { setError(`Batch year must be between 1980 and ${new Date().getFullYear()}.`); return false; }
    if (!department.trim()) { setError("Department is required."); return false; }
    if (department.trim().length < 2) { setError("Department must be at least 2 characters."); return false; }
    if (linkedin.trim() && !/^https?:\/\/(www\.)?linkedin\.com\/in\/[\w-]+\/?$/.test(linkedin.trim())) {
      setError("Enter a valid LinkedIn URL (e.g. https://linkedin.com/in/yourname)."); return false;
    }
    if (!about.trim()) { setError("About is required."); return false; }
    if (about.trim().length < 10) { setError("About must be at least 10 characters."); return false; }
    return true;
  };

  const submitForm = async () => {
    const { role, batch } = formData;
    if (!role) {
      setError("Please select your role.");
      return;
    }
    if (role === "Faculty" && !validateFacultyFields()) return;
    if (role === "Student" && !validateStudentFields()) return;
    if (role === "Alumni" && !validateAlumniFields()) return;

    try {
      const endpointMap = {
        Alumni: "http://localhost:8080/api/alumni/register",
        Faculty: "http://localhost:8080/api/faculty/register",
        Student: "http://localhost:8080/api/student/register",
      };
      const endpoint = endpointMap[formData.role];

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const msg = await response.text();
        setError(msg);
        return;
      }

      setShowSuccess(true);
      setTimeout(() => navigate("/login"), 2500);
    } catch {
      setError("Unable to connect to server. Please try again.");
    }
  };

  const container = {
    maxWidth: "900px",
    margin: "0 auto",
    padding: "0 20px",
  };

  const sectionTitle = {
    fontSize: "16px",
    fontWeight: "700",
    color: "#1B3A52",
    margin: "18px 0 8px",
  };

  const labelStyle = {
    fontWeight: "600",
    color: "#1B3A52",
    fontSize: "14px",
    marginBottom: "6px",
    display: "block",
  };

  const inputStyle = {
    width: "100%",
    height: "48px",
    padding: "0 14px",
    borderRadius: "12px",
    border: "1.5px solid #e5e7eb",
    fontSize: "14.5px",
    outline: "none",
    backgroundColor: "#ffffff",
    boxSizing: "border-box",
  };

  const selectStyle = {
    ...inputStyle,
    cursor: "pointer",
  };

  const ruleStyle = (valid) => ({
    fontSize: "12.5px",
    color: valid ? "green" : "#6b7280",
    fontWeight: 500,
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        fontFamily: "Segoe UI, sans-serif",
        minHeight: "100vh",
        backgroundImage:
          "url('https://images.unsplash.com/photo-1523580846011-d3a5bc25702b')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Blur Background */}
      <div
        style={{
          minHeight: "100vh",
          backdropFilter: "blur(6px)",
          background: "rgba(244,247,250,0.75)",
        }}
      >
        {/* Header */}
        <header
          style={{
            width: "100%",
            height: "64px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: "#041822",
            padding: "0 40px",
            boxSizing: "border-box",
          }}
        >
          <div
            onClick={() => navigate("/")}
            style={{ display: "flex", alignItems: "center", cursor: "pointer" }}
          >
            <img
              src={logo}
              alt="Gradlink"
              style={{ height: "48px", width: "auto", objectFit: "contain" }}
            />
          </div>

          <div style={{ display: "flex", gap: "30px", fontWeight: 500, color: "#E2E8F0", fontSize: "14px" }}>
            <span onClick={() => navigate("/about")} style={{ cursor: "pointer" }}>About</span>
            <span onClick={() => navigate("/contact")} style={{ cursor: "pointer" }}>Contact</span>
            <span onClick={() => navigate("/login")} style={{ cursor: "pointer", color: "#5F9598", fontWeight: 600 }}>Login</span>
          </div>
        </header>

        {/* Form */}
        <section
          style={{
            ...container,
            display: "flex",
            justifyContent: "center",
            padding: "40px 0",
          }}
        >
          <motion.div
            key={step}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            style={{
              background: "rgba(255,255,255,0.95)",
              borderRadius: "22px",
              padding: "40px",
              width: "100%",
              maxWidth: "760px",
              boxShadow: "0 20px 45px rgba(0,0,0,0.15)",
            }}
          >
            <h2 style={{ textAlign: "center", color: "#1B3A52" }}>
              Create AMS Account
            </h2>
            <p
              style={{
                textAlign: "center",
                color: "#6b7280",
                marginBottom: "20px",
              }}
            >
              Step {step} of {formData.role === "Alumni" || formData.role === "Student" || formData.role === "Faculty" || step === 3 ? 3 : 2}
            </p>

            <form onSubmit={handleSubmit}>
              {error && (
                <div style={{ background: "#FEE2E2", color: "#B91C1C", padding: "10px 14px", borderRadius: "8px", fontSize: "13.5px", marginBottom: "14px", fontWeight: "500" }}>
                  ⚠️ {error}
                </div>
              )}
              {/* 🔹 STEP 1 */}
              {step === 1 && (
                <>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "22px",
                    }}
                  >
                    <div>
                      <label style={labelStyle}>Full Name</label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter full name"
                        style={inputStyle}
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>Email Address</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter institutional email"
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "22px",
                    }}
                  >
                    <div>
                      <label style={labelStyle}>Password</label>
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Create strong password"
                        style={inputStyle}
                      />

                      {password && (
                        <div
                          style={{
                            marginTop: "10px",
                            padding: "10px",
                            borderRadius: "10px",
                            background: "#f8fafc",
                            border: "1px solid #e2e8f0",
                          }}
                        >
                          <div style={ruleStyle(passwordRules.length)}>
                            {passwordRules.length ? "✓" : "•"} 8+ Characters
                          </div>
                          <div style={ruleStyle(passwordRules.lowercase)}>
                            {passwordRules.lowercase ? "✓" : "•"} Small letter
                          </div>
                          <div style={ruleStyle(passwordRules.uppercase)}>
                            {passwordRules.uppercase ? "✓" : "•"} Capital letter
                          </div>
                          <div style={ruleStyle(passwordRules.number)}>
                            {passwordRules.number ? "✓" : "•"} Number
                          </div>
                          <div style={ruleStyle(passwordRules.special)}>
                            {passwordRules.special ? "✓" : "•"} Special character
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      <label style={labelStyle}>Confirm Password</label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Confirm password"
                        style={inputStyle}
                      />

                      {formData.confirmPassword && (
                        <p
                          style={{
                            marginTop: "8px",
                            fontSize: "13px",
                            color: isMatch ? "green" : "#ef4444",
                            fontWeight: "500",
                          }}
                        >
                          {isMatch
                            ? "✓ Passwords match"
                            : "✗ Passwords do not match"}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleNext}
                    style={{
                      width: "100%",
                      marginTop: "28px",
                      padding: "14px",
                      borderRadius: "12px",
                      border: "none",
                      backgroundColor: "#1B3A52",
                      color: "white",
                      fontWeight: "600",
                      fontSize: "15px",
                      cursor: "pointer",
                    }}
                  >
                    Next
                  </button>
                </>
              )}

              {/* 🔹 STEP 2 - Role Selection */}
              {step === 2 && (
                <>
                  <label style={labelStyle}>Register As</label>
                  <select name="role" value={formData.role} onChange={handleChange} style={selectStyle}>
                    <option value="">Select Role</option>
                    <option value="Faculty">Faculty</option>
                    <option value="Alumni">Alumni</option>
                    <option value="Student">Student</option>
                  </select>

                  {formData.role === "Student" && (
                    <p style={{ marginTop: "12px", fontSize: "13px", color: "#6b7280" }}>
                      ℹ️ Next step: Fill in your student profile details.
                    </p>
                  )}

                  {formData.role === "Alumni" && (
                    <p style={{ marginTop: "12px", fontSize: "13px", color: "#6b7280" }}>
                      ℹ️ Next step: Fill in your Alumni profile details.
                    </p>
                  )}

                  {formData.role === "Faculty" && (
                    <p style={{ marginTop: "12px", fontSize: "13px", color: "#6b7280" }}>
                      ℹ️ Next step: Fill in your Faculty profile details.
                    </p>
                  )}

                  <div style={{ display: "flex", gap: "12px", marginTop: "30px" }}>
                    <button type="button" onClick={() => setStep(1)}
                      style={{ flex: 1, padding: "14px", borderRadius: "12px", border: "2px solid #1B3A52", background: "white", fontWeight: "600", cursor: "pointer" }}>
                      Back
                    </button>
                    <button type="button" onClick={handleRoleNext}
                      style={{ flex: 2, padding: "14px", borderRadius: "12px", border: "none", backgroundColor: "#1B3A52", color: "white", fontWeight: "600", cursor: "pointer" }}>
                      {formData.role === "Alumni" || formData.role === "Student" || formData.role === "Faculty" ? "Next" : "Create Account"}
                    </button>
                  </div>

                  <div style={{ textAlign: "center", background: "#f8fafc", padding: "18px", borderRadius: "14px", border: "1px solid #e2e8f0", marginTop: "24px" }}>
                    <p style={{ marginBottom: "10px", fontWeight: 500 }}>Already have an account?</p>
                    <button type="button" onClick={() => navigate("/login")}
                      style={{ background: "transparent", color: "#1B3A52", border: "2px solid #1B3A52", padding: "10px 26px", borderRadius: "10px", fontWeight: "600", cursor: "pointer" }}>
                      Login to Your Account
                    </button>
                  </div>
                </>
              )}

              {/* 🔹 STEP 3 - Faculty Details */}
              {step === 3 && formData.role === "Faculty" && (
                <>
                  <p style={{ color: "#6b7280", fontSize: "13.5px", marginBottom: "20px" }}>Fill in your faculty profile details (you can update these later).</p>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px" }}>
                    <div>
                      <label style={labelStyle}>Department <span style={{ color: "#ef4444" }}>*</span></label>
                      <select name="department" value={formData.department} onChange={handleChange} style={selectStyle}>
                        <option value="">Select Department</option>
                        {["CSE","EEE","ECE","CIVIL","MECH","IT","AIDS"].map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={labelStyle}>Designation <span style={{ color: "#ef4444" }}>*</span></label>
                      <select name="designation" value={formData.designation} onChange={handleChange} style={selectStyle}>
                        <option value="">Select Designation</option>
                        {["Assistant Professor","Associate Professor","Professor","Head of Department","Dean"].map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={labelStyle}>Experience</label>
                      <input type="text" name="experience" value={formData.experience} onChange={handleChange} placeholder="e.g. 5 years" style={inputStyle} />
                      {formData.experience && !/^\d+\s*(years?)?$/i.test(formData.experience.trim()) && (
                        <p style={{ fontSize: "12px", color: "#ef4444", marginTop: "4px" }}>✗ e.g. 5 or 5 years</p>
                      )}
                      {formData.experience && /^\d+\s*(years?)?$/i.test(formData.experience.trim()) && (
                        <p style={{ fontSize: "12px", color: "green", marginTop: "4px" }}>✓ Valid</p>
                      )}
                    </div>
                    <div>
                      <label style={labelStyle}>Specialization</label>
                      <input type="text" name="specialization" value={formData.specialization} onChange={handleChange} placeholder="e.g. Machine Learning, VLSI" style={inputStyle} />
                      {formData.specialization && formData.specialization.trim().length < 3 && (
                        <p style={{ fontSize: "12px", color: "#ef4444", marginTop: "4px" }}>✗ Min 3 characters required</p>
                      )}
                      {formData.specialization && formData.specialization.trim().length >= 3 && (
                        <p style={{ fontSize: "12px", color: "green", marginTop: "4px" }}>✓ Valid</p>
                      )}
                    </div>
                    <div>
                      <label style={labelStyle}>Monitoring Class</label>
                      <select name="monitoringClass" value={formData.monitoringClass} onChange={handleChange} style={selectStyle}>
                        <option value="">Select Class</option>
                        {["First Year","Second Year","Third Year","Fourth Year"].map((label) => (
                              <option key={label} value={label}>{label}</option>
                            ))}
                      </select>
                    </div>
                    <div>
                      <label style={labelStyle}>Monitoring Section</label>
                      <input type="text" name="monitoringSection" value={formData.monitoringSection}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^a-zA-Z]/g, "").slice(0, 1).toUpperCase();
                          setFormData((prev) => ({ ...prev, monitoringSection: val }));
                          setError("");
                        }}
                        placeholder="e.g. A" style={inputStyle} />
                      {formData.monitoringSection && (
                        <p style={{ fontSize: "12px", color: "green", marginTop: "4px" }}>✓ Section: {formData.monitoringSection}</p>
                      )}
                    </div>
                    <div>
                      <label style={labelStyle}>Phone Number</label>
                      <input type="text" name="phone" value={formData.phone}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9]/g, "").slice(0, 10);
                          setFormData((prev) => ({ ...prev, phone: val }));
                          setError("");
                        }}
                        placeholder="e.g. 9876543210" style={inputStyle} />
                      {formData.phone && formData.phone.length < 10 && (
                        <p style={{ fontSize: "12px", color: "#ef4444", marginTop: "4px" }}>{10 - formData.phone.length} more digit{10 - formData.phone.length !== 1 ? "s" : ""} required</p>
                      )}
                      {formData.phone.length === 10 && (
                        <p style={{ fontSize: "12px", color: "green", marginTop: "4px" }}>✓ Valid phone number</p>
                      )}
                    </div>
                    <div>
                      <label style={labelStyle}>LinkedIn URL</label>
                      <input type="text" name="linkedin" value={formData.linkedin} onChange={handleChange} placeholder="https://linkedin.com/in/yourprofile" style={inputStyle} />
                      {formData.linkedin && !/^https?:\/\/(www\.)?linkedin\.com\/in\/[\w-]+\/?$/.test(formData.linkedin.trim()) && (
                        <p style={{ fontSize: "12px", color: "#ef4444", marginTop: "4px" }}>✗ Enter a valid LinkedIn URL</p>
                      )}
                      {formData.linkedin && /^https?:\/\/(www\.)?linkedin\.com\/in\/[\w-]+\/?$/.test(formData.linkedin.trim()) && (
                        <p style={{ fontSize: "12px", color: "green", marginTop: "4px" }}>✓ Valid</p>
                      )}
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "12px", marginTop: "28px" }}>
                    <button type="button" onClick={() => setStep(2)}
                      style={{ flex: 1, padding: "14px", borderRadius: "12px", border: "2px solid #1B3A52", background: "white", fontWeight: "600", cursor: "pointer" }}>
                      Back
                    </button>
                    <button type="submit"
                      style={{ flex: 2, padding: "14px", borderRadius: "12px", border: "none", backgroundColor: "#1B3A52", color: "white", fontWeight: "600", cursor: "pointer" }}>
                      Create Account
                    </button>
                  </div>
                </>
              )}

              {/* 🔹 STEP 3 - Student Details */}
              {step === 3 && formData.role === "Student" && (
                <>
                  <p style={{ color: "#6b7280", fontSize: "13.5px", marginBottom: "20px" }}>Fill in your student profile details (you can update these later).</p>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px" }}>
                    <div>
                      <label style={labelStyle}>Register Number <span style={{ color: "#ef4444" }}>*</span></label>
                      <input type="text" name="registerNumber" value={formData.registerNumber} onChange={handleChange} placeholder="e.g. 2023CSE001" style={inputStyle} />
                      {formData.registerNumber && formData.registerNumber.trim().length < 5 && (
                        <p style={{ fontSize: "12px", color: "#ef4444", marginTop: "4px" }}>✗ Min 5 characters required</p>
                      )}
                      {formData.registerNumber.trim().length >= 5 && (
                        <p style={{ fontSize: "12px", color: "green", marginTop: "4px" }}>✓ Valid</p>
                      )}
                    </div>
                    <div>
                      <label style={labelStyle}>Department <span style={{ color: "#ef4444" }}>*</span></label>
                      <select name="department" value={formData.department} onChange={handleChange} style={selectStyle}>
                        <option value="">Select Department</option>
                        {["CSE","EEE","ECE","CIVIL","MECH","IT","AIDS"].map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={labelStyle}>Year <span style={{ color: "#ef4444" }}>*</span></label>
                      <select name="year" value={formData.year} onChange={handleChange} style={selectStyle}>
                        <option value="">Select Year</option>
                        {["1st Year","2nd Year","3rd Year","4th Year"].map((y) => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label style={labelStyle}>Section</label>
                      <input type="text" name="section" value={formData.section} onChange={handleChange} placeholder="e.g. A, B, C" style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Batch <span style={{ color: "#ef4444" }}>*</span></label>
                      <input type="text" name="batch" value={formData.batch} onChange={handleChange} placeholder="e.g. 2023-2027" style={inputStyle} />
                      {formData.batch && !/^\d{4}-\d{4}$/.test(formData.batch.trim()) && (
                        <p style={{ fontSize: "12px", color: "#ef4444", marginTop: "4px" }}>✗ Format must be YYYY-YYYY</p>
                      )}
                      {/^\d{4}-\d{4}$/.test(formData.batch.trim()) && (
                        <p style={{ fontSize: "12px", color: "green", marginTop: "4px" }}>✓ Valid</p>
                      )}
                    </div>
                    <div>
                      <label style={labelStyle}>CGPA</label>
                      <input type="text" name="cgpa" value={formData.cgpa} onChange={handleChange} placeholder="e.g. 8.5" style={inputStyle} />
                      {formData.cgpa && (isNaN(formData.cgpa) || parseFloat(formData.cgpa) < 0 || parseFloat(formData.cgpa) > 10) && (
                        <p style={{ fontSize: "12px", color: "#ef4444", marginTop: "4px" }}>✗ Must be between 0 and 10</p>
                      )}
                      {formData.cgpa && !isNaN(formData.cgpa) && parseFloat(formData.cgpa) >= 0 && parseFloat(formData.cgpa) <= 10 && (
                        <p style={{ fontSize: "12px", color: "green", marginTop: "4px" }}>✓ Valid</p>
                      )}
                    </div>
                    <div>
                      <label style={labelStyle}>Phone Number</label>
                      <input type="text" name="phone" value={formData.phone}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9]/g, "").slice(0, 10);
                          setFormData((prev) => ({ ...prev, phone: val }));
                          setError("");
                        }}
                        placeholder="e.g. 9876543210" style={inputStyle} />
                      {formData.phone && formData.phone.length < 10 && (
                        <p style={{ fontSize: "12px", color: "#ef4444", marginTop: "4px" }}>{10 - formData.phone.length} more digit{10 - formData.phone.length !== 1 ? "s" : ""} required</p>
                      )}
                      {formData.phone.length === 10 && (
                        <p style={{ fontSize: "12px", color: "green", marginTop: "4px" }}>✓ Valid phone number</p>
                      )}
                    </div>
                    <div>
                      <label style={labelStyle}>Personal Email</label>
                      <input type="email" name="personalEmail" value={formData.personalEmail} onChange={handleChange} placeholder="e.g. name@gmail.com" style={inputStyle} />
                      {formData.personalEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.personalEmail.trim()) && (
                        <p style={{ fontSize: "12px", color: "#ef4444", marginTop: "4px" }}>✗ Enter a valid email address</p>
                      )}
                      {formData.personalEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.personalEmail.trim()) && (
                        <p style={{ fontSize: "12px", color: "green", marginTop: "4px" }}>✓ Valid</p>
                      )}
                    </div>
                  </div>

                  <div style={{ marginTop: "18px" }}>
                    <label style={labelStyle}>LinkedIn URL</label>
                    <input type="text" name="linkedin" value={formData.linkedin} onChange={handleChange} placeholder="https://linkedin.com/in/yourprofile" style={inputStyle} />
                    {formData.linkedin && !/^https?:\/\/(www\.)?linkedin\.com\/in\/[\w-]+\/?$/.test(formData.linkedin.trim()) && (
                      <p style={{ fontSize: "12px", color: "#ef4444", marginTop: "4px" }}>✗ Enter a valid LinkedIn URL</p>
                    )}
                    {formData.linkedin && /^https?:\/\/(www\.)?linkedin\.com\/in\/[\w-]+\/?$/.test(formData.linkedin.trim()) && (
                      <p style={{ fontSize: "12px", color: "green", marginTop: "4px" }}>✓ Valid</p>
                    )}
                  </div>

                  <div style={{ marginTop: "18px" }}>
                    <label style={labelStyle}>GitHub URL</label>
                    <input type="text" name="github" value={formData.github} onChange={handleChange} placeholder="https://github.com/yourusername" style={inputStyle} />
                    {formData.github && !/^https?:\/\/(www\.)?github\.com\/[\w-]+\/?$/.test(formData.github.trim()) && (
                      <p style={{ fontSize: "12px", color: "#ef4444", marginTop: "4px" }}>✗ Enter a valid GitHub URL</p>
                    )}
                    {formData.github && /^https?:\/\/(www\.)?github\.com\/[\w-]+\/?$/.test(formData.github.trim()) && (
                      <p style={{ fontSize: "12px", color: "green", marginTop: "4px" }}>✓ Valid</p>
                    )}
                  </div>

                  <div style={{ marginTop: "18px" }}>
                    <label style={labelStyle}>Skills <span style={{ fontWeight: 400, color: "#9CA3AF" }}>(optional, comma-separated)</span></label>
                    <input type="text" name="skills" value={formData.skills} onChange={handleChange} placeholder="e.g. React, Java, Python" style={inputStyle} />
                  </div>

                  <div style={{ display: "flex", gap: "12px", marginTop: "28px" }}>
                    <button type="button" onClick={() => setStep(2)}
                      style={{ flex: 1, padding: "14px", borderRadius: "12px", border: "2px solid #1B3A52", background: "white", fontWeight: "600", cursor: "pointer" }}>
                      Back
                    </button>
                    <button type="submit"
                      style={{ flex: 2, padding: "14px", borderRadius: "12px", border: "none", backgroundColor: "#1B3A52", color: "white", fontWeight: "600", cursor: "pointer" }}>
                      Create Account
                    </button>
                  </div>
                </>
              )}

              {/* 🔹 STEP 3 - Alumni Details */}
              {step === 3 && formData.role === "Alumni" && (
                <>
                  <p style={{ color: "#6b7280", fontSize: "13.5px", marginBottom: "20px" }}>Fill in your Alumni profile details (you can update these later).</p>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px" }}>
                    <div>
                      <label style={labelStyle}>Job Title</label>
                      <input type="text" name="jobTitle" value={formData.jobTitle} onChange={handleChange} placeholder="e.g. Software Engineer" style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Phone Number</label>
                      <input type="text" name="phone" value={formData.phone}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9]/g, "").slice(0, 10);
                          setFormData((prev) => ({ ...prev, phone: val }));
                          setError("");
                        }}
                        placeholder="e.g. 9876543210" style={inputStyle} />
                      {formData.phone && formData.phone.length < 10 && (
                        <p style={{ fontSize: "12px", color: "#ef4444", marginTop: "4px" }}>
                          {10 - formData.phone.length} more digit{10 - formData.phone.length !== 1 ? "s" : ""} required
                        </p>
                      )}
                      {formData.phone.length === 10 && (
                        <p style={{ fontSize: "12px", color: "green", marginTop: "4px" }}>✓ Valid phone number</p>
                      )}
                    </div>
                    <div>
                      <label style={labelStyle}>Batch (Graduation Year)</label>
                      <input type="text" name="batch" value={formData.batch} onChange={handleChange} placeholder="e.g. 2022" style={inputStyle} />
                    </div>
                    <div>
                      <label style={labelStyle}>Department</label>
                      <select name="department" value={formData.department} onChange={handleChange} style={selectStyle}>
                        <option value="">Select Department</option>
                        {["CSE","EEE","ECE","CIVIL","MECH","IT","AIDS"].map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div style={{ marginTop: "18px" }}>
                    <label style={labelStyle}>LinkedIn URL</label>
                    <input type="text" name="linkedin" value={formData.linkedin} onChange={handleChange} placeholder="https://linkedin.com/in/yourprofile" style={inputStyle} />
                  </div>

                  <div style={{ marginTop: "18px" }}>
                    <label style={labelStyle}>About</label>
                    <textarea name="about" value={formData.about} onChange={handleChange} placeholder="Brief bio about yourself..." rows={3}
                      style={{ ...inputStyle, height: "auto", padding: "12px 14px", resize: "vertical" }} />
                  </div>

                  <div style={{ marginTop: "18px" }}>
                    <label style={labelStyle}>Skills <span style={{ fontWeight: 400, color: "#9CA3AF" }}>(optional, comma-separated)</span></label>
                    <input type="text" name="skills" value={formData.skills} onChange={handleChange} placeholder="e.g. React, Java, Machine Learning" style={inputStyle} />
                  </div>

                  <div style={{ display: "flex", gap: "12px", marginTop: "28px" }}>
                    <button type="button" onClick={() => setStep(2)}
                      style={{ flex: 1, padding: "14px", borderRadius: "12px", border: "2px solid #1B3A52", background: "white", fontWeight: "600", cursor: "pointer" }}>
                      Back
                    </button>
                    <button type="submit"
                      style={{ flex: 2, padding: "14px", borderRadius: "12px", border: "none", backgroundColor: "#1B3A52", color: "white", fontWeight: "600", cursor: "pointer" }}>
                      Create Account
                    </button>
                  </div>
                </>
              )}
            </form>
          </motion.div>
        </section>
      </div>

      {/* 🔥 SUCCESS ANIMATION OVERLAY */}
{showSuccess && (
  <div
    style={{
      position: "fixed",
      inset: 0,
      background: "rgba(0,0,0,0.4)",
      backdropFilter: "blur(6px)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 999,
    }}
  >
    <motion.div
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.4 }}
      style={{
        background: "white",
        padding: "50px 60px",
        borderRadius: "20px",
        textAlign: "center",
        boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
      }}
    >
      {/* Circle Tick Animation */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 12 }}
        style={{
          width: "90px",
          height: "90px",
          borderRadius: "50%",
          background: "#22c55e",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          margin: "0 auto 20px",
        }}
      >
        <motion.svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <motion.path d="M20 6L9 17l-5-5" />
        </motion.svg>
      </motion.div>

      <h2
        style={{
          color: "#1B3A52",
          marginBottom: "8px",
        }}
      >
        Signup Successful!
      </h2>

      <p
        style={{
          color: "#6b7280",
          fontSize: "14px",
        }}
      >
        Your account has been created successfully.
        <br />
        Redirecting to login...
      </p>
    </motion.div>
  </div>
)}
    </motion.div>
  );
};

export default Signup;