import { useEffect, useState } from "react";
import api from "../api/axios";
import MapView from "../components/MapView";
import DonorCard from "../components/DonorCard";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "../i18n/translations";

const BLOOD_GROUPS = ["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function FindDonors() {
  const { lang } = useAuth();
  const t = useTranslation(lang);
  const [coords, setCoords] = useState(null);
  const [bloodGroup, setBloodGroup] = useState("");
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(
      (pos) => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setCoords({ lat: 23.2599, lng: 77.4126 }) // fallback: Bhopal
    );
  }, []);

  const search = async () => {
    if (!coords) return;
    setLoading(true);
    try {
      const { data } = await api.get("/donors/nearby", {
        params: { lng: coords.lng, lat: coords.lat, bloodGroup: bloodGroup || undefined, radiusKm: 15 },
      });
      setDonors(data.donors);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (coords) search(); }, [coords]);

  return (
    <div>
      <h2>{t.findDonors}</h2>
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} style={{ maxWidth: 160 }}>
          {BLOOD_GROUPS.map((bg) => <option key={bg} value={bg}>{bg || "All groups"}</option>)}
        </select>
        <button className="btn" onClick={search} disabled={loading}>{loading ? "Searching…" : "Search"}</button>
      </div>

      {coords && (
        <MapView
          center={[coords.lat, coords.lng]}
          radiusKm={15}
          markers={donors.map((d) => ({
            lat: d.location.coordinates[1],
            lng: d.location.coordinates[0],
            title: `${d.bloodGroup} · ${d.user?.name || "Donor"}`,
            subtitle: d.user?.phone,
          }))}
        />
      )}

      {donors.length === 0 ? (
        <p className="empty-state">No donors found nearby yet. Try widening the search or check back later.</p>
      ) : (
        <div className="list-grid">
          {donors.map((d) => <DonorCard key={d._id} donor={d} />)}
        </div>
      )}
    </div>
  );
}
