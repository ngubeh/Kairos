import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

export default function Signup({ onLogin }) {
  const [form,  setForm]  = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy,  setBusy]  = useState(false);

  const set = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) {
      setError("Passwords do not match"); return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters"); return;
    }
    setBusy(true);
    try {
      const { data } = await axios.post("/auth/signup", {
        name: form.name, email: form.email, password: form.password,
      });
      onLogin(data.user, data.token);
    } catch (err) {
      setError(err.response?.data?.error || "Signup failed. Try again.");
    } finally {
      setBusy(false);
    }
  };

  // reuse same styles as Login
  const styles = {
    page: {
      minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center", padding: "24px", position: "relative",
      background: "radial-gradient(ellipse at top, #1a1200 0%, #0a0902 60%)",
    },
    grain: {
      position: "fixed", inset: 0,
      backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E\")",
      pointerEvents: "none", opacity: 0.6, zIndex: 0,
    },
    card: {
      background: "#1a1608", border: "1px solid #2a2010", borderRadius: "12px",
      padding: "48px 40px", width: "100%", maxWidth: "420px",
      position: "relative", zIndex: 1,
      boxShadow: "0 24px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(201,168,76,0.05)",
      animation: "fadeUp 0.4s ease",
    },
    logoWrap: { textAlign: "center", marginBottom: "24px" },
    logo: {
      width: "56px", height: "56px", borderRadius: "50%",
      background: "linear-gradient(135deg, #c9a84c, #f0c040)",
      color: "#0a0902", fontFamily: "Cinzel, serif", fontSize: "24px",
      fontWeight: 700, display: "flex", alignItems: "center",
      justifyContent: "center", margin: "0 auto 12px",
      boxShadow: "0 0 32px rgba(201,168,76,0.3)",
    },
    title: { fontFamily: "Cinzel, serif", fontSize: "24px", letterSpacing: "8px", color: "#f0c040", fontWeight: 700 },
    tagline: { fontFamily: "Lato, sans-serif", fontSize: "11px", color: "#4a3a2a", letterSpacing: "2px", marginTop: "4px" },
    divider: { height: "1px", background: "linear-gradient(90deg, transparent, #2a2010, transparent)", margin: "24px 0" },
    heading: { fontFamily: "Cinzel, serif", fontSize: "15px", letterSpacing: "3px", color: "#8a7a5a", textAlign: "center", marginBottom: "24px" },
    errorBox: { background: "#1a0808", border: "1px solid #c0392b", color: "#e07070", padding: "12px 16px", borderRadius: "6px", fontFamily: "Lato, sans-serif", fontSize: "13px", marginBottom: "20px" },
    form: { display: "flex", flexDirection: "column", gap: "18px" },
    group: { display: "flex", flexDirection: "column", gap: "6px" },
    label: { fontFamily: "Lato, sans-serif", fontSize: "11px", letterSpacing: "2px", color: "#8a7a5a" },
    input: { background: "#121008", border: "1px solid #2a2010", borderRadius: "4px", color: "#e8d5a3", fontFamily: "Cormorant Garamond, serif", fontSize: "16px", padding: "12px 16px", outline: "none", width: "100%" },
    btn: { background: "linear-gradient(135deg, #c9a84c, #f0c040)", color: "#0a0902", border: "none", borderRadius: "4px", fontFamily: "Cinzel, serif", fontSize: "13px", letterSpacing: "3px", fontWeight: 700, padding: "14px", cursor: "pointer", marginTop: "8px" },
    footer: { fontFamily: "Lato, sans-serif", fontSize: "13px", color: "#4a3a2a", textAlign: "center", marginTop: "24px" },
    link: { color: "#c9a84c", textDecoration: "none" },
  };

  return (
    <div style={styles.page}>
      <div style={styles.grain} />
      <div style={styles.card}>
        <div style={styles.logoWrap}>
          <div style={styles.logo}>K</div>
          <h1 style={styles.title}>KAIROS</h1>
          <p style={styles.tagline}>καιρός · The Right Moment</p>
        </div>
        <div style={styles.divider} />
        <p style={styles.heading}>Create Account</p>
        {error && <div style={styles.errorBox}>{error}</div>}
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.group}>
            <label style={styles.label}>FULL NAME</label>
            <input style={styles.input} type="text" placeholder="John Doe" value={form.name} onChange={set("name")} required />
          </div>
          <div style={styles.group}>
            <label style={styles.label}>EMAIL</label>
            <input style={styles.input} type="email" placeholder="your@email.com" value={form.email} onChange={set("email")} required />
          </div>
          <div style={styles.group}>
            <label style={styles.label}>PASSWORD</label>
            <input style={styles.input} type="password" placeholder="••••••••" value={form.password} onChange={set("password")} required />
          </div>
          <div style={styles.group}>
            <label style={styles.label}>CONFIRM PASSWORD</label>
            <input style={styles.input} type="password" placeholder="••••••••" value={form.confirm} onChange={set("confirm")} required />
          </div>
          <button style={busy ? { ...styles.btn, opacity: 0.6 } : styles.btn} disabled={busy}>
            {busy ? "Creating account…" : "Create Account"}
          </button>
        </form>
        <p style={styles.footer}>
          Already have an account?{" "}
          <Link to="/login" style={styles.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}