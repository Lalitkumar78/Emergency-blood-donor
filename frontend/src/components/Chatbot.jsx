import { useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Chatbot() {
  const { lang } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { role: "bot", text: lang === "hi" ? "Namaste! Blood donation ke baare me kuch bhi pucho." : "Hi! Ask me anything about blood donation." },
  ]);
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!input.trim()) return;
    const userMsg = { role: "user", text: input };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const { data } = await api.post("/chatbot", { message: userMsg.text, lang });
      setMessages((m) => [...m, { role: "bot", text: data.reply }]);
    } catch {
      setMessages((m) => [...m, { role: "bot", text: "Sorry, something went wrong." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chatbot-widget">
      {open ? (
        <div className="chatbot-panel">
          <div style={{ padding: "10px 14px", borderBottom: "1px solid var(--border)", fontWeight: 600 }}>
            LifeLink Assistant
            <button className="link-btn" style={{ float: "right", background: "none" }} onClick={() => setOpen(false)}>
              ✕
            </button>
          </div>
          <div className="chatbot-messages">
            {messages.map((m, i) => (
              <div key={i} className={`chat-bubble ${m.role === "bot" ? "bot" : "user"}`}>{m.text}</div>
            ))}
            {loading && <div className="chat-bubble bot">Typing…</div>}
          </div>
          <div style={{ display: "flex", gap: 6, padding: 10, borderTop: "1px solid var(--border)" }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Type a message…"
            />
            <button className="btn" onClick={send}>➤</button>
          </div>
        </div>
      ) : (
        <button className="btn" style={{ borderRadius: "50%", width: 56, height: 56 }} onClick={() => setOpen(true)}>
          💬
        </button>
      )}
    </div>
  );
}
