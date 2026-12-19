import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useTranslation } from "../i18n/translations";

export default function Notifications() {
  const { lang } = useAuth();
  const t = useTranslation(lang);
  const [notifications, setNotifications] = useState([]);

  const load = () => api.get("/notifications").then(({ data }) => setNotifications(data.notifications));

  useEffect(() => { load(); }, []);

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    load();
  };

  return (
    <div>
      <h2>{t.notifications}</h2>
      {notifications.length === 0 ? (
        <p className="empty-state">You're all caught up.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {notifications.map((n) => (
            <div key={n._id} className="card" style={{ opacity: n.read ? 0.6 : 1 }}>
              <strong>{n.title}</strong>
              <p style={{ margin: "6px 0" }}>{n.message}</p>
              {!n.read && (
                <button className="btn secondary" onClick={() => markRead(n._id)}>Mark as read</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
