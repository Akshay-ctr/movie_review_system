"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api";
import Link from "next/link";
import dynamic from "next/dynamic";

const UnicornScene = dynamic(() => import("unicornstudio-react"), { ssr: false });

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await login(username, password);
      localStorage.setItem("token", res.data.access_token);
      localStorage.setItem("username", username);
      sessionStorage.setItem("justLoggedIn", "true");
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Invalid credentials");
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
            <h2 style={{ color: "#fff", fontSize: "24px", fontWeight: 700, margin: "0 0 6px 0" }}>Welcome back</h2>
            <p style={{ color: "#6b7280", fontSize: "14px", margin: "0 0 28px 0" }}>Sign in to continue</p>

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
                placeholder="Enter your username"
                style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", padding: "14px 16px", color: "#fff", fontSize: "14px", outline: "none", boxSizing: "border-box" }}
              />
            </div>

            <div style={{ marginBottom: "24px" }}>
              <label style={{ color: "#9ca3af", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "2px", display: "block", marginBottom: "8px" }}>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                placeholder="Enter your password"
                style={{ width: "100%", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", padding: "14px 16px", color: "#fff", fontSize: "14px", outline: "none", boxSizing: "border-box" }}
              />
            </div>

            <button
              onClick={handleLogin}
              disabled={loading}
              style={{ width: "100%", background: "linear-gradient(135deg, #ff6a00, #ff2d00)", border: "none", borderRadius: "12px", padding: "14px", color: "#fff", fontSize: "14px", fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1, boxShadow: "0 0 30px rgba(255,106,0,0.4)" }}
            >
              {loading ? "Signing in..." : "Sign In →"}
            </button>

            <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", margin: "24px 0" }} />

            <p style={{ textAlign: "center", color: "#6b7280", fontSize: "14px", margin: 0 }}>
              New to CineRate?{" "}
              <Link href="/signup" style={{ color: "#ff6a00", fontWeight: 600, textDecoration: "none" }}>
                Create an account
              </Link>
            </p>
          </div>

          <p style={{ textAlign: "center", color: "#374151", fontSize: "12px", marginTop: "20px" }}>
            🎬 Rate movies with the power of AI
          </p>
        </div>
      </div>
    </div>
  );
}