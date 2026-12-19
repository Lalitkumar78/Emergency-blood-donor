import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "../i18n/translations";

export default function Home() {
  const { user, lang } = useAuth();
  const t = useTranslation(lang);

  return (
    <div className="hero">
      <h1>{t.tagline}</h1>
      <p>
        LifeLink connects patients in crisis with verified, nearby blood donors using
        real-time location and AI-based priority ranking — because every minute counts.
      </p>
      <div style={{ display: "flex", gap: 12 }}>
        {user ? (
          <>
            <Link to="/sos" className="btn">{t.sos}</Link>
            <Link to="/find-donors" className="btn secondary">{t.findDonors}</Link>
          </>
        ) : (
          <>
            <Link to="/register" className="btn">{t.register}</Link>
            <Link to="/login" className="btn secondary">{t.login}</Link>
          </>
        )}
      </div>
    </div>
  );
}
