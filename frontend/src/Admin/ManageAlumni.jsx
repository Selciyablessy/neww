import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiEdit, FiTrash2, FiX, FiUserPlus } from "react-icons/fi";
import AdminHeader from "./AdminHeader";

const EMPTY_FORM = { name: "", email: "", password: "", phone: "", batch: "", department: "", jobTitle: "", linkedin: "", skills: "", status: "Approved" };

const C = {
  primary: "#0F0E0E", secondary: "#1D546D", bg: "#F4F7FA",
  card: "#FFFFFF", textLight: "#6B7280", border: "#E5E7EB",
};

const ManageAlumni = () => {
  const navigate = useNavigate();
  const [alumni, setAlumni] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = add mode
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const t = (text) => text;

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchAlumni();
  }, []);

  const fetchAlumni = () => {
    fetch("http://localhost:8080/api/alumni")
      .then(r => r.ok ? r.json() : [])
      .then(d => setAlumni(d))
      .catch(() => {});
  };

  const filteredAlumni = alumni.filter(a =>
    a.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openAdd = () => {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setShowForm(true);
  };

  const openEdit = (alum) => {
    setEditTarget(alum);
    setForm({
      name: alum.name || "", email: alum.email || "", password: "",
      phone: alum.phone || "", batch: alum.batch || "",
      department: alum.department || "", jobTitle: alum.jobTitle || "",
      linkedin: alum.linkedin || "", skills: alum.skills || "",
      status: alum.status || "Approved",
    });
    setFormError("");
    setShowForm(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormLoading(true);
    try {
      let res;
      if (editTarget) {
        const payload = { ...form };
        if (!payload.password) delete payload.password;
        res = await fetch(`http://localhost:8080/api/alumni/${editTarget.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("http://localhost:8080/api/alumni/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        });
      }
      if (res.ok) {
        setShowForm(false);
        fetchAlumni();
      } else {
        const msg = await res.text();
        setFormError(msg || "Something went wrong.");
      }
    } catch {
      setFormError("Server error. Please try again.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await fetch(`http://localhost:8080/api/alumni/${deleteTarget.id}`, { method: "DELETE" });
      setAlumni(prev => prev.filter(a => a.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch {
    } finally {
      setDeleteLoading(false);
    }
  };

  const Field = ({ label, name, type = "text", required, placeholder }) => (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.primary, marginBottom: 5 }}>{label}{required && " *"}</label>
      <input
        type={type} required={required} placeholder={placeholder}
        value={form[name]} onChange={e => setForm(f => ({ ...f, [name]: e.target.value }))}
        style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 13, outline: "none", boxSizing: "border-box" }}
      />
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "Segoe UI, sans-serif" }}>
      <AdminHeader />

      {/* ── Logout Modal ── */}
      {/* ── Delete Confirmation Modal ── */}
      <AnimatePresence>
        {deleteTarget && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              style={{ background: C.card, padding: "28px 30px", borderRadius: 14, width: 360, textAlign: "center", boxShadow: "0 14px 35px rgba(0,0,0,0.18)" }}>
              <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#FEF2F2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 24 }}>🗑️</div>
              <h3 style={{ color: C.primary, marginBottom: 8, fontSize: 18, fontWeight: 700 }}>Delete Alumni?</h3>
              <p style={{ fontSize: 13.5, color: C.textLight, marginBottom: 6, lineHeight: 1.6 }}>
                You are about to delete <strong>{deleteTarget.name}</strong>.
              </p>
              <p style={{ fontSize: 13, color: "#EF4444", marginBottom: 24 }}>This action cannot be undone.</p>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setDeleteTarget(null)} style={{ flex: 1, padding: 10, borderRadius: 8, border: `1px solid ${C.border}`, background: C.card, color: C.primary, fontWeight: 500, cursor: "pointer" }}>Cancel</button>
                <button onClick={handleDelete} disabled={deleteLoading}
                  style={{ flex: 1, padding: 10, borderRadius: 8, border: "none", background: "#EF4444", color: "#fff", fontWeight: 600, cursor: "pointer", opacity: deleteLoading ? 0.7 : 1 }}>
                  {deleteLoading ? "Deleting..." : "Yes, Delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Add / Edit Modal ── */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", backdropFilter: "blur(4px)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              style={{ background: C.card, borderRadius: 16, width: "100%", maxWidth: 560, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>

              {/* Modal Header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, background: C.card, zIndex: 1 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: C.primary }}>{editTarget ? "Edit Alumni" : "Add New Alumni"}</h3>
                  <p style={{ margin: "3px 0 0", fontSize: 12, color: C.textLight }}>{editTarget ? `Editing ${editTarget.name}` : "Fill in the details to add a new alumni"}</p>
                </div>
                <button onClick={() => setShowForm(false)} style={{ background: "#F3F4F6", border: "none", borderRadius: "50%", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                  <FiX size={16} />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleFormSubmit} style={{ padding: "20px 24px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
                  <Field label={t("Full Name")} name="name" required placeholder="Enter full name" />
                  <Field label={t("Email")} name="email" type="email" required placeholder="Enter email" />
                  <Field label={t(editTarget ? "New Password (leave blank to keep)" : "Password")} name="password" type="password" required={!editTarget} placeholder="Enter password" />
                  <Field label={t("Phone")} name="phone" placeholder="Enter phone number" />
                  <Field label={t("Batch")} name="batch" placeholder="e.g. 2020" />
                  <Field label={t("Department")} name="department" placeholder="e.g. Computer Science" />
                  <Field label={t("Job Title")} name="jobTitle" placeholder="e.g. Software Engineer" />
                  <Field label={t("LinkedIn")} name="linkedin" placeholder="LinkedIn profile URL" />
                </div>
                <Field label="Skills" name="skills" placeholder="e.g. React, Java, Python" />

                <div style={{ marginBottom: 14 }}>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: C.primary, marginBottom: 5 }}>Status</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                    style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 13, outline: "none" }}>
                    <option value="Approved">Approved</option>
                    <option value="Pending">Pending</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>

                {formError && <p style={{ color: "#EF4444", fontSize: 13, marginBottom: 14 }}>{formError}</p>}

                <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                  <button type="button" onClick={() => setShowForm(false)}
                    style={{ padding: "10px 22px", borderRadius: 8, border: `1px solid ${C.border}`, background: C.card, color: C.primary, fontWeight: 500, cursor: "pointer", fontSize: 14 }}>
                    Cancel
                  </button>
                  <button type="submit" disabled={formLoading}
                    style={{ padding: "10px 22px", borderRadius: 8, border: "none", background: C.secondary, color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 14, opacity: formLoading ? 0.7 : 1 }}>
                    {formLoading ? "Saving..." : editTarget ? "Save Changes" : "Add Alumni"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Body ── */}
      <div style={{ background: "#fff", borderBottom: "1px solid #E5E7EB", padding: "14px 32px", display: "flex", alignItems: "center", gap: 10 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1D546D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
        <span style={{ fontSize: 15, fontWeight: 700, color: "#0F0E0E" }}>Manage Alumni</span>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
        <span style={{ fontSize: 12, color: "#6B7280" }}>View, add, edit and manage all registered alumni</span>
      </div>

      <div style={{ padding: "30px 40px" }}>

        <div style={{ background: C.card, borderRadius: 16, padding: 25, boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}>

          {/* Toolbar */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
            <div style={{ position: "relative", width: 300 }}>
              <FiSearch style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.textLight }} />
              <input type="text" placeholder="Search alumni..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                style={{ width: "100%", padding: "10px 10px 10px 40px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 14, outline: "none", boxSizing: "border-box" }} />
            </div>
            <button onClick={openAdd}
              style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 20px", background: C.secondary, color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 14 }}>
              <FiUserPlus size={16} /> Add Alumni
            </button>
          </div>

          {/* Table */}
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#F9FAFB" }}>
                  {["#", "Name", "Batch", "Department", "Email", "Job Title", "Status", "Actions"].map(h => (
                    <th key={h} style={{ padding: "11px 14px", textAlign: "left", color: C.textLight, fontWeight: 600, fontSize: 12, borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredAlumni.length === 0 ? (
                  <tr><td colSpan={8} style={{ padding: 36, textAlign: "center", color: C.textLight }}>No alumni found.</td></tr>
                ) : (
                  filteredAlumni.map((alum, i) => (
                    <tr key={alum.id} style={{ borderBottom: `1px solid ${C.border}` }}
                      onMouseEnter={e => e.currentTarget.style.background = "#F9FAFB"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <td style={{ padding: "12px 14px", color: C.textLight, fontSize: 13 }}>{i + 1}</td>
                      <td style={{ padding: "12px 14px", fontWeight: 600, fontSize: 14 }}>{alum.name}</td>
                      <td style={{ padding: "12px 14px", fontSize: 13 }}>{alum.batch || "—"}</td>
                      <td style={{ padding: "12px 14px", fontSize: 13 }}>{alum.department || "—"}</td>
                      <td style={{ padding: "12px 14px", color: C.textLight, fontSize: 13 }}>{alum.email}</td>
                      <td style={{ padding: "12px 14px", fontSize: 13 }}>{alum.jobTitle || "—"}</td>
                      <td style={{ padding: "12px 14px" }}>
                        <span style={{ padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                          background: alum.status === "Approved" ? "#ECFDF5" : alum.status === "Pending" ? "#FFFBEB" : "#FEF2F2",
                          color: alum.status === "Approved" ? "#10B981" : alum.status === "Pending" ? "#F59E0B" : "#EF4444" }}>
                          {alum.status}
                        </span>
                      </td>
                      <td style={{ padding: "12px 14px" }}>
                        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                          <button onClick={() => openEdit(alum)}
                            style={{ display: "flex", alignItems: "center", gap: 4, padding: "6px 12px", borderRadius: 8, border: `1px solid ${C.secondary}`, background: "#fff", color: C.secondary, fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
                            <FiEdit size={13} /> Edit
                          </button>
                          <button onClick={() => setDeleteTarget(alum)}
                            style={{ display: "flex", alignItems: "center", gap: 4, padding: "6px 12px", borderRadius: 8, border: "1px solid #EF4444", background: "#fff", color: "#EF4444", fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
                            <FiTrash2 size={13} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <p style={{ marginTop: 16, fontSize: 13, color: C.textLight }}>Total: {filteredAlumni.length} alumni</p>
        </div>
      </div>
    </div>
  );
};

export default ManageAlumni;
