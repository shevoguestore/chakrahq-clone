import { useState, useEffect, useCallback } from "react";

const API = "http://localhost:3000/api";

const colors = {
  primary: "#7C3AED",
  primaryLight: "#EDE9FE",
  primaryDark: "#5B21B6",
  bg: "#0F0F13",
  bgCard: "#1A1A22",
  bgSidebar: "#13131A",
  border: "#2A2A38",
  text: "#E8E8F0",
  textMuted: "#8B8BA8",
  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  info: "#3B82F6",
};

function useAuth() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("chk_token") || "");

  const login = async (email, password) => {
    const res = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (data.token) {
      localStorage.setItem("chk_token", data.token);
      setToken(data.token);
      setUser(data.user);
      return { ok: true };
    }
    return { ok: false, error: data.error };
  };

  const register = async (form) => {
    const res = await fetch(`${API}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.token) {
      localStorage.setItem("chk_token", data.token);
      setToken(data.token);
      setUser(data.user);
      return { ok: true };
    }
    return { ok: false, error: data.error };
  };

  const logout = () => {
    localStorage.removeItem("chk_token");
    setToken("");
    setUser(null);
  };

  const authFetch = useCallback(async (url, opts = {}) => {
    const res = await fetch(`${API}${url}`, {
      ...opts,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(opts.headers || {}),
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    return res.json();
  }, [token]);

  useEffect(() => {
    if (token) {
      fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
        .then(r => r.json())
        .then(d => { if (d.id) setUser(d); else logout(); })
        .catch(() => logout());
    }
  }, []);

  return { user, token, login, register, logout, authFetch };
}

// ─── Login / Register Page ───────────────────────────────────────────────────
function AuthPage({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ email: "", password: "", first_name: "", last_name: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const result = mode === "login"
      ? await onAuth.login(form.email, form.password)
      : await onAuth.register(form);
    if (!result.ok) setError(result.error || "Something went wrong");
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Inter', system-ui, sans-serif" }}>
      <div style={{ width: 420 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #7C3AED, #A855F7)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>
            </div>
            <span style={{ fontSize: 22, fontWeight: 700, color: colors.text, letterSpacing: "-0.5px" }}>ChakraHQ</span>
          </div>
          <p style={{ color: colors.textMuted, fontSize: 14, margin: 0 }}>Business Process Automation Platform</p>
        </div>

        <div style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 32 }}>
          {/* Tab */}
          <div style={{ display: "flex", gap: 4, background: colors.bg, borderRadius: 10, padding: 4, marginBottom: 28 }}>
            {["login", "register"].map(m => (
              <button key={m} onClick={() => setMode(m)} style={{
                flex: 1, padding: "8px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 500, transition: "all 0.2s",
                background: mode === m ? colors.bgCard : "transparent",
                color: mode === m ? colors.text : colors.textMuted,
                boxShadow: mode === m ? `0 1px 4px rgba(0,0,0,0.4)` : "none",
              }}>{m === "login" ? "Sign In" : "Create Account"}</button>
            ))}
          </div>

          {error && <div style={{ background: "#2D1A1A", border: `1px solid #5C2020`, borderRadius: 8, padding: "10px 14px", marginBottom: 20, color: "#F87171", fontSize: 13 }}>{error}</div>}

          <form onSubmit={handle}>
            {mode === "register" && (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                <InputField label="First Name" value={form.first_name} onChange={v => setForm(p => ({...p, first_name: v}))} />
                <InputField label="Last Name" value={form.last_name} onChange={v => setForm(p => ({...p, last_name: v}))} />
              </div>
            )}
            <InputField label="Email" type="email" value={form.email} onChange={v => setForm(p => ({...p, email: v}))} />
            <InputField label="Password" type="password" value={form.password} onChange={v => setForm(p => ({...p, password: v}))} />

            <button type="submit" disabled={loading} style={{
              width: "100%", padding: "11px", borderRadius: 10, border: "none", cursor: "pointer", marginTop: 8,
              background: "linear-gradient(135deg, #7C3AED, #A855F7)", color: "white", fontSize: 15, fontWeight: 600,
              opacity: loading ? 0.7 : 1, transition: "opacity 0.2s",
            }}>
              {loading ? "Please wait..." : mode === "login" ? "Sign In →" : "Create Account →"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function InputField({ label, type = "text", value, onChange }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 13, color: colors.textMuted, marginBottom: 6 }}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} required style={{
        width: "100%", padding: "10px 12px", background: colors.bg, border: `1px solid ${colors.border}`,
        borderRadius: 8, color: colors.text, fontSize: 14, outline: "none", boxSizing: "border-box",
        transition: "border-color 0.2s",
      }}
        onFocus={e => e.target.style.borderColor = colors.primary}
        onBlur={e => e.target.style.borderColor = colors.border}
      />
    </div>
  );
}

// ─── Sidebar ─────────────────────────────────────────────────────────────────
const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "M3 13l4-4 4 4 4-6 4 6" },
  { id: "processes", label: "Processes", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" },
  { id: "tasks", label: "Tasks", icon: "M9 12l2 2 4-4M7 4h10a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6a2 2 0 012-2z" },
  { id: "records", label: "Records", icon: "M4 6h16M4 10h16M4 14h8" },
  { id: "lifecycle", label: "Lifecycle", icon: "M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" },
  { id: "webhooks", label: "Webhooks", icon: "M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" },
  { id: "scripts", label: "Scripts", icon: "M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" },
  { id: "forms", label: "Forms", icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" },
  { id: "reports", label: "Reports", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
  { id: "users", label: "Users", icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0" },
];

function Sidebar({ active, onChange, user, onLogout }) {
  return (
    <div style={{
      width: 220, minHeight: "100vh", background: colors.bgSidebar, borderRight: `1px solid ${colors.border}`,
      display: "flex", flexDirection: "column", position: "fixed", top: 0, left: 0, bottom: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: "20px 16px 14px", borderBottom: `1px solid ${colors.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg, #7C3AED, #A855F7)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83"/></svg>
          </div>
          <span style={{ fontSize: 16, fontWeight: 700, color: colors.text }}>ChakraHQ</span>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "8px 8px", overflowY: "auto" }}>
        {NAV.map(item => (
          <button key={item.id} onClick={() => onChange(item.id)} style={{
            width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 10px",
            borderRadius: 8, border: "none", cursor: "pointer", marginBottom: 2, textAlign: "left",
            background: active === item.id ? "#1E1640" : "transparent",
            color: active === item.id ? colors.primary : colors.textMuted,
            transition: "all 0.15s",
          }}
            onMouseEnter={e => { if (active !== item.id) e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
            onMouseLeave={e => { if (active !== item.id) e.currentTarget.style.background = "transparent"; }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={item.icon}/></svg>
            <span style={{ fontSize: 13.5, fontWeight: active === item.id ? 600 : 400 }}>{item.label}</span>
            {active === item.id && <div style={{ width: 3, height: 3, borderRadius: "50%", background: colors.primary, marginLeft: "auto" }} />}
          </button>
        ))}
      </nav>

      {/* User */}
      <div style={{ padding: 12, borderTop: `1px solid ${colors.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #7C3AED, #A855F7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "white", flexShrink: 0 }}>
            {user?.first_name?.[0]?.toUpperCase() || "U"}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: colors.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.first_name} {user?.last_name}</div>
            <div style={{ fontSize: 11, color: colors.textMuted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user?.email}</div>
          </div>
          <button onClick={onLogout} title="Logout" style={{ background: "none", border: "none", cursor: "pointer", color: colors.textMuted, padding: 4 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Shared Components ────────────────────────────────────────────────────────
function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
      <div>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: colors.text, margin: 0 }}>{title}</h1>
        {subtitle && <p style={{ fontSize: 13, color: colors.textMuted, margin: "4px 0 0" }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function Card({ children, style = {} }) {
  return <div style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 12, padding: "20px 24px", ...style }}>{children}</div>;
}

function Badge({ label, color = "purple" }) {
  const map = {
    purple: ["#2D1F5E", "#A78BFA"],
    green: ["#1A3A2A", "#34D399"],
    yellow: ["#3A2E10", "#FCD34D"],
    red: ["#3A1A1A", "#F87171"],
    blue: ["#1A2A3A", "#60A5FA"],
    gray: ["#222230", "#8B8BA8"],
  };
  const [bg, text] = map[color] || map.gray;
  return <span style={{ background: bg, color: text, fontSize: 11, fontWeight: 600, padding: "3px 8px", borderRadius: 6, whiteSpace: "nowrap" }}>{label}</span>;
}

function StateBadge({ state }) {
  const s = (state || "").toLowerCase();
  const colorMap = { active: "green", completed: "blue", pending: "yellow", cancelled: "gray", failed: "red", open: "purple", closed: "gray", done: "green", "in_progress": "blue", new: "purple" };
  const c = colorMap[s] || "gray";
  return <Badge label={state || "—"} color={c} />;
}

function Btn({ children, onClick, variant = "primary", size = "md", disabled }) {
  const styles = {
    primary: { background: "linear-gradient(135deg, #7C3AED, #A855F7)", color: "white", border: "none" },
    secondary: { background: "transparent", color: colors.text, border: `1px solid ${colors.border}` },
    danger: { background: "#3A1A1A", color: "#F87171", border: `1px solid #5C2020` },
  };
  const sizes = { sm: "6px 12px", md: "9px 18px", lg: "11px 24px" };
  return (
    <button onClick={onClick} disabled={disabled} style={{ ...styles[variant], padding: sizes[size], borderRadius: 8, cursor: disabled ? "not-allowed" : "pointer", fontSize: 13, fontWeight: 600, transition: "opacity 0.2s", opacity: disabled ? 0.6 : 1 }}>
      {children}
    </button>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 16, padding: 28, width: 520, maxHeight: "90vh", overflowY: "auto", position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <h2 style={{ fontSize: 17, fontWeight: 700, color: colors.text, margin: 0 }}>{title}</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: colors.textMuted, fontSize: 20, lineHeight: 1 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function FormGroup({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: colors.textMuted, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.5px" }}>{label}</label>
      {children}
    </div>
  );
}

function Input({ value, onChange, placeholder, type = "text" }) {
  return (
    <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      style={{ width: "100%", padding: "9px 12px", background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.text, fontSize: 14, outline: "none", boxSizing: "border-box" }}
      onFocus={e => e.target.style.borderColor = colors.primary}
      onBlur={e => e.target.style.borderColor = colors.border}
    />
  );
}

function Select({ value, onChange, children }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      style={{ width: "100%", padding: "9px 12px", background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.text, fontSize: 14, outline: "none", boxSizing: "border-box" }}>
      {children}
    </select>
  );
}

function Table({ headers, rows, loading }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} style={{ padding: "10px 14px", textAlign: "left", fontSize: 11, fontWeight: 700, color: colors.textMuted, textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: `1px solid ${colors.border}`, whiteSpace: "nowrap" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan={headers.length} style={{ padding: 24, textAlign: "center", color: colors.textMuted, fontSize: 14 }}>Loading...</td></tr>
          ) : rows.length === 0 ? (
            <tr><td colSpan={headers.length} style={{ padding: 32, textAlign: "center", color: colors.textMuted, fontSize: 14 }}>No data found</td></tr>
          ) : rows.map((row, i) => (
            <tr key={i} style={{ borderBottom: `1px solid ${colors.border}` }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.025)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              {row.map((cell, j) => <td key={j} style={{ padding: "11px 14px", fontSize: 13.5, color: colors.text }}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function timeAgo(ts) {
  if (!ts) return "—";
  const d = new Date(ts);
  const diff = (Date.now() - d) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return d.toLocaleDateString();
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard({ authFetch }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authFetch("/reports/overview").then(d => { setStats(d); setLoading(false); });
  }, []);

  const processTotal = stats?.processes?.reduce((s, p) => s + parseInt(p.count), 0) || 0;
  const taskTotal = stats?.tasks?.reduce((s, t) => s + parseInt(t.count), 0) || 0;

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Platform overview" />
      
      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
        {[
          { label: "Total Processes", value: loading ? "..." : processTotal, icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2", color: "#7C3AED" },
          { label: "Total Tasks", value: loading ? "..." : taskTotal, icon: "M9 12l2 2 4-4", color: "#10B981" },
          { label: "Active Users", value: loading ? "..." : stats?.users?.active || 0, icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0z", color: "#3B82F6" },
          { label: "Lifecycle Rules", value: loading ? "..." : stats?.lifecycle_rules?.total || 0, icon: "M12 3v1m0 16v1m9-9h-1M4 12H3", color: "#F59E0B" },
        ].map((s, i) => (
          <Card key={i}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 12, color: colors.textMuted, fontWeight: 500, marginBottom: 6 }}>{s.label}</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: colors.text }}>{s.value}</div>
              </div>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: s.color + "22", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={s.color} strokeWidth="2" strokeLinecap="round"><path d={s.icon}/></svg>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Process & Task State Breakdown */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: colors.text, margin: "0 0 16px" }}>Processes by State</h3>
          {loading ? <div style={{ color: colors.textMuted, fontSize: 13 }}>Loading...</div> :
            (stats?.processes || []).map((p, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: ["#7C3AED", "#10B981", "#3B82F6", "#F59E0B", "#EF4444"][i % 5] }} />
                  <span style={{ fontSize: 13, color: colors.text }}>{p.state}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 80, height: 5, background: colors.bg, borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${processTotal ? (p.count / processTotal) * 100 : 0}%`, background: ["#7C3AED", "#10B981", "#3B82F6", "#F59E0B", "#EF4444"][i % 5], borderRadius: 3 }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: colors.text, minWidth: 24, textAlign: "right" }}>{p.count}</span>
                </div>
              </div>
            ))}
          {(!stats?.processes?.length && !loading) && <div style={{ color: colors.textMuted, fontSize: 13 }}>No processes yet</div>}
        </Card>

        <Card>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: colors.text, margin: "0 0 16px" }}>Tasks by State</h3>
          {loading ? <div style={{ color: colors.textMuted, fontSize: 13 }}>Loading...</div> :
            (stats?.tasks || []).map((t, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: ["#10B981", "#3B82F6", "#F59E0B", "#EF4444", "#8B8BA8"][i % 5] }} />
                  <span style={{ fontSize: 13, color: colors.text }}>{t.state}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 80, height: 5, background: colors.bg, borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${taskTotal ? (t.count / taskTotal) * 100 : 0}%`, background: ["#10B981", "#3B82F6", "#F59E0B", "#EF4444", "#8B8BA8"][i % 5], borderRadius: 3 }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: colors.text, minWidth: 24, textAlign: "right" }}>{t.count}</span>
                </div>
              </div>
            ))}
          {(!stats?.tasks?.length && !loading) && <div style={{ color: colors.textMuted, fontSize: 13 }}>No tasks yet</div>}
        </Card>
      </div>
    </div>
  );
}

// ─── Processes ────────────────────────────────────────────────────────────────
function Processes({ authFetch }) {
  const [data, setData] = useState([]);
  const [procs, setProcs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ procedure_id: "", state: "new", data: "{}", priority: 0 });
  const [filter, setFilter] = useState({ state: "", search: "" });

  const load = useCallback(() => {
    setLoading(true);
    const q = new URLSearchParams({ limit: 50, ...(filter.state && { state: filter.state }), ...(filter.search && { search: filter.search }) });
    authFetch(`/processes?${q}`).then(d => { setData(d.data || []); setLoading(false); });
  }, [filter]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { authFetch("/procedures").then(d => setProcs(Array.isArray(d) ? d : [])); }, []);

  const create = async () => {
    let parsedData = {};
    try { parsedData = JSON.parse(form.data); } catch {}
    await authFetch("/processes", { method: "POST", body: { ...form, data: parsedData, priority: parseInt(form.priority) } });
    setShowModal(false);
    setForm({ procedure_id: "", state: "new", data: "{}", priority: 0 });
    load();
  };

  const del = async (id) => {
    if (!confirm("Delete this process?")) return;
    await authFetch(`/processes/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div>
      <PageHeader title="Processes" subtitle="Manage process instances"
        action={<Btn onClick={() => setShowModal(true)}>+ New Process</Btn>} />

      {/* Filters */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <input placeholder="Search processes..." value={filter.search} onChange={e => setFilter(p => ({...p, search: e.target.value}))}
          style={{ flex: 1, padding: "8px 12px", background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.text, fontSize: 13, outline: "none" }} />
        <select value={filter.state} onChange={e => setFilter(p => ({...p, state: e.target.value}))}
          style={{ padding: "8px 12px", background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.text, fontSize: 13, outline: "none" }}>
          <option value="">All States</option>
          {["new", "active", "pending", "completed", "cancelled"].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <Card style={{ padding: 0 }}>
        <Table
          loading={loading}
          headers={["ID", "Procedure", "State", "Assigned To", "Priority", "Created", "Actions"]}
          rows={data.map(p => [
            <span style={{ fontFamily: "monospace", fontSize: 12, color: colors.textMuted }}>#{p.id}</span>,
            <span style={{ fontWeight: 500, color: colors.text }}>{p.procedure_name || "—"}</span>,
            <StateBadge state={p.state} />,
            p.assigned_name || <span style={{ color: colors.textMuted }}>Unassigned</span>,
            <span style={{ color: p.priority > 0 ? colors.warning : colors.textMuted }}>{p.priority}</span>,
            timeAgo(p.created_at),
            <div style={{ display: "flex", gap: 6 }}>
              <Btn size="sm" variant="secondary" onClick={() => del(p.id)}>Delete</Btn>
            </div>,
          ])}
        />
      </Card>

      {showModal && (
        <Modal title="Create Process" onClose={() => setShowModal(false)}>
          <FormGroup label="Procedure">
            <Select value={form.procedure_id} onChange={v => setForm(p => ({...p, procedure_id: v}))}>
              <option value="">Select procedure...</option>
              {procs.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </FormGroup>
          <FormGroup label="Initial State">
            <Input value={form.state} onChange={v => setForm(p => ({...p, state: v}))} placeholder="new" />
          </FormGroup>
          <FormGroup label="Priority">
            <Input type="number" value={form.priority} onChange={v => setForm(p => ({...p, priority: v}))} />
          </FormGroup>
          <FormGroup label="Data (JSON)">
            <textarea value={form.data} onChange={e => setForm(p => ({...p, data: e.target.value}))}
              rows={4} style={{ width: "100%", padding: "9px 12px", background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.text, fontSize: 13, outline: "none", boxSizing: "border-box", resize: "vertical", fontFamily: "monospace" }} />
          </FormGroup>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={create}>Create Process</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── Tasks ───────────────────────────────────────────────────────────────────
function Tasks({ authFetch }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ process_id: "", title: "", description: "", task_type: "manual" });

  const load = () => {
    setLoading(true);
    authFetch("/tasks?limit=50").then(d => { setData(d.data || []); setLoading(false); });
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    await authFetch("/tasks", { method: "POST", body: form });
    setShowModal(false);
    setForm({ process_id: "", title: "", description: "", task_type: "manual" });
    load();
  };

  const del = async (id) => {
    if (!confirm("Delete this task?")) return;
    await authFetch(`/tasks/${id}`, { method: "DELETE" });
    load();
  };

  const updateState = async (id, state) => {
    await authFetch(`/tasks/${id}`, { method: "PUT", body: { state } });
    load();
  };

  return (
    <div>
      <PageHeader title="Tasks" subtitle="View and manage tasks"
        action={<Btn onClick={() => setShowModal(true)}>+ New Task</Btn>} />

      <Card style={{ padding: 0 }}>
        <Table
          loading={loading}
          headers={["Title", "Type", "State", "Assigned To", "Due", "Created", "Actions"]}
          rows={data.map(t => [
            <span style={{ fontWeight: 500 }}>{t.title}</span>,
            <Badge label={t.task_type || "manual"} color="blue" />,
            <StateBadge state={t.state} />,
            t.assigned_name || <span style={{ color: colors.textMuted }}>—</span>,
            t.due_at ? new Date(t.due_at).toLocaleDateString() : <span style={{ color: colors.textMuted }}>—</span>,
            timeAgo(t.created_at),
            <div style={{ display: "flex", gap: 6 }}>
              {t.state !== "completed" && <Btn size="sm" variant="secondary" onClick={() => updateState(t.id, "completed")}>✓</Btn>}
              <Btn size="sm" variant="danger" onClick={() => del(t.id)}>×</Btn>
            </div>,
          ])}
        />
      </Card>

      {showModal && (
        <Modal title="Create Task" onClose={() => setShowModal(false)}>
          <FormGroup label="Process ID">
            <Input value={form.process_id} onChange={v => setForm(p => ({...p, process_id: v}))} placeholder="Process ID (number)" />
          </FormGroup>
          <FormGroup label="Title">
            <Input value={form.title} onChange={v => setForm(p => ({...p, title: v}))} placeholder="Task title" />
          </FormGroup>
          <FormGroup label="Description">
            <textarea value={form.description} onChange={e => setForm(p => ({...p, description: e.target.value}))} rows={3}
              style={{ width: "100%", padding: "9px 12px", background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.text, fontSize: 14, outline: "none", boxSizing: "border-box", resize: "vertical" }} />
          </FormGroup>
          <FormGroup label="Task Type">
            <Select value={form.task_type} onChange={v => setForm(p => ({...p, task_type: v}))}>
              {["manual", "automated", "approval", "form"].map(t => <option key={t} value={t}>{t}</option>)}
            </Select>
          </FormGroup>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={create}>Create Task</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── Records ─────────────────────────────────────────────────────────────────
function Records({ authFetch }) {
  const [data, setData] = useState([]);
  const [entityTypes, setEntityTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [form, setForm] = useState({ entity_type_id: "", data: "{}" });
  const [typeForm, setTypeForm] = useState({ name: "" });

  const load = () => {
    setLoading(true);
    authFetch("/records?limit=50").then(d => { setData(d.data || []); setLoading(false); });
    authFetch("/records/entity-types").then(d => setEntityTypes(Array.isArray(d) ? d : []));
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    let parsedData = {};
    try { parsedData = JSON.parse(form.data); } catch {}
    await authFetch("/records", { method: "POST", body: { ...form, data: parsedData } });
    setShowModal(false);
    setForm({ entity_type_id: "", data: "{}" });
    load();
  };

  const createType = async () => {
    await authFetch("/records/entity-types", { method: "POST", body: typeForm });
    setShowTypeModal(false);
    setTypeForm({ name: "" });
    load();
  };

  return (
    <div>
      <PageHeader title="Records" subtitle="Master data management"
        action={<div style={{ display: "flex", gap: 8 }}>
          <Btn variant="secondary" onClick={() => setShowTypeModal(true)}>+ Entity Type</Btn>
          <Btn onClick={() => setShowModal(true)}>+ New Record</Btn>
        </div>} />

      {/* Entity Types */}
      {entityTypes.length > 0 && (
        <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
          {entityTypes.map(et => <Badge key={et.id} label={et.name} color="purple" />)}
        </div>
      )}

      <Card style={{ padding: 0 }}>
        <Table
          loading={loading}
          headers={["ID", "Entity Type", "Data Preview", "Created"]}
          rows={data.map(r => [
            <span style={{ fontFamily: "monospace", fontSize: 12, color: colors.textMuted }}>#{r.id}</span>,
            <Badge label={r.entity_type_name || "—"} color="blue" />,
            <span style={{ fontFamily: "monospace", fontSize: 11, color: colors.textMuted }}>{JSON.stringify(r.data).substring(0, 80)}...</span>,
            timeAgo(r.created_at),
          ])}
        />
      </Card>

      {showModal && (
        <Modal title="Create Record" onClose={() => setShowModal(false)}>
          <FormGroup label="Entity Type">
            <Select value={form.entity_type_id} onChange={v => setForm(p => ({...p, entity_type_id: v}))}>
              <option value="">Select entity type...</option>
              {entityTypes.map(et => <option key={et.id} value={et.id}>{et.name}</option>)}
            </Select>
          </FormGroup>
          <FormGroup label="Data (JSON)">
            <textarea value={form.data} onChange={e => setForm(p => ({...p, data: e.target.value}))} rows={5}
              style={{ width: "100%", padding: "9px 12px", background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.text, fontSize: 13, outline: "none", boxSizing: "border-box", resize: "vertical", fontFamily: "monospace" }} />
          </FormGroup>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={create}>Create Record</Btn>
          </div>
        </Modal>
      )}

      {showTypeModal && (
        <Modal title="Create Entity Type" onClose={() => setShowTypeModal(false)}>
          <FormGroup label="Name">
            <Input value={typeForm.name} onChange={v => setTypeForm(p => ({...p, name: v}))} placeholder="e.g. Customer, Lead, Product" />
          </FormGroup>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="secondary" onClick={() => setShowTypeModal(false)}>Cancel</Btn>
            <Btn onClick={createType}>Create Type</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── Lifecycle Rules ──────────────────────────────────────────────────────────
function Lifecycle({ authFetch }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", event_type: "", action_type: "notify", action_definition: "{}", event_conditions: "{}" });

  const load = () => {
    setLoading(true);
    authFetch("/lifecycle").then(d => { setData(Array.isArray(d) ? d : []); setLoading(false); });
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    let actionDef = {}, eventCond = {};
    try { actionDef = JSON.parse(form.action_definition); } catch {}
    try { eventCond = JSON.parse(form.event_conditions); } catch {}
    await authFetch("/lifecycle", { method: "POST", body: { ...form, action_definition: actionDef, event_conditions: eventCond } });
    setShowModal(false);
    setForm({ name: "", event_type: "", action_type: "notify", action_definition: "{}", event_conditions: "{}" });
    load();
  };

  const toggle = async (id, is_active) => {
    await authFetch(`/lifecycle/${id}`, { method: "PUT", body: { is_active: !is_active } });
    load();
  };

  const del = async (id) => {
    if (!confirm("Delete this rule?")) return;
    await authFetch(`/lifecycle/${id}`, { method: "DELETE" });
    load();
  };

  const EVENT_TYPES = ["process:create:post", "process:update:post", "process:state-change:post", "task:create:post", "task:update:post", "record:create:post", "record:update:post"];
  const ACTION_TYPES = ["notify", "webhook", "script", "update_process", "update_task", "email"];

  return (
    <div>
      <PageHeader title="Lifecycle Rules" subtitle="Automation & event-driven rules"
        action={<Btn onClick={() => setShowModal(true)}>+ New Rule</Btn>} />

      <Card style={{ padding: 0 }}>
        <Table
          loading={loading}
          headers={["Name", "Event Type", "Action Type", "Status", "Async", "Actions"]}
          rows={data.map(r => [
            <span style={{ fontWeight: 500 }}>{r.name}</span>,
            <span style={{ fontFamily: "monospace", fontSize: 11, background: "#1A1A2E", color: "#A78BFA", padding: "2px 6px", borderRadius: 4 }}>{r.event_type}</span>,
            <Badge label={r.action_type} color="blue" />,
            <span style={{ cursor: "pointer" }} onClick={() => toggle(r.id, r.is_active)}>
              {r.is_active ? <Badge label="Active" color="green" /> : <Badge label="Inactive" color="gray" />}
            </span>,
            r.is_async ? <Badge label="async" color="yellow" /> : <Badge label="sync" color="gray" />,
            <Btn size="sm" variant="danger" onClick={() => del(r.id)}>Delete</Btn>,
          ])}
        />
      </Card>

      {showModal && (
        <Modal title="Create Lifecycle Rule" onClose={() => setShowModal(false)}>
          <FormGroup label="Rule Name">
            <Input value={form.name} onChange={v => setForm(p => ({...p, name: v}))} placeholder="e.g. Notify on process complete" />
          </FormGroup>
          <FormGroup label="Event Type">
            <Select value={form.event_type} onChange={v => setForm(p => ({...p, event_type: v}))}>
              <option value="">Select event...</option>
              {EVENT_TYPES.map(e => <option key={e} value={e}>{e}</option>)}
            </Select>
          </FormGroup>
          <FormGroup label="Action Type">
            <Select value={form.action_type} onChange={v => setForm(p => ({...p, action_type: v}))}>
              {ACTION_TYPES.map(a => <option key={a} value={a}>{a}</option>)}
            </Select>
          </FormGroup>
          <FormGroup label="Event Conditions (JSON)">
            <textarea value={form.event_conditions} onChange={e => setForm(p => ({...p, event_conditions: e.target.value}))} rows={3}
              style={{ width: "100%", padding: "9px 12px", background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.text, fontSize: 12, outline: "none", boxSizing: "border-box", resize: "vertical", fontFamily: "monospace" }} />
          </FormGroup>
          <FormGroup label="Action Definition (JSON)">
            <textarea value={form.action_definition} onChange={e => setForm(p => ({...p, action_definition: e.target.value}))} rows={3}
              style={{ width: "100%", padding: "9px 12px", background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.text, fontSize: 12, outline: "none", boxSizing: "border-box", resize: "vertical", fontFamily: "monospace" }} />
          </FormGroup>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={create}>Create Rule</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── Webhooks ─────────────────────────────────────────────────────────────────
function Webhooks({ authFetch }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", url: "", events: "[]", secret: "" });

  const load = () => {
    setLoading(true);
    authFetch("/webhooks").then(d => { setData(Array.isArray(d) ? d : []); setLoading(false); });
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    let events = [];
    try { events = JSON.parse(form.events); } catch {}
    await authFetch("/webhooks", { method: "POST", body: { ...form, events } });
    setShowModal(false);
    setForm({ name: "", url: "", events: "[]", secret: "" });
    load();
  };

  const del = async (id) => {
    if (!confirm("Delete this webhook?")) return;
    await authFetch(`/webhooks/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div>
      <PageHeader title="Webhooks" subtitle="Inbound & outbound webhooks"
        action={<Btn onClick={() => setShowModal(true)}>+ New Webhook</Btn>} />

      <Card style={{ padding: 0 }}>
        <Table
          loading={loading}
          headers={["Name", "URL", "Key", "Created", "Actions"]}
          rows={data.map(w => [
            <span style={{ fontWeight: 500 }}>{w.name}</span>,
            <a href={w.url} style={{ color: colors.info, fontSize: 12, fontFamily: "monospace" }}>{w.url?.substring(0, 40)}...</a>,
            <span style={{ fontFamily: "monospace", fontSize: 11, color: colors.textMuted }}>{w.inbound_key}</span>,
            timeAgo(w.created_at),
            <Btn size="sm" variant="danger" onClick={() => del(w.id)}>Delete</Btn>,
          ])}
        />
      </Card>

      {showModal && (
        <Modal title="Create Webhook" onClose={() => setShowModal(false)}>
          <FormGroup label="Name">
            <Input value={form.name} onChange={v => setForm(p => ({...p, name: v}))} placeholder="My Webhook" />
          </FormGroup>
          <FormGroup label="Target URL">
            <Input value={form.url} onChange={v => setForm(p => ({...p, url: v}))} placeholder="https://example.com/webhook" />
          </FormGroup>
          <FormGroup label="Secret">
            <Input value={form.secret} onChange={v => setForm(p => ({...p, secret: v}))} placeholder="Optional signing secret" />
          </FormGroup>
          <FormGroup label="Events (JSON Array)">
            <textarea value={form.events} onChange={e => setForm(p => ({...p, events: e.target.value}))} rows={3}
              style={{ width: "100%", padding: "9px 12px", background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.text, fontSize: 12, outline: "none", boxSizing: "border-box", fontFamily: "monospace" }}
              placeholder='["process:create:post", "task:update:post"]' />
          </FormGroup>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={create}>Create Webhook</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── Scripts ──────────────────────────────────────────────────────────────────
function Scripts({ authFetch }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [runLog, setRunLog] = useState(null);
  const [form, setForm] = useState({ name: "", code: "// Chakra Script\nconsole.log('Hello World');" });

  const load = () => {
    setLoading(true);
    authFetch("/scripts").then(d => { setData(Array.isArray(d) ? d : []); setLoading(false); });
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    await authFetch("/scripts", { method: "POST", body: form });
    setShowModal(false);
    setForm({ name: "", code: "// Chakra Script\nconsole.log('Hello World');" });
    load();
  };

  const run = async (id) => {
    const result = await authFetch(`/scripts/${id}/run`, { method: "POST", body: {} });
    setRunLog(result);
  };

  const del = async (id) => {
    if (!confirm("Delete script?")) return;
    await authFetch(`/scripts/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div>
      <PageHeader title="Scripts" subtitle="Chakra Script — sandboxed JS automation"
        action={<Btn onClick={() => setShowModal(true)}>+ New Script</Btn>} />

      <Card style={{ padding: 0 }}>
        <Table
          loading={loading}
          headers={["Name", "Created", "Actions"]}
          rows={data.map(s => [
            <span style={{ fontWeight: 500, fontFamily: "monospace" }}>{s.name}</span>,
            timeAgo(s.created_at),
            <div style={{ display: "flex", gap: 6 }}>
              <Btn size="sm" variant="secondary" onClick={() => run(s.id)}>▶ Run</Btn>
              <Btn size="sm" variant="danger" onClick={() => del(s.id)}>Delete</Btn>
            </div>,
          ])}
        />
      </Card>

      {runLog && (
        <Modal title="Script Execution Result" onClose={() => setRunLog(null)}>
          <pre style={{ background: colors.bg, padding: 16, borderRadius: 8, color: "#4ADE80", fontSize: 12, overflow: "auto", maxHeight: 300 }}>
            {JSON.stringify(runLog, null, 2)}
          </pre>
          <div style={{ textAlign: "right", marginTop: 16 }}>
            <Btn variant="secondary" onClick={() => setRunLog(null)}>Close</Btn>
          </div>
        </Modal>
      )}

      {showModal && (
        <Modal title="Create Script" onClose={() => setShowModal(false)}>
          <FormGroup label="Name">
            <Input value={form.name} onChange={v => setForm(p => ({...p, name: v}))} placeholder="Script name" />
          </FormGroup>
          <FormGroup label="Code (JavaScript)">
            <textarea value={form.code} onChange={e => setForm(p => ({...p, code: e.target.value}))} rows={10}
              style={{ width: "100%", padding: "9px 12px", background: "#0A0A10", border: `1px solid ${colors.border}`, borderRadius: 8, color: "#4ADE80", fontSize: 12, outline: "none", boxSizing: "border-box", resize: "vertical", fontFamily: "monospace", lineHeight: 1.6 }} />
          </FormGroup>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={create}>Save Script</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── Forms ───────────────────────────────────────────────────────────────────
function Forms({ authFetch }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", fields: "[]" });

  const load = () => {
    setLoading(true);
    authFetch("/forms").then(d => { setData(Array.isArray(d) ? d : []); setLoading(false); });
  };
  useEffect(() => { load(); }, []);

  const create = async () => {
    let fields = [];
    try { fields = JSON.parse(form.fields); } catch {}
    await authFetch("/forms", { method: "POST", body: { ...form, fields } });
    setShowModal(false);
    setForm({ name: "", description: "", fields: "[]" });
    load();
  };

  return (
    <div>
      <PageHeader title="Forms" subtitle="Build and manage forms"
        action={<Btn onClick={() => setShowModal(true)}>+ New Form</Btn>} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
        {loading ? <div style={{ color: colors.textMuted }}>Loading...</div> :
          data.length === 0 ? <div style={{ color: colors.textMuted, padding: 20 }}>No forms yet. Create your first form.</div> :
          data.map(f => (
            <Card key={f.id}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 }}>
                <h3 style={{ fontSize: 15, fontWeight: 600, color: colors.text, margin: 0 }}>{f.name}</h3>
                <Badge label={`${(f.fields || []).length} fields`} color="purple" />
              </div>
              {f.description && <p style={{ fontSize: 13, color: colors.textMuted, margin: "0 0 12px" }}>{f.description}</p>}
              <div style={{ fontSize: 11, color: colors.textMuted }}>{timeAgo(f.created_at)}</div>
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${colors.border}` }}>
                <span style={{ fontFamily: "monospace", fontSize: 11, color: colors.textMuted }}>POST /api/forms/{f.id}/submit</span>
              </div>
            </Card>
          ))}
      </div>

      {showModal && (
        <Modal title="Create Form" onClose={() => setShowModal(false)}>
          <FormGroup label="Form Name">
            <Input value={form.name} onChange={v => setForm(p => ({...p, name: v}))} placeholder="Contact Form" />
          </FormGroup>
          <FormGroup label="Description">
            <Input value={form.description} onChange={v => setForm(p => ({...p, description: v}))} placeholder="Optional description" />
          </FormGroup>
          <FormGroup label="Fields (JSON Array)">
            <textarea value={form.fields} onChange={e => setForm(p => ({...p, fields: e.target.value}))} rows={6}
              style={{ width: "100%", padding: "9px 12px", background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.text, fontSize: 12, outline: "none", boxSizing: "border-box", fontFamily: "monospace", resize: "vertical" }}
              placeholder='[{"name":"email","type":"email","required":true}]' />
          </FormGroup>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={create}>Create Form</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── Reports ──────────────────────────────────────────────────────────────────
function Reports({ authFetch }) {
  const [audit, setAudit] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authFetch("/reports/audit-logs?limit=30").then(d => { setAudit(Array.isArray(d) ? d : []); setLoading(false); });
  }, []);

  return (
    <div>
      <PageHeader title="Reports" subtitle="Analytics & audit trail" />

      <Card style={{ padding: 0 }}>
        <div style={{ padding: "16px 20px", borderBottom: `1px solid ${colors.border}` }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: colors.text, margin: 0 }}>Audit Log</h3>
        </div>
        <Table
          loading={loading}
          headers={["Entity Type", "Entity ID", "Action", "Changed By", "Time"]}
          rows={audit.map(a => [
            <Badge label={a.entity_type} color="blue" />,
            <span style={{ fontFamily: "monospace", fontSize: 12, color: colors.textMuted }}>#{a.entity_id}</span>,
            <Badge label={a.action} color={a.action === "delete" ? "red" : a.action === "create" ? "green" : "yellow"} />,
            a.changed_by_email || <span style={{ color: colors.textMuted }}>—</span>,
            timeAgo(a.created_at),
          ])}
        />
      </Card>
    </div>
  );
}

// ─── Users ───────────────────────────────────────────────────────────────────
function Users({ authFetch }) {
  const [users, setUsers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("users");

  useEffect(() => {
    setLoading(true);
    Promise.all([
      authFetch("/users"),
      authFetch("/users/teams"),
      authFetch("/users/roles"),
    ]).then(([u, t, r]) => {
      setUsers(Array.isArray(u) ? u : []);
      setTeams(Array.isArray(t) ? t : []);
      setRoles(Array.isArray(r) ? r : []);
      setLoading(false);
    });
  }, []);

  return (
    <div>
      <PageHeader title="Users & Teams" subtitle="Manage team members and permissions" />

      {/* Tab */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20 }}>
        {["users", "teams", "roles"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: "7px 16px", borderRadius: 8, border: `1px solid ${tab === t ? colors.primary : colors.border}`,
            background: tab === t ? "#1E1640" : "transparent", color: tab === t ? colors.primary : colors.textMuted,
            fontSize: 13, fontWeight: 500, cursor: "pointer", textTransform: "capitalize",
          }}>{t}</button>
        ))}
      </div>

      {tab === "users" && (
        <Card style={{ padding: 0 }}>
          <Table
            loading={loading}
            headers={["Name", "Email", "Role", "Team", "Load", "Status"]}
            rows={users.map(u => [
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg, #7C3AED, #A855F7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: "white", flexShrink: 0 }}>
                  {u.first_name?.[0]?.toUpperCase() || "?"}
                </div>
                <span style={{ fontWeight: 500 }}>{u.first_name} {u.last_name}</span>
              </div>,
              <span style={{ color: colors.textMuted, fontSize: 13 }}>{u.email}</span>,
              u.role_name ? <Badge label={u.role_name} color="purple" /> : <span style={{ color: colors.textMuted }}>—</span>,
              u.team_name ? <Badge label={u.team_name} color="blue" /> : <span style={{ color: colors.textMuted }}>—</span>,
              <span style={{ color: colors.textMuted, fontSize: 12 }}>{u.current_load || 0}/{u.max_load || "∞"}</span>,
              u.is_active ? <Badge label="Active" color="green" /> : <Badge label="Inactive" color="gray" />,
            ])}
          />
        </Card>
      )}

      {tab === "teams" && (
        <div>
          {teams.length === 0 && !loading ? (
            <div style={{ color: colors.textMuted, padding: 20 }}>No teams yet.</div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
              {teams.map(t => (
                <Card key={t.id}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: colors.text, margin: "0 0 6px" }}>{t.name}</h3>
                  <p style={{ fontSize: 12, color: colors.textMuted, margin: 0 }}>{t.description || "No description"}</p>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "roles" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 16 }}>
          {roles.map(r => (
            <Card key={r.id}>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: colors.text, margin: "0 0 8px" }}>{r.name}</h3>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {(r.permissions || []).slice(0, 6).map((p, i) => <Badge key={i} label={p} color="gray" />)}
                {(r.permissions || []).length > 6 && <Badge label={`+${r.permissions.length - 6} more`} color="purple" />}
              </div>
            </Card>
          ))}
          {roles.length === 0 && !loading && <div style={{ color: colors.textMuted }}>No roles defined.</div>}
        </div>
      )}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const auth = useAuth();
  const [page, setPage] = useState("dashboard");

  if (!auth.token || !auth.user) {
    return <AuthPage onAuth={auth} />;
  }

  const pages = {
    dashboard: <Dashboard authFetch={auth.authFetch} />,
    processes: <Processes authFetch={auth.authFetch} />,
    tasks: <Tasks authFetch={auth.authFetch} />,
    records: <Records authFetch={auth.authFetch} />,
    lifecycle: <Lifecycle authFetch={auth.authFetch} />,
    webhooks: <Webhooks authFetch={auth.authFetch} />,
    scripts: <Scripts authFetch={auth.authFetch} />,
    forms: <Forms authFetch={auth.authFetch} />,
    reports: <Reports authFetch={auth.authFetch} />,
    users: <Users authFetch={auth.authFetch} />,
  };

  return (
    <div style={{ fontFamily: "'Inter', system-ui, sans-serif", background: colors.bg, minHeight: "100vh", display: "flex" }}>
      <Sidebar active={page} onChange={setPage} user={auth.user} onLogout={auth.logout} />
      <main style={{ marginLeft: 220, flex: 1, padding: 32, minHeight: "100vh" }}>
        {pages[page]}
      </main>
    </div>
  );
}
