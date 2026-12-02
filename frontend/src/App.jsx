import { useEffect, useState } from "react";
import "./App.css";
import AuditCharts from "./AuditCharts";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

export default function App() {
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState("calculator");
  const [loginForm, setLoginForm] = useState({
    engineerName: "Kaushal Sakthivel",
    facilityId: "TANGEDCO-HT-KRR-04",
    role: "Plant Energy Auditor",
  });

  const [audits, setAudits] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [auditForm, setAuditForm] = useState({
    auditMonth: "December 2026",
    totalActivePowerKw: "150",
    measuredPf: "0.78",
    targetPf: "0.95",
    operatingHoursPerMonth: "360",
  });

  const [equipForm, setEquipForm] = useState({
    equipmentName: "",
    zoneName: "Main Assembly Line",
    ratedPowerKw: "",
    operatingHoursPerDay: "12",
    baselinePf: "0.80",
  });

  const fetchData = async () => {
    try {
      const [auditsRes, equipRes] = await Promise.all([
        fetch(`${API_BASE}/audits`),
        fetch(`${API_BASE}/equipment`),
      ]);
      if (!auditsRes.ok || !equipRes.ok) throw new Error("Failed to fetch data from backend");
      setAudits(await auditsRes.json());
      setEquipment(await equipRes.json());
      setError("");
    } catch (err) {
      setError("Cannot reach Spring Boot backend. Ensure the server is awake and running.");
    }
  };

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setUser(loginForm);
    setActivePage("calculator");
    fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(loginForm),
    }).catch(() => {});
  };

  const handleAuditSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/audits/calculate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          auditMonth: auditForm.auditMonth,
          totalActivePowerKw: parseFloat(auditForm.totalActivePowerKw),
          measuredPf: parseFloat(auditForm.measuredPf),
          targetPf: parseFloat(auditForm.targetPf),
          operatingHoursPerMonth: parseFloat(auditForm.operatingHoursPerMonth),
          auditedBy: `${user.engineerName} (${user.role})`,
        }),
      });
      if (!res.ok) throw new Error("Calculation failed");
      await fetchData();
    } catch (err) {
      setError("Error saving audit calculation.");
    } finally {
      setLoading(false);
    }
  };

  const handleEquipSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch(`${API_BASE}/equipment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          equipmentName: equipForm.equipmentName,
          zoneName: equipForm.zoneName,
          ratedPowerKw: parseFloat(equipForm.ratedPowerKw),
          operatingHoursPerDay: parseFloat(equipForm.operatingHoursPerDay),
          baselinePf: parseFloat(equipForm.baselinePf),
          createdBy: `${user.engineerName} (${user.role})`,
        }),
      });
      if (!res.ok) throw new Error("Failed to add equipment");
      setEquipForm({ ...equipForm, equipmentName: "", ratedPowerKw: "" });
      await fetchData();
    } catch (err) {
      setError("Error saving equipment.");
    }
  };

  const handleDeleteAudit = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/audits/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete audit");
      await fetchData();
    } catch (err) {
      setError("Error deleting audit record.");
    }
  };

  const handleDeleteEquipment = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/equipment/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete equipment");
      await fetchData();
    } catch (err) {
      setError("Error deleting equipment record.");
    }
  };

  const handleExportCsv = () => {
    if (audits.length === 0) return;
    const headers = [
      "Audit Month",
      "Load (kW)",
      "Measured PF",
      "Target PF",
      "Required Capacitor (kVAR)",
      "Estimated Penalty (INR)",
      "Projected Savings (INR)",
      "Audited By",
      "Compliance Status",
    ];
    const rows = audits.map((a) => [
      `"${a.auditMonth}"`,
      a.totalActivePowerKw,
      a.measuredPf,
      a.targetPf,
      a.requiredCapacitorKvar,
      a.estimatedPenaltyInr,
      a.estimatedSavingsInr,
      `"${a.auditedBy || "System"}"`,
      a.measuredPf < 0.9 ? "PENALTY ALERT (<0.90 PF)" : "COMPLIANT",
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "TariffGuard_Compliance_Ledger.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // PAGE 1: LOGIN PAGE (Plant Engineer / Energy Auditor Role Login)
  if (!user) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem", fontFamily: "system-ui, sans-serif", color: "#f1f5f9" }}>
        <form onSubmit={handleLoginSubmit} style={{ width: "100%", maxWidth: "430px", background: "#1e293b", padding: "2rem", borderRadius: "12px", border: "1px solid #334155", boxShadow: "0 10px 25px rgba(0,0,0,0.4)" }}>
          <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
            <div style={{ fontSize: "2rem", marginBottom: "0.25rem" }}>⚡</div>
            <h1 style={{ margin: 0, fontSize: "1.8rem", color: "#38bdf8" }}>TariffGuard</h1>
            <p style={{ margin: "0.4rem 0 0", fontSize: "0.9rem", color: "#94a3b8" }}>
              Industrial Power Factor Penalty &amp; Load Audit Portal
            </p>
          </div>

          <label style={{ display: "block", marginBottom: "0.9rem", fontSize: "0.9rem" }}>
            Auditor / Engineer Name
            <input
              type="text"
              required
              value={loginForm.engineerName}
              onChange={(e) => setLoginForm({ ...loginForm, engineerName: e.target.value })}
              style={{ width: "100%", padding: "0.6rem", marginTop: "0.3rem", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
            />
          </label>

          <label style={{ display: "block", marginBottom: "0.9rem", fontSize: "0.9rem" }}>
            Facility / HT Service ID
            <input
              type="text"
              required
              value={loginForm.facilityId}
              onChange={(e) => setLoginForm({ ...loginForm, facilityId: e.target.value })}
              style={{ width: "100%", padding: "0.6rem", marginTop: "0.3rem", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
            />
          </label>

          <label style={{ display: "block", marginBottom: "1.3rem", fontSize: "0.9rem" }}>
            Access Role
            <select
              value={loginForm.role}
              onChange={(e) => setLoginForm({ ...loginForm, role: e.target.value })}
              style={{ width: "100%", padding: "0.6rem", marginTop: "0.3rem", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
            >
              <option value="Plant Energy Auditor">Plant Energy Auditor</option>
              <option value="Chief Electrical Engineer">Chief Electrical Engineer</option>
              <option value="Substation Compliance Officer">Substation Compliance Officer</option>
            </select>
          </label>

          <button
            type="submit"
            style={{ width: "100%", padding: "0.75rem", borderRadius: "6px", border: "none", background: "#0284c7", color: "#fff", fontWeight: "700", fontSize: "1rem", cursor: "pointer" }}
          >
            Enter Audit Workspace →
          </button>
        </form>
      </div>
    );
  }

  const latestAudit = audits[audits.length - 1];
  const penaltyAlertCount = audits.filter((a) => a.measuredPf < 0.9).length;
  const totalRegisteredKw = equipment.reduce((sum, item) => sum + (item.ratedPowerKw || 0), 0);

  const navTabStyle = (pageKey) => ({
    padding: "0.55rem 1rem",
    borderRadius: "6px",
    border: activePage === pageKey ? "1px solid #38bdf8" : "1px solid #334155",
    background: activePage === pageKey ? "#0284c7" : "#1e293b",
    color: "#fff",
    fontWeight: "600",
    fontSize: "0.9rem",
    cursor: "pointer",
  });

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "1.5rem 2rem 3rem", fontFamily: "system-ui, sans-serif", color: "#f1f5f9" }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", borderBottom: "1px solid #334155", paddingBottom: "1rem", marginBottom: "1.25rem" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "1.75rem", color: "#38bdf8" }}>⚡ TariffGuard</h1>
          <p style={{ margin: "0.25rem 0 0", fontSize: "0.85rem", color: "#94a3b8" }}>
            {user.facilityId} • Signed in as <strong style={{ color: "#e2e8f0" }}>{user.engineerName}</strong> ({user.role})
          </p>
        </div>
        <button
          onClick={() => setUser(null)}
          style={{ padding: "0.45rem 0.9rem", borderRadius: "6px", border: "1px solid #475569", background: "transparent", color: "#cbd5e1", fontSize: "0.85rem", cursor: "pointer" }}
        >
          Switch Role / Logout
        </button>
      </header>

      {/* MULTI-PAGE NAVIGATION BAR */}
      <nav style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", marginBottom: "1.75rem" }}>
        <button onClick={() => setActivePage("calculator")} style={navTabStyle("calculator")}>
          1. Live Audit &amp; Capacitor Calculator
        </button>
        <button onClick={() => setActivePage("registry")} style={navTabStyle("registry")}>
          2. Facility &amp; Equipment Registry ({equipment.length})
        </button>
        <button onClick={() => setActivePage("ledger")} style={navTabStyle("ledger")}>
          3. Billing &amp; Compliance Ledger ({audits.length})
        </button>
      </nav>

      {error && (
        <div style={{ background: "#7f1d1d", color: "#fecaca", padding: "0.9rem 1rem", borderRadius: "8px", marginBottom: "1.5rem" }}>
          {error}
        </div>
      )}

      {/* PAGE 2: LIVE AUDIT & CAPACITOR SIZING CALCULATOR PAGE */}
      {activePage === "calculator" && (
        <div>
          {latestAudit && (
            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem", marginBottom: "1.75rem" }}>
              <div style={{ background: "#1e293b", padding: "1.2rem", borderRadius: "10px", border: "1px solid #334155" }}>
                <div style={{ fontSize: "0.85rem", color: "#94a3b8" }}>Latest Audit ({latestAudit.auditMonth})</div>
                <div style={{ fontSize: "1.55rem", fontWeight: "700", marginTop: "0.4rem", color: latestAudit.measuredPf < 0.9 ? "#f87171" : "#4ade80" }}>
                  PF {latestAudit.measuredPf} → {latestAudit.targetPf}
                </div>
              </div>
              <div style={{ background: "#1e293b", padding: "1.2rem", borderRadius: "10px", border: "1px solid #334155" }}>
                <div style={{ fontSize: "0.85rem", color: "#94a3b8" }}>Required Capacitor Bank</div>
                <div style={{ fontSize: "1.55rem", fontWeight: "700", marginTop: "0.4rem", color: "#38bdf8" }}>
                  {latestAudit.requiredCapacitorKvar} kVAR
                </div>
              </div>
              <div style={{ background: "#1e293b", padding: "1.2rem", borderRadius: "10px", border: "1px solid #334155" }}>
                <div style={{ fontSize: "0.85rem", color: "#94a3b8" }}>Estimated Monthly Penalty</div>
                <div style={{ fontSize: "1.55rem", fontWeight: "700", marginTop: "0.4rem", color: "#fbbf24" }}>
                  ₹{latestAudit.estimatedPenaltyInr.toLocaleString("en-IN")}
                </div>
              </div>
              <div style={{ background: "#1e293b", padding: "1.2rem", borderRadius: "10px", border: "1px solid #334155" }}>
                <div style={{ fontSize: "0.85rem", color: "#94a3b8" }}>Projected Monthly Savings</div>
                <div style={{ fontSize: "1.55rem", fontWeight: "700", marginTop: "0.4rem", color: "#4ade80" }}>
                  ₹{latestAudit.estimatedSavingsInr.toLocaleString("en-IN")}
                </div>
              </div>
            </section>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "1.5rem", marginBottom: "1.5rem" }}>
            <form onSubmit={handleAuditSubmit} style={{ background: "#1e293b", padding: "1.5rem", borderRadius: "10px", border: "1px solid #334155" }}>
              <h2 style={{ marginTop: 0, fontSize: "1.2rem", color: "#38bdf8" }}>Live Audit &amp; Capacitor Sizing Calculator</h2>
              <p style={{ fontSize: "0.85rem", color: "#94a3b8", marginTop: "-0.3rem", marginBottom: "1rem" }}>
                Formula: Q<sub>c</sub> = P · (tan φ<sub>1</sub> − tan φ<sub>2</sub>) • TANGEDCO 0.90 PF threshold
              </p>
              <label style={{ display: "block", marginBottom: "0.75rem", fontSize: "0.9rem" }}>
                Audit Month
                <input
                  type="text"
                  required
                  value={auditForm.auditMonth}
                  onChange={(e) => setAuditForm({ ...auditForm, auditMonth: e.target.value })}
                  style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
                />
              </label>
              <label style={{ display: "block", marginBottom: "0.75rem", fontSize: "0.9rem" }}>
                Total Active Power (kW) {totalRegisteredKw > 0 && <span style={{ color: "#38bdf8", fontSize: "0.8rem" }}>(Registered Plant Load: {totalRegisteredKw.toFixed(1)} kW)</span>}
                <input
                  type="number"
                  step="0.1"
                  required
                  value={auditForm.totalActivePowerKw}
                  onChange={(e) => setAuditForm({ ...auditForm, totalActivePowerKw: e.target.value })}
                  style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
                />
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
                <label style={{ fontSize: "0.9rem" }}>
                  Measured PF (cos φ₁)
                  <input
                    type="number"
                    step="0.01"
                    min="0.1"
                    max="1.0"
                    required
                    value={auditForm.measuredPf}
                    onChange={(e) => setAuditForm({ ...auditForm, measuredPf: e.target.value })}
                    style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
                  />
                </label>
                <label style={{ fontSize: "0.9rem" }}>
                  Target PF (cos φ₂)
                  <input
                    type="number"
                    step="0.01"
                    min="0.1"
                    max="1.0"
                    required
                    value={auditForm.targetPf}
                    onChange={(e) => setAuditForm({ ...auditForm, targetPf: e.target.value })}
                    style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
                  />
                </label>
              </div>
              <label style={{ display: "block", marginBottom: "1rem", fontSize: "0.9rem" }}>
                Operating Hours / Month
                <input
                  type="number"
                  step="1"
                  required
                  value={auditForm.operatingHoursPerMonth}
                  onChange={(e) => setAuditForm({ ...auditForm, operatingHoursPerMonth: e.target.value })}
                  style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
                />
              </label>
              <button
                type="submit"
                disabled={loading}
                style={{ width: "100%", padding: "0.7rem", borderRadius: "6px", border: "none", background: "#0284c7", color: "#fff", fontWeight: "600", cursor: "pointer" }}
              >
                {loading ? "Calculating..." : "Calculate & Save to Ledger"}
              </button>
            </form>

            <div>
              <AuditCharts audits={audits} />
            </div>
          </div>
        </div>
      )}

      {/* PAGE 3: FACILITY & EQUIPMENT REGISTRY PAGE */}
      {activePage === "registry" && (
        <div>
          <form onSubmit={handleEquipSubmit} style={{ background: "#1e293b", padding: "1.5rem", borderRadius: "10px", border: "1px solid #334155", marginBottom: "1.5rem" }}>
            <h2 style={{ marginTop: 0, fontSize: "1.2rem", color: "#38bdf8" }}>Register Inductive Facility Equipment</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "0.9rem", marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.9rem" }}>
                Equipment Name
                <input
                  type="text"
                  placeholder="e.g., 50 HP Induction Motor"
                  required
                  value={equipForm.equipmentName}
                  onChange={(e) => setEquipForm({ ...equipForm, equipmentName: e.target.value })}
                  style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
                />
              </label>
              <label style={{ fontSize: "0.9rem" }}>
                Plant Zone
                <input
                  type="text"
                  required
                  value={equipForm.zoneName}
                  onChange={(e) => setEquipForm({ ...equipForm, zoneName: e.target.value })}
                  style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
                />
              </label>
              <label style={{ fontSize: "0.9rem" }}>
                Rated Power (kW)
                <input
                  type="number"
                  step="0.1"
                  required
                  value={equipForm.ratedPowerKw}
                  onChange={(e) => setEquipForm({ ...equipForm, ratedPowerKw: e.target.value })}
                  style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
                />
              </label>
              <label style={{ fontSize: "0.9rem" }}>
                Operating Hours / Day
                <input
                  type="number"
                  step="0.5"
                  required
                  value={equipForm.operatingHoursPerDay}
                  onChange={(e) => setEquipForm({ ...equipForm, operatingHoursPerDay: e.target.value })}
                  style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
                />
              </label>
              <label style={{ fontSize: "0.9rem" }}>
                Baseline PF
                <input
                  type="number"
                  step="0.01"
                  min="0.1"
                  max="1.0"
                  required
                  value={equipForm.baselinePf}
                  onChange={(e) => setEquipForm({ ...equipForm, baselinePf: e.target.value })}
                  style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
                />
              </label>
            </div>
            <button
              type="submit"
              style={{ padding: "0.65rem 1.4rem", borderRadius: "6px", border: "none", background: "#0d9488", color: "#fff", fontWeight: "600", cursor: "pointer" }}
            >
              Add Equipment to Load Register
            </button>
          </form>

          <section style={{ background: "#1e293b", padding: "1.5rem", borderRadius: "10px", border: "1px solid #334155" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h2 style={{ margin: 0, fontSize: "1.2rem", color: "#38bdf8" }}>Registered Plant Equipment ({equipment.length})</h2>
              <span style={{ color: "#4ade80", fontWeight: "600", fontSize: "0.9rem" }}>
                Total Connected Load: {totalRegisteredKw.toFixed(2)} kW
              </span>
            </div>
            {equipment.length === 0 ? (
              <p style={{ color: "#94a3b8", margin: 0 }}>No equipment registered yet. Use the form above to add motors, compressors, or transformers.</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "0.9rem" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid #334155", color: "#94a3b8" }}>
                      <th style={{ padding: "0.6rem" }}>Equipment</th>
                      <th style={{ padding: "0.6rem" }}>Zone</th>
                      <th style={{ padding: "0.6rem" }}>Power (kW)</th>
                      <th style={{ padding: "0.6rem" }}>Hours/Day</th>
                      <th style={{ padding: "0.6rem" }}>Baseline PF</th>
                      <th style={{ padding: "0.6rem" }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {equipment.map((item) => (
                      <tr key={item.id} style={{ borderBottom: "1px solid #334155" }}>
                        <td style={{ padding: "0.6rem" }}>{item.equipmentName}</td>
                        <td style={{ padding: "0.6rem" }}>{item.zoneName}</td>
                        <td style={{ padding: "0.6rem" }}>{item.ratedPowerKw}</td>
                        <td style={{ padding: "0.6rem" }}>{item.operatingHoursPerDay}</td>
                        <td style={{ padding: "0.6rem", color: item.baselinePf < 0.9 ? "#fbbf24" : "#4ade80" }}>{item.baselinePf}</td>
                        <td style={{ padding: "0.6rem" }}>
                          <button
                            onClick={() => handleDeleteEquipment(item.id)}
                            style={{ padding: "0.3rem 0.65rem", borderRadius: "5px", border: "1px solid #ef4444", background: "transparent", color: "#f87171", fontSize: "0.8rem", cursor: "pointer" }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* PAGE 4: HISTORICAL BILLING & COMPLIANCE LEDGER PAGE */}
      {activePage === "ledger" && (
        <div>
          {penaltyAlertCount > 0 && (
            <div style={{ background: "#451a03", border: "1px solid #f59e0b", color: "#fde68a", padding: "1rem 1.25rem", borderRadius: "8px", marginBottom: "1.25rem" }}>
              ⚠️ <strong>Compliance Penalty Alert:</strong> {penaltyAlertCount} billing cycle(s) recorded Power Factor below the mandatory <strong>0.90</strong> utility threshold. Capacitor bank compensation is required to avoid recurring kVAh/PF tariff surcharges.
            </div>
          )}

          <section style={{ background: "#1e293b", padding: "1.5rem", borderRadius: "10px", border: "1px solid #334155" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1rem" }}>
              <h2 style={{ margin: 0, fontSize: "1.2rem", color: "#38bdf8" }}>Historical Billing &amp; Compliance Ledger ({audits.length})</h2>
              {audits.length > 0 && (
                <button
                  onClick={handleExportCsv}
                  style={{ padding: "0.45rem 0.9rem", borderRadius: "6px", border: "1px solid #38bdf8", background: "transparent", color: "#38bdf8", fontWeight: "600", fontSize: "0.85rem", cursor: "pointer" }}
                >
                  Export Compliance CSV
                </button>
              )}
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "0.9rem" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid #334155", color: "#94a3b8" }}>
                    <th style={{ padding: "0.6rem" }}>Month</th>
                    <th style={{ padding: "0.6rem" }}>Load (kW)</th>
                    <th style={{ padding: "0.6rem" }}>Measured PF</th>
                    <th style={{ padding: "0.6rem" }}>Target PF</th>
                    <th style={{ padding: "0.6rem" }}>Capacitor (kVAR)</th>
                    <th style={{ padding: "0.6rem" }}>Penalty (₹)</th>
                    <th style={{ padding: "0.6rem" }}>Savings (₹)</th>
                    <th style={{ padding: "0.6rem" }}>Status</th>
                    <th style={{ padding: "0.6rem" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {audits.map((a) => {
                    const isPenalty = a.measuredPf < 0.9;
                    return (
                      <tr key={a.id} style={{ borderBottom: "1px solid #334155" }}>
                        <td style={{ padding: "0.6rem" }}>{a.auditMonth}</td>
                        <td style={{ padding: "0.6rem" }}>{a.totalActivePowerKw}</td>
                        <td style={{ padding: "0.6rem" }}>{a.measuredPf}</td>
                        <td style={{ padding: "0.6rem" }}>{a.targetPf}</td>
                        <td style={{ padding: "0.6rem", color: "#38bdf8", fontWeight: "600" }}>{a.requiredCapacitorKvar}</td>
                        <td style={{ padding: "0.6rem", color: "#fbbf24" }}>₹{a.estimatedPenaltyInr.toLocaleString("en-IN")}</td>
                        <td style={{ padding: "0.6rem", color: "#4ade80", fontWeight: "600" }}>₹{a.estimatedSavingsInr.toLocaleString("en-IN")}</td>
                        <td style={{ padding: "0.6rem" }}>
                          <span style={{ padding: "0.2rem 0.55rem", borderRadius: "999px", fontSize: "0.75rem", fontWeight: "700", background: isPenalty ? "#7f1d1d" : "#14532d", color: isPenalty ? "#fecaca" : "#bbf7d0" }}>
                            {isPenalty ? "PENALTY ALERT" : "COMPLIANT"}
                          </span>
                        </td>
                        <td style={{ padding: "0.6rem" }}>
                          <button
                            onClick={() => handleDeleteAudit(a.id)}
                            style={{ padding: "0.3rem 0.65rem", borderRadius: "5px", border: "1px solid #ef4444", background: "transparent", color: "#f87171", fontSize: "0.8rem", cursor: "pointer" }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}