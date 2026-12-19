import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "../i18n/translations";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function SOS() {
  const { lang } = useAuth();
  const t = useTranslation(lang);
  const navigate = useNavigate();
  const [step, setStep] = useState("idle"); // idle | form | submitting | done
  const [form, setForm] = useState({
    patientName: "", bloodGroup: "O+", unitsNeeded: 1,
    hospitalName: "", contactPhone: "", notes: "",
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStep("submitting");
    setError("");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { data } = await api.post("/requests", {
            ...form,
            unitsNeeded: Number(form.unitsNeeded),
            coordinates: [pos.coords.longitude, pos.coords.latitude],
          });
          setResult(data);
          setStep("done");
        } catch (err) {
          setError(err.response?.data?.message || "Failed to send request");
          setStep("form");
        }
      },
      () => {
        setError("Please enable location access to send an emergency request.");
        setStep("form");
      }
    );
  };

  if (step === "idle") {
    return (
      <div style={{ textAlign: "center" }}>
        <h2>{t.sos}</h2>
        <p style={{ color: "var(--text-muted)" }}>
          One tap notifies AI-ranked, nearby compatible donors instantly.
        </p>
        <div className="sos-wrap">
          <div className="sos-ring"></div>
          <div className="sos-ring"></div>
          <div className="sos-ring"></div>
          <button className="sos-btn" onClick={() => setStep("form")}>SOS</button>
        </div>
      </div>
    );
  }

  if (step === "done" && result) {
    return (
      <div className="card" style={{ maxWidth: 560, margin: "0 auto" }}>
        <h2><span className="badge safe">Request Sent</span></h2>
        <p>We notified <strong>{result.notifiedCount}</strong> nearby compatible donors, ranked by AI priority (proximity, blood match, availability).</p>
        {result.topMatches?.length > 0 && (
          <>
            <h3 style={{ fontSize: "1rem" }}>Top matches</h3>
            <ul>
              {result.topMatches.map((m) => (
                <li key={m.donorId} style={{ marginBottom: 6 }}>
                  {m.name} — {m.distanceKm}km away — score {m.aiPriorityScore}/100
                </li>
              ))}
            </ul>
          </>
        )}
        <button className="btn" onClick={() => navigate("/dashboard")}>Go to Dashboard</button>
      </div>
    );
  }

  return (
    <div className="card" style={{ maxWidth: 480, margin: "0 auto" }}>
      <h2>{t.sos}</h2>
      <form className="form-grid" onSubmit={handleSubmit}>
        <div>
          <label>{t.patientName}</label>
          <input required value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} />
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <label>{t.bloodGroup}</label>
            <select value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
              {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label>{t.unitsNeeded}</label>
            <input type="number" min={1} value={form.unitsNeeded} onChange={(e) => setForm({ ...form, unitsNeeded: e.target.value })} />
          </div>
        </div>
        <div>
          <label>{t.hospitalName}</label>
          <input required value={form.hospitalName} onChange={(e) => setForm({ ...form, hospitalName: e.target.value })} />
        </div>
        <div>
          <label>{t.contactPhone}</label>
          <input required value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} />
        </div>
        <div>
          <label>{t.additionalNotes}</label>
          <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </div>
        {error && <p style={{ color: "var(--color-blood)" }}>{error}</p>}
        <button className="btn" type="submit" disabled={step === "submitting"}>
          {step === "submitting" ? "Sending…" : t.sendRequest}
        </button>
      </form>
    </div>
  );
}
