import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "../i18n/translations";

export default function Register() {
  const { register, lang } = useAuth();
  const t = useTranslation(lang);
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await register({ ...form, preferredLanguage: lang });
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="card" style={{ maxWidth: 460, margin: "60px auto" }}>
      <h2>{t.register}</h2>
      <form className="form-grid" onSubmit={handleSubmit}>
        <div>
          <label>{t.name}</label>
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div>
          <label>{t.email}</label>
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label>{t.phone}</label>
          <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <div>
          <label>{t.password}</label>
          <input type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        {error && <p style={{ color: "var(--color-blood)" }}>{error}</p>}
        <button className="btn" type="submit">{t.register}</button>
      </form>
      <p style={{ marginTop: 16, fontSize: "0.9rem" }}>
        Already have an account? <Link to="/login" style={{ color: "var(--color-blood)" }}>{t.login}</Link>
      </p>
    </div>
  );
}
