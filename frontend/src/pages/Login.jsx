import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "../i18n/translations";

export default function Login() {
  const { login, lang } = useAuth();
  const t = useTranslation(lang);
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="card" style={{ maxWidth: 460, margin: "60px auto" }}>
      <h2>{t.login}</h2>
      <form className="form-grid" onSubmit={handleSubmit}>
        <div>
          <label>{t.email}</label>
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label>{t.password}</label>
          <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        {error && <p style={{ color: "var(--color-blood)" }}>{error}</p>}
        <button className="btn" type="submit">{t.login}</button>
      </form>
      <p style={{ marginTop: 16, fontSize: "0.9rem" }}>
        Don't have an account? <Link to="/register" style={{ color: "var(--color-blood)" }}>{t.register}</Link>
      </p>
    </div>
  );
}
