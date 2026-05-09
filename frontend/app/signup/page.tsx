"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signup } from "@/lib/api";
import Link from "next/link";
import dynamic from "next/dynamic";

const UnicornScene = dynamic(() => import("unicornstudio-react"), { ssr: false });

export default function SignupPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    setError("");
    if (!username || !password) { setError("Please fill in all fields"); return; }
    if (password.length < 4) { setError("Password must be at least 4 characters"); return; }
    setLoading(true);
    try {
      await signup(username, password);
      router.push("/login");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "#000", overflow: "hidden" }}>

      {/* Unicorn Studio Full Screen Background */}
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
      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 1 }} />

      {/* Content */}
      <div style={{ position: "absolute", inset: 0, zIndex: 2, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
        <div style={{ width: "100%", maxWidth: "420px" }}>

          {/* Logo */}
          <div style={{ textAlign: "center", marginBottom: "40px" }}>
            <h1 style={{
              fontSize: "56px", fontWeight: 900, letterSpacing: "-2px", margin: 0,
              background: "linear-gradient(135deg, #ff6a00, #ffaa00, #ff2d00)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
            }}>
              CINERATE
            </h1>
            <p style={{ color: "#6b7280", fontSize: "12px", letterSpacing: "4px", textTransform: "uppercase", marginTop: "8px" }}>
              AI-Powered Movie Reviews
            </p>
          </div>

          {/* Card */}
          <div style={{
            background: "rgba(255,255,255,0.05)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "24px",
            padding: "36px",
            boxShadow: "0 25px 50px rgba(0,0,0,0.5)"
          }}>
            <h2 style={{ color: "#fff", fontSize: "24px", fontWeight: 700, margin: "0 0 6px 0" }}>Create account</h2>
            <p style={{ color: "#6b7280", fontSize: "14px", margin: "0 0 28px 0" }}>Join CineRate and start reviewing movies</p>

            {error && (
              <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", padding: "12px 16px", borderRadius: "12px", marginBottom: "20px", fontSize: "14px" }}>
                ⚠️ {error}
              </div>
            )}

            <div style={{ marginBottom: "18px" }}>
              <label style={{ color: "#9ca3af", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "2px", display: "block", marginBottom: "8px" }}>Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a username"
                style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", padding: "14px 16px", color: "#fff", fontSize: "14px", outline: "none", boxSizing: "border-box" }}
              />
            </div>

            <div style={{ marginBottom: "12px" }}>
              <label style={{ color: "#9ca3af", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "2px", display: "block", marginBottom: "8px" }}>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSignup()}
                placeholder="Choose a password"
                style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", padding: "14px 16px", color: "#fff", fontSize: "14px", outline: "none", boxSizing: "border-box" }}
              />
            </div>

            {/* Password strength bar */}
            <div style={{ display: "flex", gap: "4px", marginBottom: "24px" }}>
              {[1,2,3,4].map((i) => (
                <div key={i} style={{ height: "3px", flex: 1, borderRadius: "99px", transition: "background 0.3s", background: password.length >= i * 3 ? "linear-gradient(90deg, #ff6a00, #ffaa00)" : "rgba(255,255,255,0.1)" }} />
              ))}
            </div>

            <button
              onClick={handleSignup}
              disabled={loading}
              style={{ width: "100%", background: "linear-gradient(135deg, #ff6a00, #ff2d00)", border: "none", borderRadius: "12px", padding: "14px", color: "#fff", fontSize: "14px", fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1, boxShadow: "0 0 30px rgba(255,106,0,0.4)" }}
            >
              {loading ? "Creating account..." : "Create Account →"}
            </button>

            <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", margin: "24px 0" }} />

            <p style={{ textAlign: "center", color: "#6b7280", fontSize: "14px", margin: 0 }}>
              Already have an account?{" "}
              <Link href="/login" style={{ color: "#ff6a00", fontWeight: 600, textDecoration: "none" }}>
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}