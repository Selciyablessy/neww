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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { role, batch } = formData;

    if (!role) {
      setError("Please select your role.");
      return;
    }
    if (role === "Student" && !batch) {
      setError("Please enter your batch (e.g., 2023-2027).");
      return;
    }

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
              Step {step} of 2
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

              {/* 🔹 STEP 2 */}
              {step === 2 && (
                <>

                  <label style={labelStyle}>Register As</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    style={selectStyle}
                  >
                    <option value="">Select Role</option>
                    <option value="Faculty">Faculty</option>
                    <option value="Alumni">Alumni</option>
                    <option value="Student">Student</option>
                  </select>

                  {formData.role === "Student" && (
                    <div style={{ marginTop: "20px" }}>
                      <label style={labelStyle}>
                        Batch (e.g., 2023-2027)
                      </label>
                      <input
                        type="text"
                        name="batch"
                        value={formData.batch}
                        onChange={handleChange}
                        placeholder="Enter your batch"
                        style={inputStyle}
                      />
                    </div>
                  )}

                  <div
                    style={{
                      display: "flex",
                      gap: "12px",
                      marginTop: "30px",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      style={{
                        flex: 1,
                        padding: "14px",
                        borderRadius: "12px",
                        border: "2px solid #1B3A52",
                        background: "white",
                        fontWeight: "600",
                        cursor: "pointer",
                      }}
                    >
                      Back
                    </button>

                    <button
                      type="submit"
                      style={{
                        flex: 2,
                        padding: "14px",
                        borderRadius: "12px",
                        border: "none",
                        backgroundColor: "#1B3A52",
                        color: "white",
                        fontWeight: "600",
                        cursor: "pointer",
                      }}
                    >
                      Create Account
                    </button>
                  </div>

                  {/* Already have account */}
                  <div
                    style={{
                      textAlign: "center",
                      background: "#f8fafc",
                      padding: "18px",
                      borderRadius: "14px",
                      border: "1px solid #e2e8f0",
                      marginTop: "24px",
                    }}
                  >
                    <p style={{ marginBottom: "10px", fontWeight: 500 }}>
                      Already have an account?
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate("/login")}
                      style={{
                        background: "transparent",
                        color: "#1B3A52",
                        border: "2px solid #1B3A52",
                        padding: "10px 26px",
                        borderRadius: "10px",
                        fontWeight: "600",
                        cursor: "pointer",
                      }}
                    >
                      Login to Your Account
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