import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { useTranslation } from "../i18n/translations";

export default function Dashboard() {
  const { user, lang } = useAuth();
  const { liveAlerts } = useSocket();
  const t = useTranslation(lang);
  const [requests, setRequests] = useState([]);
  const [donorProfile, setDonorProfile] = useState(null);

  useEffect(() => {
    api.get("/requests/mine").then(({ data }) => setRequests(data.requests)).catch(() => {});
    api.get("/donors/me").then(({ data }) => setDonorProfile(data.donor)).catch(() => setDonorProfile(null));
  }, []);

  return (
    <div>
      <h2>Welcome, {user?.name}</h2>

      {liveAlerts.length > 0 && (
        <div className="card" style={{ marginBottom: 20, borderColor: "var(--color-blood)" }}>
          <strong>🔔 Live Alert</strong>
          <p style={{ margin: "6px 0 0" }}>
            {liveAlerts[0].patientName
              ? `${liveAlerts[0].patientName} needs ${liveAlerts[0].bloodGroup} blood, ~${liveAlerts[0].distanceKm}km away.`
              : liveAlerts[0].notification?.message}
          </p>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Donor Status</h3>
          {donorProfile ? (
            <>
              <p><span className="bg-tag" style={{ fontFamily: "var(--font-display)", color: "var(--color-blood)", fontWeight: 700, fontSize: "1.2rem" }}>{donorProfile.bloodGroup}</span></p>
              <p className="badge safe">{donorProfile.isAvailable ? "Available" : "Not available"}</p>
              <p style={{ color: "var(--text-muted)" }}>Donations so far: {donorProfile.donationCount}</p>
            </>
          ) : (
            <>
              <p style={{ color: "var(--text-muted)" }}>You're not registered as a donor yet.</p>
              <Link to="/become-donor" className="btn secondary">{t.becomeDonor}</Link>
            </>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Quick Actions</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Link to="/sos" className="btn">{t.sos}</Link>
            <Link to="/find-donors" className="btn secondary">{t.findDonors}</Link>
          </div>
        </div>
      </div>

      <h3>Your Requests</h3>
      {requests.length === 0 ? (
        <p className="empty-state">No emergency requests yet.</p>
      ) : (
        <div className="list-grid">
          {requests.map((r) => (
            <div key={r._id} className="donor-card">
              <span className={`badge ${r.urgencyLevel}`}>{r.urgencyLevel}</span>
              <div className="meta"><strong>{r.patientName}</strong> · {r.bloodGroup}</div>
              <div className="meta">Status: {r.status}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
