"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getReviews, deleteReview, updateReview } from "@/lib/api";
import Link from "next/link";

export default function HistoryPage() {
  const router = useRouter();
  const [myReviews, setMyReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [username, setUsername] = useState("");

  const fetchReviews = async () => {
    try {
      const res = await getReviews();
      const mine = res.data.filter((r: any) => r.user.username === username);
      setMyReviews(mine);
    } catch { router.push("/login"); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    setUsername(localStorage.getItem("username") || "");
    fetchReviews();
  }, []);

  useEffect(() => {
    if (success) { const t = setTimeout(() => setSuccess(""), 3000); return () => clearTimeout(t); }
  }, [success]);

  const handleDelete = async (id: number) => {
    if (!window.confirm("Delete this review?")) return;
    await deleteReview(id);
    setSuccess("Review deleted!");
    fetchReviews();
  };

  const handleEdit = async (id: number) => {
    setSaving(true);
    await updateReview(id, editText);
    setEditId(null); setEditText("");
    setSuccess("Review updated!");
    setSaving(false);
    fetchReviews();
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 8) return "#4ade80";
    if (rating >= 6) return "#ffaa00";
    if (rating >= 4) return "#fb923c";
    return "#f87171";
  };

  const getRatingLabel = (rating: number) => {
    if (rating >= 9) return "Masterpiece 🔥";
    if (rating >= 8) return "Excellent 😊";
    if (rating >= 6) return "Good 👍";
    if (rating >= 4) return "Average 😐";
    if (rating >= 2) return "Poor 😕";
    return "Terrible 😞";
  };

  return (
    <div style={{ minHeight: "100vh", background: "#000", color: "#fff" }}>

      {/* Navbar */}
      <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "rgba(0,0,0,0.9)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(255,255,255,0.08)", padding: "16px 32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          <Link href="/dashboard" style={{ color: "#9ca3af", fontSize: "14px", textDecoration: "none" }}>← Back</Link>
          <h1 style={{ fontSize: "22px", fontWeight: 900, margin: 0, background: "linear-gradient(135deg, #ff6a00, #ffaa00)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            CINERATE
          </h1>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ color: "#6b7280", fontSize: "14px" }}>👤 {username}</span>
          <Link href="/chatbot" style={{ background: "linear-gradient(135deg, #ff6a00, #ff2d00)", color: "#fff", padding: "8px 16px", borderRadius: "10px", fontSize: "13px", fontWeight: 600, textDecoration: "none" }}>
            🤖 AI Chat
          </Link>
        </div>
      </nav>

      <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "40px 24px" }}>

        {/* Header */}
        <div style={{ marginBottom: "40px" }}>
          <h2 style={{ fontSize: "36px", fontWeight: 900, margin: "0 0 8px 0" }}>🎭 My Review History</h2>
          <p style={{ color: "#6b7280", fontSize: "15px", margin: 0 }}>
            {myReviews.length > 0 ? `You've reviewed ${myReviews.length} movie${myReviews.length > 1 ? "s" : ""}` : "You haven't reviewed any movies yet"}
          </p>
        </div>

        {/* Stats */}
        {myReviews.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "40px" }}>
            {[
              { label: "Movies Reviewed", value: myReviews.length, icon: "🎬" },
              { label: "Average Rating", value: `${(myReviews.reduce((a, r) => a + r.rating, 0) / myReviews.length).toFixed(1)}/10`, icon: "⭐" },
              { label: "Highest Rating", value: `${Math.max(...myReviews.map(r => r.rating))}/10`, icon: "🏆" },
            ].map((stat) => (
              <div key={stat.label} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "16px", padding: "20px", textAlign: "center" }}>
                <div style={{ fontSize: "28px", marginBottom: "8px" }}>{stat.icon}</div>
                <div style={{ fontSize: "24px", fontWeight: 900, color: "#ff6a00", marginBottom: "4px" }}>{stat.value}</div>
                <div style={{ fontSize: "12px", color: "#6b7280" }}>{stat.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{ display: "flex", justifyContent: "center", padding: "80px 0" }}>
            <div style={{ display: "flex", gap: "8px" }}>
              {[0,1,2].map((i) => (
                <div key={i} className="animate-bounce" style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#ff6a00", animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && myReviews.length === 0 && (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <div style={{ fontSize: "64px", marginBottom: "16px" }}>🎬</div>
            <h3 style={{ fontSize: "24px", fontWeight: 700, margin: "0 0 8px 0", color: "#fff" }}>No reviews yet</h3>
            <p style={{ color: "#6b7280", marginBottom: "24px" }}>Start reviewing movies to see your history here</p>
            <Link href="/dashboard" style={{ background: "linear-gradient(135deg, #ff6a00, #ff2d00)", color: "#fff", padding: "12px 24px", borderRadius: "12px", fontSize: "14px", fontWeight: 700, textDecoration: "none" }}>
              Browse Movies →
            </Link>
          </div>
        )}

        {/* Reviews Grid */}
        {!loading && myReviews.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
            {myReviews.map((review) => (
              <div key={review.id} style={{
                background: "linear-gradient(135deg, rgba(255,106,0,0.06), rgba(0,0,0,0.8))",
                border: "1px solid rgba(255,106,0,0.15)",
                borderRadius: "20px", padding: "20px",
                transition: "border-color 0.2s"
              }}>
                {/* Movie Title & Rating */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ color: "#fff", fontSize: "16px", fontWeight: 700, margin: "0 0 4px 0" }}>{review.movie.movie_name}</h3>
                    <p style={{ color: "#6b7280", fontSize: "12px", margin: 0 }}>{getRatingLabel(review.rating)}</p>
                  </div>
                  <div style={{ textAlign: "center", background: "rgba(255,106,0,0.15)", borderRadius: "12px", padding: "8px 12px", flexShrink: 0, marginLeft: "12px" }}>
                    <div style={{ fontSize: "18px", fontWeight: 900, color: getRatingColor(review.rating) }}>{review.rating}</div>
                    <div style={{ fontSize: "10px", color: "#6b7280" }}>/ 10</div>
                  </div>
                </div>

                {/* Stars visual */}
                <div style={{ display: "flex", gap: "3px", marginBottom: "12px" }}>
                  {[1,2,3,4,5,6,7,8,9,10].map((s) => (
                    <span key={s} style={{ fontSize: "12px", color: s <= review.rating ? "#ffaa00" : "#1f2937" }}>★</span>
                  ))}
                </div>

                {/* Review Text or Edit */}
                {editId === review.id ? (
                  <div style={{ marginBottom: "12px" }}>
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      rows={4}
                      style={{
                        width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,106,0,0.3)",
                        borderRadius: "10px", padding: "10px 12px", color: "#fff", fontSize: "13px",
                        resize: "none", outline: "none", boxSizing: "border-box", marginBottom: "8px"
                      }}
                    />
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button onClick={() => handleEdit(review.id)} disabled={saving}
                        style={{ flex: 1, padding: "8px", borderRadius: "8px", border: "none", background: "linear-gradient(135deg, #ff6a00, #ff2d00)", color: "#fff", fontSize: "13px", fontWeight: 600, cursor: "pointer" }}>
                        {saving ? "Saving..." : "Save"}
                      </button>
                      <button onClick={() => setEditId(null)}
                        style={{ padding: "8px 16px", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#9ca3af", fontSize: "13px", cursor: "pointer" }}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p style={{ color: "#d1d5db", fontSize: "13px", lineHeight: "1.6", marginBottom: "16px", minHeight: "60px" }}>
                    "{review.review_text}"
                  </p>
                )}

                {/* Action Buttons */}
                {editId !== review.id && (
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      onClick={() => { setEditId(review.id); setEditText(review.review_text); }}
                      style={{
                        flex: 1, padding: "8px", borderRadius: "10px", border: "1px solid rgba(255,106,0,0.3)",
                        background: "rgba(255,106,0,0.1)", color: "#ff6a00", fontSize: "13px",
                        fontWeight: 600, cursor: "pointer"
                      }}>
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(review.id)}
                      style={{
                        flex: 1, padding: "8px", borderRadius: "10px", border: "1px solid rgba(239,68,68,0.2)",
                        background: "rgba(239,68,68,0.08)", color: "#f87171", fontSize: "13px",
                        fontWeight: 600, cursor: "pointer"
                      }}>
                      🗑️ Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Success Toast */}
      {success && (
        <div style={{
          position: "fixed", bottom: "24px", right: "24px", zIndex: 50,
          padding: "12px 24px", borderRadius: "16px", color: "#fff", fontSize: "14px", fontWeight: 600,
          background: "linear-gradient(135deg, #ff6a00, #ff2d00)",
          boxShadow: "0 0 30px rgba(255,106,0,0.4)"
        }}>
          {success}
        </div>
      )}
    </div>
  );
}