"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { askChatbot } from "@/lib/api";
import Link from "next/link";
import dynamic from "next/dynamic";

const UnicornScene = dynamic(() => import("unicornstudio-react"), { ssr: false });

export default function ChatbotPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([
    { role: "bot", text: "Hey! 👋 I'm CineBot, your AI movie assistant. Ask me anything — best reviews, top ratings, movie stats, you name it! 🎬" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setLoading(true);
    try {
      const res = await askChatbot(userMsg);
      setMessages((prev) => [...prev, { role: "bot", text: res.data.answer }]);
    } catch (err: any) {
      if (err.response?.status === 401) router.push("/login");
      else setMessages((prev) => [...prev, { role: "bot", text: "Something went wrong. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    "What's the best reviewed movie?",
    "Who posted the most reviews?",
    "Which movie has the highest rating?",
    "How many reviews are there?",
  ];

  return (
    <div style={{ position: "fixed", inset: 0, background: "#000", overflow: "hidden", display: "flex", flexDirection: "column" }}>

      {/* Unicorn Studio Background */}
      <div style={{ position: "absolute", inset: 0, zIndex: 0, overflow: "hidden" }}>
        <UnicornScene
          projectId="sgbCcrqroGwLwdDFEAzM"
          width="100%"
          height="100%"
          scale={1}
          dpi={1.5}
          sdkUrl="https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@2.1.11/dist/unicornStudio.umd.js"
        />
      </div>

      {/* Dark overlay */}
      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.82)", zIndex: 1 }} />

      {/* Navbar */}
      <div style={{ position: "relative", zIndex: 2, background: "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "16px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <Link href="/dashboard" style={{ color: "#9ca3af", fontSize: "14px", textDecoration: "none" }}>← Back</Link>
          <div style={{ width: "1px", height: "20px", background: "rgba(255,255,255,0.1)" }} />
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: "linear-gradient(135deg, #ff6a00, #ff2d00)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>🤖</div>
            <div>
              <p style={{ color: "#fff", fontWeight: 700, fontSize: "14px", margin: 0 }}>CineBot</p>
              <p style={{ color: "#4ade80", fontSize: "11px", margin: 0, display: "flex", alignItems: "center", gap: "4px" }}>
                <span style={{ width: "6px", height: "6px", background: "#4ade80", borderRadius: "50%", display: "inline-block" }} />
                Online
              </p>
            </div>
          </div>
        </div>
        <h1 style={{ fontSize: "20px", fontWeight: 900, margin: 0, background: "linear-gradient(135deg, #ff6a00, #ffaa00)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          CINERATE
        </h1>
      </div>

      {/* Messages */}
      <div style={{ position: "relative", zIndex: 2, flex: 1, overflowY: "auto", padding: "24px 16px" }}>
        <div style={{ maxWidth: "720px", margin: "0 auto" }}>

          {messages.length === 1 && (
            <div style={{ marginBottom: "24px" }}>
              <p style={{ color: "#6b7280", fontSize: "11px", textTransform: "uppercase", letterSpacing: "2px", marginBottom: "12px" }}>Try asking:</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {suggestions.map((s) => (
                  <button key={s} onClick={() => setInput(s)}
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "#d1d5db", fontSize: "12px", padding: "8px 16px", borderRadius: "99px", cursor: "pointer" }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start", gap: "12px", alignItems: "flex-start" }}>
                {msg.role === "bot" && (
                  <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "linear-gradient(135deg, #ff6a00, #ff2d00)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", flexShrink: 0, marginTop: "4px" }}>🤖</div>
                )}
                <div style={{
                  maxWidth: "75%", padding: "12px 16px", borderRadius: "16px", fontSize: "14px", lineHeight: "1.6",
                  background: msg.role === "user" ? "linear-gradient(135deg, #ff6a00, #ff2d00)" : "rgba(255,255,255,0.06)",
                  border: msg.role === "user" ? "none" : "1px solid rgba(255,255,255,0.08)",
                  color: "#fff",
                  borderBottomRightRadius: msg.role === "user" ? "4px" : "16px",
                  borderBottomLeftRadius: msg.role === "bot" ? "4px" : "16px",
                }}>
                  {msg.text}
                </div>
                {msg.role === "user" && (
                  <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", flexShrink: 0, marginTop: "4px" }}>👤</div>
                )}
              </div>
            ))}

            {loading && (
              <div style={{ display: "flex", justifyContent: "flex-start", gap: "12px" }}>
                <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "linear-gradient(135deg, #ff6a00, #ff2d00)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px" }}>🤖</div>
                <div style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", padding: "12px 16px", borderRadius: "16px", borderBottomLeftRadius: "4px" }}>
                  <div style={{ display: "flex", gap: "4px" }}>
                    {[0,1,2].map((i) => (
                      <div key={i} className="animate-bounce" style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#ff6a00", animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        </div>
      </div>

      {/* Input */}
      <div style={{ position: "relative", zIndex: 2, background: "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", borderTop: "1px solid rgba(255,255,255,0.08)", padding: "16px", flexShrink: 0 }}>
        <div style={{ maxWidth: "720px", margin: "0 auto", display: "flex", gap: "12px" }}>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !loading && handleSend()}
            placeholder="Ask about movies, ratings, reviews..."
            style={{ flex: 1, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,106,0,0.3)", borderRadius: "12px", padding: "14px 20px", color: "#fff", fontSize: "14px", outline: "none", boxSizing: "border-box" }}
          />
          <button onClick={handleSend} disabled={loading || !input.trim()}
            style={{ padding: "14px 24px", borderRadius: "12px", border: "none", background: "linear-gradient(135deg, #ff6a00, #ff2d00)", color: "#fff", fontSize: "14px", fontWeight: 700, cursor: loading || !input.trim() ? "not-allowed" : "pointer", opacity: loading || !input.trim() ? 0.5 : 1 }}>
            Send ↑
          </button>
        </div>
      </div>
    </div>
  );
}