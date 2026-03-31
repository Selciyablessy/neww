import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import StudentHeader from "./StudentHeader";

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

  const [showDialog, setShowDialog] = useState(false);
  const [selectedAlumni, setSelectedAlumni] = useState(null);
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [batchFilter, setBatchFilter] = useState("");

  useEffect(() => {
    fetch("http://localhost:8080/api/alumni/status/Approved")
      .then((r) => r.ok ? r.json() : [])
      .then((data) => { setAlumni(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const departments = [...new Set(alumni.map((a) => a.department).filter(Boolean))];
  const batches = [...new Set(alumni.map((a) => a.batch).filter(Boolean))];

  const filteredAlumni = alumni.filter((alum) =>
    alum.name.toLowerCase().includes(search.toLowerCase()) &&
    (departmentFilter === "" || alum.department === departmentFilter) &&
    (batchFilter === "" || alum.batch === batchFilter)
  );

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
      <div style={{ background: "#fff", borderBottom: "1px solid #E5E7EB", padding: "14px 32px", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 15, fontWeight: 700, color: "#041822" }}>Alumni Network</span>
        <span style={{ fontSize: 12, color: "#94A3B8" }}>—</span>
        <span style={{ fontSize: 12, color: "#64748B" }}>Browse and connect with alumni from your institution</span>
      </div>
      <main style={{ flex: 1, padding: "40px" }}>

          {/* Filters */}
          <div style={{ display: "flex", gap: "12px", marginBottom: "24px", flexWrap: "wrap" }}>
            <input
              type="text" placeholder="Search by name..." value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ padding: "8px 14px", borderRadius: "8px", border: `1px solid ${colors.border}`, fontSize: "13px", minWidth: "200px" }}
            />
            <select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)}
              style={{ padding: "8px 14px", borderRadius: "8px", border: `1px solid ${colors.border}`, fontSize: "13px", cursor: "pointer" }}>
              <option value="">All Departments</option>
              {departments.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)}
              style={{ padding: "8px 14px", borderRadius: "8px", border: `1px solid ${colors.border}`, fontSize: "13px", cursor: "pointer" }}>
              <option value="">All Batches</option>
              {batches.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>

          {loading ? (
            <p style={{ color: colors.textLight }}>Loading alumni...</p>
          ) : filteredAlumni.length === 0 ? (
            <p style={{ color: colors.textLight }}>No alumni found.</p>
          ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "22px" }}>
            {filteredAlumni.map((alum) => (
              <div key={alum.id} style={{ background: colors.card, borderRadius: "12px", padding: "20px", border: `1px solid ${colors.border}` }}>
                <div style={{ width: "44px", height: "44px", borderRadius: "50%", background: "#1D546D20", color: "#1D546D", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: "700", fontSize: "18px", marginBottom: "10px" }}>
                  {alum.name.charAt(0).toUpperCase()}
                </div>
                <h3 style={{ color: colors.secondary, margin: "0 0 4px" }}>{alum.name}</h3>
                <p style={{ fontSize: "13px", color: colors.textLight, margin: "0 0 4px" }}>
                  {alum.department || "—"} • Batch {alum.batch || "—"}
                </p>
                <p style={{ fontSize: "13px", margin: "0 0 4px" }}>
                  {alum.jobTitle || "—"}
                </p>
                {alum.about && (
                  <p style={{ fontSize: "12px", color: colors.textLight, margin: "4px 0", overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                    {alum.about}
                  </p>
                )}
                <div style={{ marginTop: "15px", display: "flex", gap: "10px" }}>
                  <button onClick={() => navigate(`/alumni-profile/${alum.id}`)}
                    style={{ flex: 1, padding: "8px", borderRadius: "8px", border: `1px solid ${colors.secondary}`, background: "#fff", cursor: "pointer", fontSize: "13px" }}>
                    View Profile
                  </button>
                  <button onClick={() => handleRequestClick(alum)}
                    style={{ flex: 1, padding: "8px", borderRadius: "8px", border: "none", backgroundColor: colors.secondary, color: "#fff", cursor: "pointer", fontSize: "13px" }}>
                    Request
                  </button>
                </div>
              </div>
            ))}
          </div>
          )}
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
  );
};

export default AlumniList;
