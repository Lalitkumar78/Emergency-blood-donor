import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "../i18n/translations";

export default function Navbar() {
  const { user, logout, lang, setLang, darkMode, setDarkMode } = useAuth();
  const t = useTranslation(lang);
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        🩸 {t.appName}
      </Link>
      <div className="nav-links">
        {user ? (
          <>
            <Link to="/dashboard" className={isActive("/dashboard") ? "active" : ""}>{t.dashboard}</Link>
            <Link to="/find-donors" className={isActive("/find-donors") ? "active" : ""}>{t.findDonors}</Link>
            <Link to="/sos" className={isActive("/sos") ? "active" : ""}>{t.sos}</Link>
            <Link to="/notifications" className={isActive("/notifications") ? "active" : ""}>{t.notifications}</Link>
            <button className="link-btn" onClick={() => { logout(); navigate("/login"); }}>
              {t.logout}
            </button>
          </>
        ) : (
          <>
            <Link to="/login">{t.login}</Link>
            <Link to="/register">{t.register}</Link>
          </>
        )}
        <button className="lang-toggle" onClick={() => setLang(lang === "en" ? "hi" : "en")}>
          {lang === "en" ? "हिं" : "EN"}
        </button>
        <button className="theme-toggle" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "☀️" : "🌙"}
        </button>
      </div>
    </nav>
  );
}
