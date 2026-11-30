import { useEffect, useState } from "react";
import "./App.css";
import AuditCharts from "./AuditCharts";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

export default function App() {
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
      setError("Cannot reach Spring Boot backend on port 8080. Ensure mvnw spring-boot:run is active.");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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
    ];
    const rows = audits.map((a) => [
      `"${a.auditMonth}"`,
      a.totalActivePowerKw,
      a.measuredPf,
      a.targetPf,
      a.requiredCapacitorKvar,
      a.estimatedPenaltyInr,
      a.estimatedSavingsInr,
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "TariffGuard_Load_Audit_Report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const latestAudit = audits[audits.length - 1];

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "2rem", fontFamily: "system-ui, sans-serif", color: "#f1f5f9" }}>
      <header style={{ borderBottom: "1px solid #334155", paddingBottom: "1rem", marginBottom: "2rem" }}>
        <h1 style={{ margin: 0, fontSize: "1.9rem", color: "#38bdf8" }}>
          TariffGuard
        </h1>
        <p style={{ margin: "0.35rem 0 0", color: "#94a3b8" }}>
          Industrial Power Factor Penalty &amp; Load Audit Management System
        </p>
      </header>

      {error && (
        <div style={{ background: "#7f1d1d", color: "#fecaca", padding: "0.9rem 1rem", borderRadius: "8px", marginBottom: "1.5rem" }}>
          {error}
        </div>
      )}

      {latestAudit && (
        <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
          <div style={{ background: "#1e293b", padding: "1.2rem", borderRadius: "10px", border: "1px solid #334155" }}>
            <div style={{ fontSize: "0.85rem", color: "#94a3b8" }}>Latest Audit ({latestAudit.auditMonth})</div>
            <div style={{ fontSize: "1.6rem", fontWeight: "700", marginTop: "0.4rem", color: latestAudit.measuredPf < 0.9 ? "#f87171" : "#4ade80" }}>
              PF {latestAudit.measuredPf} → {latestAudit.targetPf}
            </div>
          </div>
          <div style={{ background: "#1e293b", padding: "1.2rem", borderRadius: "10px", border: "1px solid #334155" }}>
            <div style={{ fontSize: "0.85rem", color: "#94a3b8" }}>Required Capacitor Bank</div>
            <div style={{ fontSize: "1.6rem", fontWeight: "700", marginTop: "0.4rem", color: "#38bdf8" }}>
              {latestAudit.requiredCapacitorKvar} kVAR
            </div>
          </div>
          <div style={{ background: "#1e293b", padding: "1.2rem", borderRadius: "10px", border: "1px solid #334155" }}>
            <div style={{ fontSize: "0.85rem", color: "#94a3b8" }}>Estimated Monthly Penalty</div>
            <div style={{ fontSize: "1.6rem", fontWeight: "700", marginTop: "0.4rem", color: "#fbbf24" }}>
              ₹{latestAudit.estimatedPenaltyInr.toLocaleString("en-IN")}
            </div>
          </div>
          <div style={{ background: "#1e293b", padding: "1.2rem", borderRadius: "10px", border: "1px solid #334155" }}>
            <div style={{ fontSize: "0.85rem", color: "#94a3b8" }}>Projected Monthly Savings</div>
            <div style={{ fontSize: "1.6rem", fontWeight: "700", marginTop: "0.4rem", color: "#4ade80" }}>
              ₹{latestAudit.estimatedSavingsInr.toLocaleString("en-IN")}
            </div>
          </div>
        </section>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "1.5rem", marginBottom: "2rem" }}>
        <form onSubmit={handleAuditSubmit} style={{ background: "#1e293b", padding: "1.5rem", borderRadius: "10px", border: "1px solid #334155" }}>
          <h2 style={{ marginTop: 0, fontSize: "1.2rem", color: "#38bdf8" }}>Run Load &amp; PF Audit</h2>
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
            Total Active Power (kW)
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
              Measured PF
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
              Target PF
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
            style={{ width: "100%", padding: "0.65rem", borderRadius: "6px", border: "none", background: "#0284c7", color: "#fff", fontWeight: "600", cursor: "pointer" }}
          >
            {loading ? "Calculating..." : "Calculate & Save Audit"}
          </button>
        </form>

        <form onSubmit={handleEquipSubmit} style={{ background: "#1e293b", padding: "1.5rem", borderRadius: "10px", border: "1px solid #334155" }}>
          <h2 style={{ marginTop: 0, fontSize: "1.2rem", color: "#38bdf8" }}>Register Inductive Equipment</h2>
          <label style={{ display: "block", marginBottom: "0.75rem", fontSize: "0.9rem" }}>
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
          <label style={{ display: "block", marginBottom: "0.75rem", fontSize: "0.9rem" }}>
            Plant Zone
            <input
              type="text"
              required
              value={equipForm.zoneName}
              onChange={(e) => setEquipForm({ ...equipForm, zoneName: e.target.value })}
              style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
            />
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.6rem", marginBottom: "1rem" }}>
            <label style={{ fontSize: "0.85rem" }}>
              Power (kW)
              <input
                type="number"
                step="0.1"
                required
                value={equipForm.ratedPowerKw}
                onChange={(e) => setEquipForm({ ...equipForm, ratedPowerKw: e.target.value })}
                style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
              />
            </label>
            <label style={{ fontSize: "0.85rem" }}>
              Hours/Day
              <input
                type="number"
                step="0.5"
                required
                value={equipForm.operatingHoursPerDay}
                onChange={(e) => setEquipForm({ ...equipForm, operatingHoursPerDay: e.target.value })}
                style={{ width: "100%", padding: "0.5rem", marginTop: "0.25rem", borderRadius: "6px", border: "1px solid #475569", background: "#0f172a", color: "#fff" }}
              />
            </label>
            <label style={{ fontSize: "0.85rem" }}>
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
            style={{ width: "100%", padding: "0.65rem", borderRadius: "6px", border: "none", background: "#0d9488", color: "#fff", fontWeight: "600", cursor: "pointer" }}
          >
            Add Equipment to Load Register
          </button>
        </form>
      </div>

      <AuditCharts audits={audits} />

      <section style={{ background: "#1e293b", padding: "1.5rem", borderRadius: "10px", border: "1px solid #334155", marginBottom: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1rem" }}>
          <h2 style={{ margin: 0, fontSize: "1.2rem", color: "#38bdf8" }}>Audit History ({audits.length})</h2>
          {audits.length > 0 && (
            <button
              onClick={handleExportCsv}
              style={{ padding: "0.45rem 0.9rem", borderRadius: "6px", border: "1px solid #38bdf8", background: "transparent", color: "#38bdf8", fontWeight: "600", fontSize: "0.85rem", cursor: "pointer" }}
            >
              Export CSV Report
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
                <th style={{ padding: "0.6rem" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {audits.map((a) => (
                <tr key={a.id} style={{ borderBottom: "1px solid #334155" }}>
                  <td style={{ padding: "0.6rem" }}>{a.auditMonth}</td>
                  <td style={{ padding: "0.6rem" }}>{a.totalActivePowerKw}</td>
                  <td style={{ padding: "0.6rem" }}>{a.measuredPf}</td>
                  <td style={{ padding: "0.6rem" }}>{a.targetPf}</td>
                  <td style={{ padding: "0.6rem", color: "#38bdf8", fontWeight: "600" }}>{a.requiredCapacitorKvar}</td>
                  <td style={{ padding: "0.6rem", color: "#fbbf24" }}>₹{a.estimatedPenaltyInr.toLocaleString("en-IN")}</td>
                  <td style={{ padding: "0.6rem", color: "#4ade80", fontWeight: "600" }}>₹{a.estimatedSavingsInr.toLocaleString("en-IN")}</td>
                  <td style={{ padding: "0.6rem" }}>
                    <button
                      onClick={() => handleDeleteAudit(a.id)}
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
      </section>

      <section style={{ background: "#1e293b", padding: "1.5rem", borderRadius: "10px", border: "1px solid #334155" }}>
        <h2 style={{ marginTop: 0, fontSize: "1.2rem", color: "#38bdf8" }}>Registered Plant Equipment ({equipment.length})</h2>
        {equipment.length === 0 ? (
          <p style={{ color: "#94a3b8", margin: 0 }}>No equipment registered yet. Use the form above to add motors, compressors, or transformers.</p>
        ) : (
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
                  <td style={{ padding: "0.6rem" }}>{item.baselinePf}</td>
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
        )}
      </section>
    </div>
  );
}