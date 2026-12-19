import { useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "../i18n/translations";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function DonorRegister() {
  const { lang } = useAuth();
  const t = useTranslation(lang);
  const [form, setForm] = useState({
    bloodGroup: "O+", age: "", weight: "", gender: "male", address: "", city: "",
    hasChronicIllness: false, isOnMedication: false, recentSurgery: false, recentTattooOrPiercing: false,
  });
  const [status, setStatus] = useState(null);
  const [eligibility, setEligibility] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { data } = await api.post("/donors", {
            ...form,
            age: Number(form.age),
            weight: Number(form.weight),
            coordinates: [pos.coords.longitude, pos.coords.latitude],
          });
          setEligibility(data.eligibility);
          setStatus("success");
        } catch (err) {
          setStatus(err.response?.data?.message || "Something went wrong");
        }
      },
      () => setStatus("Please enable location access to register as a donor."),
    );
  };

  return (
    <div className="card" style={{ maxWidth: 520, margin: "0 auto" }}>
      <h2>{t.becomeDonor}</h2>
      <form className="form-grid" onSubmit={handleSubmit}>
        <div>
          <label>{t.bloodGroup}</label>
          <select value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}>
            {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg}</option>)}
          </select>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <label>Age</label>
            <input type="number" required value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
          </div>
          <div style={{ flex: 1 }}>
            <label>Weight (kg)</label>
            <input type="number" required value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
          </div>
        </div>
        <div>
          <label>Gender</label>
          <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label>City</label>
          <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
        </div>
        <div>
          <label>Address</label>
          <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </div>

        {[
          ["hasChronicIllness", "Any chronic illness?"],
          ["isOnMedication", "Currently on medication?"],
          ["recentSurgery", "Recent surgery (last 6 months)?"],
          ["recentTattooOrPiercing", "Recent tattoo/piercing (last 6 months)?"],
        ].map(([key, label]) => (
          <label key={key} style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 400 }}>
            <input
              type="checkbox"
              style={{ width: "auto" }}
              checked={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
            />
            {label}
          </label>
        ))}

        <button className="btn" type="submit">{t.submit}</button>
      </form>

      {status === "success" && eligibility && (
        <div style={{ marginTop: 16 }}>
          {eligibility.eligible ? (
            <p><span className="badge safe">Eligible</span> You're all set to donate!</p>
          ) : (
            <div>
              <span className="badge high">Not currently eligible</span>
              <ul>{eligibility.reasons.map((r, i) => <li key={i} style={{ color: "var(--text-muted)" }}>{r}</li>)}</ul>
            </div>
          )}
        </div>
      )}
      {status && status !== "success" && <p style={{ color: "var(--color-blood)", marginTop: 12 }}>{status}</p>}
    </div>
  );
}
