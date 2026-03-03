import { useState, useMemo } from "react";

// ─── Seed Data ───────────────────────────────────────────────────────────────
const CATEGORIES = [
  { id: "c1", name: "Monthly Dues" },
  { id: "c2", name: "Mosque Fund" },
  { id: "c3", name: "Community Welfare" },
  { id: "c4", name: "Education Fund" },
];

const MONTHS = [
  "Jan","Feb","Mar","Apr","May","Jun",
  "Jul","Aug","Sep","Oct","Nov","Dec",
];

const CURRENT_YEAR = 2026;

const INITIAL_USERS = [
  { id: "u0", name: "Admin User",    email: "admin@community.org", password: "admin123",  role: "admin"  },
  { id: "u1", name: "Ahmad Razif",   email: "ahmad@email.com",     password: "pass123",   role: "member" },
  { id: "u2", name: "Siti Norbaya",  email: "siti@email.com",      password: "pass123",   role: "member" },
  { id: "u3", name: "Mohd Faizal",   email: "faizal@email.com",    password: "pass123",   role: "member" },
];

// pledges: { userId_categoryId: amount }
const INITIAL_PLEDGES = {
  "u1_c1": 50, "u1_c2": 30, "u1_c3": 20,
  "u2_c1": 50, "u2_c2": 50,
  "u3_c1": 100,"u3_c4": 40,
};

// payments: { userId_categoryId_year_monthIndex: amount }
const INITIAL_PAYMENTS = {
  "u1_c1_2026_0": 50, "u1_c1_2026_1": 50, "u1_c1_2026_2": 50,
  "u1_c2_2026_0": 30, "u1_c2_2026_1": 30,
  "u1_c3_2026_0": 20,
  "u2_c1_2026_0": 50, "u2_c1_2026_1": 25,
  "u2_c2_2026_0": 50,
  "u3_c1_2026_0": 100,"u3_c1_2026_1": 100,"u3_c1_2026_2": 100,
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
function pKey(uid, cid)               { return `${uid}_${cid}`; }
function payKey(uid, cid, yr, mo)    { return `${uid}_${cid}_${yr}_${mo}`; }

function getTotalPaid(payments, uid, cid, year) {
  return MONTHS.reduce((s, _, i) => s + (payments[payKey(uid, cid, year, i)] || 0), 0);
}

function getMonthsPledged(year) { return MONTHS.length; }

// ─── Styles ──────────────────────────────────────────────────────────────────
const S = {
  app: {
    minHeight: "100vh",
    background: "#0f1117",
    color: "#e8e6e1",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
  },
  loginWrap: {
    display: "flex", alignItems: "center", justifyContent: "center",
    minHeight: "100vh", background: "linear-gradient(135deg,#0f1117 0%,#1a1f2e 100%)",
  },
  loginCard: {
    background: "#1a1f2e", borderRadius: 16, padding: "48px 40px",
    width: 380, boxShadow: "0 24px 64px rgba(0,0,0,0.5)",
    border: "1px solid #2a2f3e",
  },
  logo: {
    textAlign: "center", marginBottom: 32,
  },
  logoIcon: {
    fontSize: 40, display: "block", marginBottom: 8,
  },
  logoTitle: {
    fontSize: 22, fontWeight: 700, color: "#f0c040", letterSpacing: "-0.5px",
    margin: 0,
  },
  logoSub: {
    fontSize: 13, color: "#6b7280", marginTop: 4,
  },
  label: { display: "block", fontSize: 12, fontWeight: 600, color: "#9ca3af", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" },
  input: {
    width: "100%", padding: "10px 14px", background: "#0f1117",
    border: "1px solid #2a2f3e", borderRadius: 8, color: "#e8e6e1",
    fontSize: 14, outline: "none", boxSizing: "border-box",
    marginBottom: 16,
  },
  btnPrimary: {
    width: "100%", padding: "12px", background: "#f0c040", color: "#0f1117",
    border: "none", borderRadius: 8, fontWeight: 700, fontSize: 14,
    cursor: "pointer", letterSpacing: "0.02em",
  },
  btnSmall: {
    padding: "6px 14px", background: "#f0c040", color: "#0f1117",
    border: "none", borderRadius: 6, fontWeight: 600, fontSize: 12,
    cursor: "pointer",
  },
  btnOutline: {
    padding: "6px 14px", background: "transparent", color: "#f0c040",
    border: "1px solid #f0c040", borderRadius: 6, fontWeight: 600, fontSize: 12,
    cursor: "pointer",
  },
  btnDanger: {
    padding: "6px 14px", background: "transparent", color: "#ef4444",
    border: "1px solid #ef4444", borderRadius: 6, fontWeight: 600, fontSize: 12,
    cursor: "pointer",
  },
  error: { color: "#ef4444", fontSize: 13, marginTop: -8, marginBottom: 12 },
  // Layout
  sidebar: {
    width: 220, background: "#1a1f2e", minHeight: "100vh",
    borderRight: "1px solid #2a2f3e", padding: "24px 0", position: "fixed",
    top: 0, left: 0, display: "flex", flexDirection: "column",
  },
  sidebarLogo: { padding: "0 20px 24px", borderBottom: "1px solid #2a2f3e", marginBottom: 12 },
  sidebarTitle: { fontSize: 16, fontWeight: 700, color: "#f0c040", margin: 0 },
  sidebarSub: { fontSize: 11, color: "#6b7280", marginTop: 2 },
  navItem: (active) => ({
    display: "flex", alignItems: "center", gap: 10,
    padding: "10px 20px", cursor: "pointer",
    background: active ? "rgba(240,192,64,0.1)" : "transparent",
    color: active ? "#f0c040" : "#9ca3af",
    fontSize: 14, fontWeight: active ? 600 : 400,
    borderLeft: active ? "3px solid #f0c040" : "3px solid transparent",
    transition: "all 0.15s",
  }),
  main: { marginLeft: 220, padding: "32px 36px" },
  topbar: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    marginBottom: 32,
  },
  pageTitle: { fontSize: 24, fontWeight: 700, margin: 0, color: "#f0f0f0" },
  card: {
    background: "#1a1f2e", borderRadius: 12, border: "1px solid #2a2f3e", padding: 24,
    marginBottom: 24,
  },
  statGrid: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 },
  statCard: {
    background: "#1a1f2e", borderRadius: 12, border: "1px solid #2a2f3e",
    padding: "20px 24px",
  },
  statLabel: { fontSize: 11, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 },
  statValue: { fontSize: 28, fontWeight: 700, color: "#f0c040", marginTop: 6 },
  statSub: { fontSize: 12, color: "#9ca3af", marginTop: 2 },
  table: { width: "100%", borderCollapse: "collapse" },
  th: { textAlign: "left", fontSize: 11, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.06em", padding: "8px 12px", borderBottom: "1px solid #2a2f3e" },
  td: { padding: "12px 12px", borderBottom: "1px solid #1e2332", fontSize: 14, verticalAlign: "middle" },
  badge: (color) => ({
    display: "inline-block", padding: "3px 8px", borderRadius: 20,
    fontSize: 11, fontWeight: 600,
    background: color === "green" ? "rgba(34,197,94,0.15)" : color === "amber" ? "rgba(240,192,64,0.15)" : "rgba(239,68,68,0.15)",
    color: color === "green" ? "#22c55e" : color === "amber" ? "#f0c040" : "#ef4444",
  }),
  progressBar: (pct) => ({
    height: 6, borderRadius: 3, background: "#2a2f3e", position: "relative", overflow: "hidden",
    width: 100,
  }),
  progressFill: (pct) => ({
    height: "100%", borderRadius: 3, width: `${Math.min(100, pct)}%`,
    background: pct >= 100 ? "#22c55e" : pct >= 50 ? "#f0c040" : "#ef4444",
    transition: "width 0.3s",
  }),
  sectionTitle: { fontSize: 16, fontWeight: 700, color: "#e8e6e1", marginBottom: 16, marginTop: 0 },
  modalOverlay: {
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)",
    display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100,
  },
  modal: {
    background: "#1a1f2e", borderRadius: 16, padding: 32, width: 440,
    border: "1px solid #2a2f3e", boxShadow: "0 32px 80px rgba(0,0,0,0.6)",
  },
  modalTitle: { fontSize: 18, fontWeight: 700, margin: "0 0 20px" },
  select: {
    width: "100%", padding: "10px 14px", background: "#0f1117",
    border: "1px solid #2a2f3e", borderRadius: 8, color: "#e8e6e1",
    fontSize: 14, outline: "none", boxSizing: "border-box", marginBottom: 16,
  },
  row: { display: "flex", gap: 12, alignItems: "center" },
  chip: (active) => ({
    padding: "5px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600,
    cursor: "pointer", border: "1px solid",
    background: active ? "#f0c040" : "transparent",
    color: active ? "#0f1117" : "#6b7280",
    borderColor: active ? "#f0c040" : "#2a2f3e",
    transition: "all 0.15s",
  }),
};

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [pledges, setPledges] = useState(INITIAL_PLEDGES);
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);
  const [categories, setCategories] = useState(CATEGORIES);
  const [currentUser, setCurrentUser] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [year, setYear] = useState(CURRENT_YEAR);

  if (!currentUser) return (
    <Login users={users} onLogin={setCurrentUser} />
  );

  const isAdmin = currentUser.role === "admin";

  return (
    <div style={S.app}>
      <Sidebar
        isAdmin={isAdmin}
        page={page}
        setPage={setPage}
        user={currentUser}
        onLogout={() => { setCurrentUser(null); setPage("dashboard"); }}
      />
      <div style={S.main}>
        {isAdmin ? (
          <>
            {page === "dashboard"  && <AdminDashboard users={users} pledges={pledges} payments={payments} categories={categories} year={year} setYear={setYear} />}
            {page === "members"    && <MembersPage users={users} setUsers={setUsers} pledges={pledges} setPledges={setPledges} categories={categories} payments={payments} year={year} />}
            {page === "payments"   && <PaymentsPage users={users} pledges={pledges} payments={payments} setPayments={setPayments} categories={categories} year={year} setYear={setYear} />}
            {page === "categories" && <CategoriesPage categories={categories} setCategories={setCategories} />}
          </>
        ) : (
          <MemberView user={currentUser} pledges={pledges} payments={payments} categories={categories} year={year} setYear={setYear} />
        )}
      </div>
    </div>
  );
}

// ─── Login ────────────────────────────────────────────────────────────────────
function Login({ users, onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  function handleLogin() {
    const u = users.find(u => u.email === email && u.password === password);
    if (u) onLogin(u);
    else setErr("Invalid email or password.");
  }

  return (
    <div style={S.loginWrap}>
      <div style={S.loginCard}>
        <div style={S.logo}>
          <span style={S.logoIcon}>🕌</span>
          <h1 style={S.logoTitle}>CommunityGive</h1>
          <p style={S.logoSub}>Donation Pledge Tracker</p>
        </div>
        <label style={S.label}>Email</label>
        <input style={S.input} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" onKeyDown={e => e.key === "Enter" && handleLogin()} />
        <label style={S.label}>Password</label>
        <input style={S.input} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" onKeyDown={e => e.key === "Enter" && handleLogin()} />
        {err && <p style={S.error}>{err}</p>}
        <button style={S.btnPrimary} onClick={handleLogin}>Sign In</button>
        <p style={{ fontSize: 11, color: "#6b7280", textAlign: "center", marginTop: 20, marginBottom: 0 }}>
          Demo: admin@community.org / admin123
        </p>
      </div>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
function Sidebar({ isAdmin, page, setPage, user, onLogout }) {
  const adminNav = [
    { id: "dashboard",  icon: "📊", label: "Dashboard" },
    { id: "members",    icon: "👥", label: "Members" },
    { id: "payments",   icon: "💳", label: "Record Payment" },
    { id: "categories", icon: "🏷️",  label: "Categories" },
  ];
  const memberNav = [
    { id: "myaccount", icon: "👤", label: "My Account" },
  ];
  const nav = isAdmin ? adminNav : memberNav;

  return (
    <div style={S.sidebar}>
      <div style={S.sidebarLogo}>
        <p style={S.sidebarTitle}>🕌 CommunityGive</p>
        <p style={S.sidebarSub}>Donation Tracker</p>
      </div>
      {nav.map(n => (
        <div key={n.id} style={S.navItem(page === n.id)} onClick={() => setPage(n.id)}>
          <span>{n.icon}</span>{n.label}
        </div>
      ))}
      <div style={{ flex: 1 }} />
      <div style={{ padding: "16px 20px", borderTop: "1px solid #2a2f3e" }}>
        <p style={{ fontSize: 13, color: "#e8e6e1", fontWeight: 600, margin: "0 0 2px" }}>{user.name}</p>
        <p style={{ fontSize: 11, color: "#6b7280", margin: "0 0 12px" }}>{user.role}</p>
        <button style={{ ...S.btnOutline, width: "100%" }} onClick={onLogout}>Sign Out</button>
      </div>
    </div>
  );
}

// ─── Admin Dashboard ──────────────────────────────────────────────────────────
function AdminDashboard({ users, pledges, payments, categories, year, setYear }) {
  const members = users.filter(u => u.role === "member");

  const totalPledged = useMemo(() => {
    return members.reduce((s, u) => {
      return s + categories.reduce((cs, c) => {
        const pledge = pledges[pKey(u.id, c.id)] || 0;
        return cs + pledge * 12;
      }, 0);
    }, 0);
  }, [members, pledges, categories]);

  const totalPaid = useMemo(() => {
    return members.reduce((s, u) => {
      return s + categories.reduce((cs, c) => {
        return cs + getTotalPaid(payments, u.id, c.id, year);
      }, 0);
    }, 0);
  }, [members, payments, categories, year]);

  const totalRemaining = totalPledged - totalPaid;
  const pct = totalPledged > 0 ? Math.round(totalPaid / totalPledged * 100) : 0;

  // Per-category breakdown
  const catBreakdown = categories.map(c => {
    const pledged = members.reduce((s, u) => s + (pledges[pKey(u.id, c.id)] || 0) * 12, 0);
    const paid = members.reduce((s, u) => s + getTotalPaid(payments, u.id, c.id, year), 0);
    return { ...c, pledged, paid, pct: pledged > 0 ? Math.round(paid / pledged * 100) : 0 };
  });

  return (
    <>
      <div style={S.topbar}>
        <h1 style={S.pageTitle}>Dashboard</h1>
        <select style={{ ...S.select, width: 100, marginBottom: 0 }} value={year} onChange={e => setYear(+e.target.value)}>
          {[2024, 2025, 2026].map(y => <option key={y}>{y}</option>)}
        </select>
      </div>
      <div style={S.statGrid}>
        <StatCard label="Total Members" value={members.length} sub="active" />
        <StatCard label="Total Pledged" value={`RM ${totalPledged.toLocaleString()}`} sub={`for ${year}`} />
        <StatCard label="Total Collected" value={`RM ${totalPaid.toLocaleString()}`} sub={`${pct}% of pledges`} />
        <StatCard label="Remaining" value={`RM ${totalRemaining.toLocaleString()}`} sub="outstanding" color="#ef4444" />
      </div>

      <div style={S.card}>
        <h2 style={S.sectionTitle}>By Category — {year}</h2>
        <table style={S.table}>
          <thead>
            <tr>
              {["Category","Pledged","Collected","Remaining","Progress"].map(h => <th key={h} style={S.th}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {catBreakdown.map(c => (
              <tr key={c.id}>
                <td style={S.td}><strong>{c.name}</strong></td>
                <td style={S.td}>RM {c.pledged.toLocaleString()}</td>
                <td style={S.td} ><span style={{ color: "#22c55e" }}>RM {c.paid.toLocaleString()}</span></td>
                <td style={S.td}><span style={{ color: "#ef4444" }}>RM {(c.pledged - c.paid).toLocaleString()}</span></td>
                <td style={S.td}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={S.progressBar(c.pct)}><div style={S.progressFill(c.pct)} /></div>
                    <span style={{ fontSize: 12, color: "#9ca3af" }}>{c.pct}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Recent members summary */}
      <div style={S.card}>
        <h2 style={S.sectionTitle}>Member Overview — {year}</h2>
        <table style={S.table}>
          <thead>
            <tr>
              {["Member","Pledged/yr","Paid","Remaining","Status"].map(h => <th key={h} style={S.th}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {members.map(u => {
              const pledged = categories.reduce((s, c) => s + (pledges[pKey(u.id, c.id)] || 0) * 12, 0);
              const paid = categories.reduce((s, c) => s + getTotalPaid(payments, u.id, c.id, year), 0);
              const rem = pledged - paid;
              const p = pledged > 0 ? Math.round(paid / pledged * 100) : 0;
              const status = p >= 100 ? "green" : p >= 50 ? "amber" : "red";
              const label = p >= 100 ? "Fully Paid" : p >= 50 ? "Partial" : "Overdue";
              return (
                <tr key={u.id}>
                  <td style={S.td}><strong>{u.name}</strong><br /><span style={{ fontSize: 11, color: "#6b7280" }}>{u.email}</span></td>
                  <td style={S.td}>RM {pledged.toLocaleString()}</td>
                  <td style={S.td}><span style={{ color: "#22c55e" }}>RM {paid.toLocaleString()}</span></td>
                  <td style={S.td}><span style={{ color: "#ef4444" }}>RM {rem.toLocaleString()}</span></td>
                  <td style={S.td}><span style={S.badge(status)}>{label}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

function StatCard({ label, value, sub, color }) {
  return (
    <div style={S.statCard}>
      <p style={S.statLabel}>{label}</p>
      <p style={{ ...S.statValue, color: color || "#f0c040" }}>{value}</p>
      <p style={S.statSub}>{sub}</p>
    </div>
  );
}

// ─── Members Page ─────────────────────────────────────────────────────────────
function MembersPage({ users, setUsers, pledges, setPledges, categories, payments, year }) {
  const [modal, setModal] = useState(null); // null | "add" | {user}
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [pledgeModal, setPledgeModal] = useState(null);
  const [pledgeForm, setPledgeForm] = useState({});
  const [err, setErr] = useState("");
  const members = users.filter(u => u.role === "member");

  function openAdd() { setForm({ name: "", email: "", password: "" }); setErr(""); setModal("add"); }
  function openEdit(u) { setForm({ name: u.name, email: u.email, password: u.password }); setErr(""); setModal(u); }

  function saveUser() {
    if (!form.name || !form.email || !form.password) { setErr("All fields required."); return; }
    if (modal === "add") {
      const id = "u" + Date.now();
      setUsers(prev => [...prev, { id, ...form, role: "member" }]);
    } else {
      setUsers(prev => prev.map(u => u.id === modal.id ? { ...u, ...form } : u));
    }
    setModal(null);
  }

  function deleteUser(uid) {
    if (!confirm("Delete this member?")) return;
    setUsers(prev => prev.filter(u => u.id !== uid));
  }

  function openPledge(u) {
    const pf = {};
    categories.forEach(c => { pf[c.id] = pledges[pKey(u.id, c.id)] || 0; });
    setPledgeForm(pf);
    setPledgeModal(u);
  }

  function savePledges() {
    const newP = { ...pledges };
    categories.forEach(c => {
      const k = pKey(pledgeModal.id, c.id);
      const v = parseFloat(pledgeForm[c.id]) || 0;
      if (v > 0) newP[k] = v;
      else delete newP[k];
    });
    setPledges(newP);
    setPledgeModal(null);
  }

  return (
    <>
      <div style={S.topbar}>
        <h1 style={S.pageTitle}>Members</h1>
        <button style={S.btnSmall} onClick={openAdd}>+ Add Member</button>
      </div>
      <div style={S.card}>
        <table style={S.table}>
          <thead>
            <tr>{["Name","Email","Categories","Actions"].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {members.map(u => {
              const cats = categories.filter(c => pledges[pKey(u.id, c.id)] > 0).map(c => c.name);
              return (
                <tr key={u.id}>
                  <td style={S.td}><strong>{u.name}</strong></td>
                  <td style={S.td} style={{ ...S.td, color: "#9ca3af" }}>{u.email}</td>
                  <td style={S.td}>
                    {cats.length ? cats.map(n => <span key={n} style={{ ...S.badge("amber"), marginRight: 4 }}>{n}</span>) : <span style={{ color: "#6b7280", fontSize: 12 }}>None set</span>}
                  </td>
                  <td style={S.td}>
                    <div style={S.row}>
                      <button style={S.btnSmall} onClick={() => openPledge(u)}>Pledges</button>
                      <button style={S.btnOutline} onClick={() => openEdit(u)}>Edit</button>
                      <button style={S.btnDanger} onClick={() => deleteUser(u.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div style={S.modalOverlay} onClick={() => setModal(null)}>
          <div style={S.modal} onClick={e => e.stopPropagation()}>
            <h2 style={S.modalTitle}>{modal === "add" ? "Add Member" : "Edit Member"}</h2>
            <label style={S.label}>Full Name</label>
            <input style={S.input} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Ahmad bin Ali" />
            <label style={S.label}>Email</label>
            <input style={S.input} value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="ahmad@email.com" />
            <label style={S.label}>Password</label>
            <input style={S.input} value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" />
            {err && <p style={S.error}>{err}</p>}
            <div style={S.row}>
              <button style={S.btnPrimary} onClick={saveUser}>Save</button>
              <button style={{ ...S.btnOutline, flex: 1 }} onClick={() => setModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Pledge Modal */}
      {pledgeModal && (
        <div style={S.modalOverlay} onClick={() => setPledgeModal(null)}>
          <div style={S.modal} onClick={e => e.stopPropagation()}>
            <h2 style={S.modalTitle}>Set Pledges — {pledgeModal.name}</h2>
            <p style={{ fontSize: 13, color: "#9ca3af", marginTop: -12, marginBottom: 20 }}>Monthly pledge amount per category (RM). Leave 0 if not applicable.</p>
            {categories.map(c => (
              <div key={c.id}>
                <label style={S.label}>{c.name} (RM/month)</label>
                <input style={S.input} type="number" min="0" value={pledgeForm[c.id] || ""} onChange={e => setPledgeForm(f => ({ ...f, [c.id]: e.target.value }))} placeholder="0" />
              </div>
            ))}
            <div style={S.row}>
              <button style={S.btnPrimary} onClick={savePledges}>Save Pledges</button>
              <button style={{ ...S.btnOutline, flex: 1 }} onClick={() => setPledgeModal(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ─── Payments Page ────────────────────────────────────────────────────────────
function PaymentsPage({ users, pledges, payments, setPayments, categories, year, setYear }) {
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedCat, setSelectedCat] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [amount, setAmount] = useState("");
  const [success, setSuccess] = useState("");
  const [err, setErr] = useState("");
  const [filterUser, setFilterUser] = useState("");

  const members = users.filter(u => u.role === "member");

  const userCats = selectedUser
    ? categories.filter(c => (pledges[pKey(selectedUser, c.id)] || 0) > 0)
    : [];

  function recordPayment() {
    if (!selectedUser || !selectedCat || !amount) { setErr("Please fill all fields."); return; }
    const k = payKey(selectedUser, selectedCat, year, selectedMonth);
    setPayments(prev => ({ ...prev, [k]: parseFloat(amount) }));
    setSuccess(`Payment of RM ${amount} recorded!`);
    setErr(""); setAmount("");
    setTimeout(() => setSuccess(""), 3000);
  }

  // History
  const history = [];
  members.forEach(u => {
    categories.forEach(c => {
      MONTHS.forEach((m, i) => {
        const k = payKey(u.id, c.id, year, i);
        if (payments[k]) {
          history.push({ user: u, cat: c, month: m, monthIdx: i, amount: payments[k], key: k });
        }
      });
    });
  });
  const filtered = filterUser ? history.filter(h => h.user.id === filterUser) : history;
  filtered.sort((a, b) => b.monthIdx - a.monthIdx);

  return (
    <>
      <div style={S.topbar}>
        <h1 style={S.pageTitle}>Record Payment</h1>
        <select style={{ ...S.select, width: 100, marginBottom: 0 }} value={year} onChange={e => setYear(+e.target.value)}>
          {[2024, 2025, 2026].map(y => <option key={y}>{y}</option>)}
        </select>
      </div>

      <div style={S.card}>
        <h2 style={S.sectionTitle}>New Payment Entry</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 16px" }}>
          <div>
            <label style={S.label}>Member</label>
            <select style={S.select} value={selectedUser} onChange={e => { setSelectedUser(e.target.value); setSelectedCat(""); }}>
              <option value="">Select member…</option>
              {members.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          <div>
            <label style={S.label}>Category</label>
            <select style={S.select} value={selectedCat} onChange={e => setSelectedCat(e.target.value)} disabled={!selectedUser}>
              <option value="">Select category…</option>
              {userCats.map(c => {
                const pledge = pledges[pKey(selectedUser, c.id)];
                return <option key={c.id} value={c.id}>{c.name} (RM {pledge}/mo)</option>;
              })}
            </select>
          </div>
          <div>
            <label style={S.label}>Month</label>
            <select style={S.select} value={selectedMonth} onChange={e => setSelectedMonth(+e.target.value)}>
              {MONTHS.map((m, i) => <option key={i} value={i}>{m} {year}</option>)}
            </select>
          </div>
          <div>
            <label style={S.label}>Amount (RM)</label>
            <input style={S.input} type="number" min="0" value={amount} onChange={e => setAmount(e.target.value)} placeholder="e.g. 50" />
          </div>
        </div>
        {selectedUser && selectedCat && (
          <p style={{ fontSize: 12, color: "#9ca3af", marginTop: -8, marginBottom: 12 }}>
            Pledge: RM {pledges[pKey(selectedUser, selectedCat)] || 0}/month —
            Already paid this month: RM {payments[payKey(selectedUser, selectedCat, year, selectedMonth)] || 0}
          </p>
        )}
        {err && <p style={S.error}>{err}</p>}
        {success && <p style={{ color: "#22c55e", fontSize: 13, marginBottom: 12 }}>✓ {success}</p>}
        <button style={{ ...S.btnSmall, padding: "10px 24px" }} onClick={recordPayment}>Record Payment</button>
      </div>

      <div style={S.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ ...S.sectionTitle, marginBottom: 0 }}>Payment History — {year}</h2>
          <select style={{ ...S.select, width: 200, marginBottom: 0 }} value={filterUser} onChange={e => setFilterUser(e.target.value)}>
            <option value="">All Members</option>
            {members.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </div>
        <table style={S.table}>
          <thead>
            <tr>{["Member","Category","Month","Amount","Action"].map(h => <th key={h} style={S.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan={5} style={{ ...S.td, color: "#6b7280", textAlign: "center" }}>No payments recorded.</td></tr>}
            {filtered.map(h => (
              <tr key={h.key}>
                <td style={S.td}>{h.user.name}</td>
                <td style={S.td}>{h.cat.name}</td>
                <td style={S.td}>{h.month} {year}</td>
                <td style={S.td}><strong style={{ color: "#22c55e" }}>RM {h.amount.toLocaleString()}</strong></td>
                <td style={S.td}>
                  <button style={S.btnDanger} onClick={() => {
                    if (confirm("Delete this payment?"))
                      setPayments(prev => { const n = { ...prev }; delete n[h.key]; return n; });
                  }}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

// ─── Categories Page ──────────────────────────────────────────────────────────
function CategoriesPage({ categories, setCategories }) {
  const [name, setName] = useState("");
  const [err, setErr] = useState("");

  function addCat() {
    if (!name.trim()) { setErr("Name required."); return; }
    setCategories(prev => [...prev, { id: "c" + Date.now(), name: name.trim() }]);
    setName(""); setErr("");
  }

  function deleteCat(id) {
    if (!confirm("Delete this category?")) return;
    setCategories(prev => prev.filter(c => c.id !== id));
  }

  return (
    <>
      <div style={S.topbar}><h1 style={S.pageTitle}>Donation Categories</h1></div>
      <div style={S.card}>
        <h2 style={S.sectionTitle}>Add Category</h2>
        <div style={S.row}>
          <input style={{ ...S.input, marginBottom: 0, flex: 1 }} value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ramadan Fund" onKeyDown={e => e.key === "Enter" && addCat()} />
          <button style={S.btnSmall} onClick={addCat}>Add</button>
        </div>
        {err && <p style={{ ...S.error, marginTop: 8 }}>{err}</p>}
      </div>
      <div style={S.card}>
        <h2 style={S.sectionTitle}>Existing Categories</h2>
        <table style={S.table}>
          <thead><tr>{["Category Name","Action"].map(h => <th key={h} style={S.th}>{h}</th>)}</tr></thead>
          <tbody>
            {categories.map(c => (
              <tr key={c.id}>
                <td style={S.td}><strong>{c.name}</strong></td>
                <td style={S.td}><button style={S.btnDanger} onClick={() => deleteCat(c.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

// ─── Member View ──────────────────────────────────────────────────────────────
function MemberView({ user, pledges, payments, categories, year, setYear }) {
  const [selCat, setSelCat] = useState("all");

  const myCats = categories.filter(c => (pledges[pKey(user.id, c.id)] || 0) > 0);
  const displayCats = selCat === "all" ? myCats : myCats.filter(c => c.id === selCat);

  const totalPledgedYear = myCats.reduce((s, c) => s + (pledges[pKey(user.id, c.id)] || 0) * 12, 0);
  const totalPaid = myCats.reduce((s, c) => s + getTotalPaid(payments, user.id, c.id, year), 0);

  return (
    <>
      <div style={S.topbar}>
        <div>
          <h1 style={S.pageTitle}>My Donations</h1>
          <p style={{ color: "#9ca3af", fontSize: 14, marginTop: 4 }}>Welcome back, {user.name}</p>
        </div>
        <select style={{ ...S.select, width: 100, marginBottom: 0 }} value={year} onChange={e => setYear(+e.target.value)}>
          {[2024, 2025, 2026].map(y => <option key={y}>{y}</option>)}
        </select>
      </div>

      <div style={{ ...S.statGrid, gridTemplateColumns: "repeat(3,1fr)" }}>
        <StatCard label="Annual Pledge" value={`RM ${totalPledgedYear.toLocaleString()}`} sub={`for ${year}`} />
        <StatCard label="Total Paid" value={`RM ${totalPaid.toLocaleString()}`} sub="this year" color="#22c55e" />
        <StatCard label="Remaining" value={`RM ${(totalPledgedYear - totalPaid).toLocaleString()}`} sub="outstanding" color="#ef4444" />
      </div>

      {/* Category filter */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        <span style={S.chip(selCat === "all")} onClick={() => setSelCat("all")}>All</span>
        {myCats.map(c => <span key={c.id} style={S.chip(selCat === c.id)} onClick={() => setSelCat(c.id)}>{c.name}</span>)}
      </div>

      {displayCats.map(c => {
        const pledge = pledges[pKey(user.id, c.id)] || 0;
        const annualPledge = pledge * 12;
        const paid = getTotalPaid(payments, user.id, c.id, year);
        const rem = annualPledge - paid;
        const pct = annualPledge > 0 ? Math.round(paid / annualPledge * 100) : 0;
        return (
          <div key={c.id} style={S.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div>
                <h2 style={{ ...S.sectionTitle, marginBottom: 4 }}>{c.name}</h2>
                <span style={{ fontSize: 13, color: "#9ca3af" }}>RM {pledge}/month · RM {annualPledge.toLocaleString()}/year</span>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ fontSize: 22, fontWeight: 700, color: "#f0c040", margin: 0 }}>RM {paid.toLocaleString()}</p>
                <p style={{ fontSize: 12, color: "#ef4444", margin: "2px 0 0" }}>RM {rem.toLocaleString()} remaining</p>
              </div>
            </div>
            {/* Progress */}
            <div style={{ ...S.progressBar(pct), width: "100%", height: 8, marginBottom: 16 }}>
              <div style={{ ...S.progressFill(pct), height: "100%" }} />
            </div>
            <p style={{ fontSize: 12, color: "#9ca3af", marginBottom: 12 }}>{pct}% of annual pledge collected</p>
            {/* Monthly breakdown */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 8 }}>
              {MONTHS.map((m, i) => {
                const paid = payments[payKey(user.id, c.id, year, i)] || 0;
                const status = paid >= pledge ? "green" : paid > 0 ? "amber" : "none";
                return (
                  <div key={i} style={{
                    padding: "8px 6px", borderRadius: 8, textAlign: "center",
                    background: status === "green" ? "rgba(34,197,94,0.1)" : status === "amber" ? "rgba(240,192,64,0.08)" : "#0f1117",
                    border: `1px solid ${status === "green" ? "rgba(34,197,94,0.3)" : status === "amber" ? "rgba(240,192,64,0.2)" : "#2a2f3e"}`,
                  }}>
                    <p style={{ fontSize: 11, color: "#6b7280", margin: "0 0 4px", fontWeight: 600 }}>{m}</p>
                    <p style={{ fontSize: 13, fontWeight: 700, margin: 0, color: status === "green" ? "#22c55e" : status === "amber" ? "#f0c040" : "#4b5563" }}>
                      {paid > 0 ? `RM ${paid}` : "—"}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {myCats.length === 0 && (
        <div style={{ ...S.card, textAlign: "center", color: "#6b7280", padding: 48 }}>
          No pledge categories assigned yet. Please contact your administrator.
        </div>
      )}
    </>
  );
}
