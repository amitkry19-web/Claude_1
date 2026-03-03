import React, { useState } from "react";
import "./App.css";

// --- Mock Data ---
const CAMPAIGNS = [
  { id: 1, name: "Summer Sale", channel: "Google", status: "Active", impressions: 142500, clicks: 4280, ctr: 3.0, conversions: 213, spend: 2145, cpc: 0.5, roas: 4.8 },
  { id: 2, name: "Brand Awareness", channel: "Facebook", status: "Active", impressions: 389000, clicks: 7780, ctr: 2.0, conversions: 312, spend: 3890, cpc: 0.5, roas: 3.2 },
  { id: 3, name: "Retargeting Q1", channel: "Google", status: "Paused", impressions: 52000, clicks: 2080, ctr: 4.0, conversions: 145, spend: 1560, cpc: 0.75, roas: 5.6 },
  { id: 4, name: "Product Launch", channel: "Instagram", status: "Active", impressions: 210000, clicks: 5250, ctr: 2.5, conversions: 198, spend: 4200, cpc: 0.8, roas: 2.9 },
  { id: 5, name: "Holiday Promo", channel: "TikTok", status: "Ended", impressions: 88000, clicks: 2640, ctr: 3.0, conversions: 92, spend: 1760, cpc: 0.67, roas: 3.7 },
  { id: 6, name: "Email Re-engage", channel: "Email", status: "Active", impressions: 34000, clicks: 3400, ctr: 10.0, conversions: 408, spend: 680, cpc: 0.2, roas: 8.1 },
];

const DAILY_DATA = [
  { day: "Feb 25", impressions: 42000, clicks: 1260, spend: 840, conversions: 63 },
  { day: "Feb 26", impressions: 48000, clicks: 1440, spend: 960, conversions: 72 },
  { day: "Feb 27", impressions: 39000, clicks: 1170, spend: 780, conversions: 58 },
  { day: "Feb 28", impressions: 55000, clicks: 1650, spend: 1100, conversions: 82 },
  { day: "Mar 1",  impressions: 62000, clicks: 1860, spend: 1240, conversions: 93 },
  { day: "Mar 2",  impressions: 58000, clicks: 1740, spend: 1160, conversions: 87 },
  { day: "Mar 3",  impressions: 71000, clicks: 2130, spend: 1420, conversions: 107 },
];

const CHANNELS = [
  { name: "Google", spend: 3705, conversions: 358, color: "#4285F4" },
  { name: "Facebook", spend: 3890, conversions: 312, color: "#1877F2" },
  { name: "Instagram", spend: 4200, conversions: 198, color: "#E1306C" },
  { name: "TikTok", spend: 1760, conversions: 92, color: "#010101" },
  { name: "Email", spend: 680, conversions: 408, color: "#34A853" },
];

// --- Helpers ---
const fmt = (n) => n.toLocaleString();
const fmtPct = (n) => `${n.toFixed(1)}%`;
const fmtUSD = (n) => `$${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function sumField(arr, field) {
  return arr.reduce((acc, r) => acc + r[field], 0);
}

// --- Sparkline SVG chart ---
function LineChart({ data, field, color = "#6366f1" }) {
  const W = 560, H = 120, PAD = 10;
  const vals = data.map((d) => d[field]);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const range = max - min || 1;
  const xStep = (W - PAD * 2) / (vals.length - 1);
  const points = vals.map((v, i) => {
    const x = PAD + i * xStep;
    const y = H - PAD - ((v - min) / range) * (H - PAD * 2);
    return `${x},${y}`;
  });
  const polyline = points.join(" ");
  const areaPath = `M ${points[0]} ${points.slice(1).map((p) => `L ${p}`).join(" ")} L ${PAD + (vals.length - 1) * xStep},${H - PAD} L ${PAD},${H - PAD} Z`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: H }}>
      <defs>
        <linearGradient id={`grad-${field}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#grad-${field})`} />
      <polyline points={polyline} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {vals.map((v, i) => (
        <circle key={i} cx={PAD + i * xStep} cy={H - PAD - ((v - min) / range) * (H - PAD * 2)} r="3.5" fill={color} />
      ))}
      {data.map((d, i) => (
        <text key={i} x={PAD + i * xStep} y={H - 1} textAnchor="middle" fontSize="9" fill="#888">
          {d.day.split(" ")[1]}
        </text>
      ))}
    </svg>
  );
}

// --- Bar chart for channel breakdown ---
function BarChart({ data, field, color }) {
  const W = 320, H = 160, PAD = 30, barW = 36, gap = 16;
  const vals = data.map((d) => d[field]);
  const max = Math.max(...vals);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: H }}>
      {data.map((d, i) => {
        const barH = ((d[field] / max) * (H - PAD - 20));
        const x = PAD + i * (barW + gap);
        const y = H - PAD - barH;
        return (
          <g key={i}>
            <rect x={x} y={y} width={barW} height={barH} rx="4" fill={d.color || color} opacity="0.85" />
            <text x={x + barW / 2} y={y - 4} textAnchor="middle" fontSize="9" fill="#555" fontWeight="600">
              {field === "spend" ? `$${(d[field] / 1000).toFixed(1)}k` : d[field]}
            </text>
            <text x={x + barW / 2} y={H - 8} textAnchor="middle" fontSize="9" fill="#888">
              {d.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// --- KPI Card ---
function KPICard({ label, value, delta, sub, color }) {
  const positive = delta >= 0;
  return (
    <div className="kpi-card" style={{ borderTopColor: color }}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {delta !== undefined && (
        <div className={`kpi-delta ${positive ? "positive" : "negative"}`}>
          {positive ? "▲" : "▼"} {Math.abs(delta).toFixed(1)}%
        </div>
      )}
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}

// --- Status badge ---
function StatusBadge({ status }) {
  const map = { Active: "badge-active", Paused: "badge-paused", Ended: "badge-ended" };
  return <span className={`badge ${map[status] || ""}`}>{status}</span>;
}

// --- Main App ---
export default function App() {
  const [activeTab, setActiveTab] = useState("overview");
  const [sortField, setSortField] = useState("spend");
  const [sortDir, setSortDir] = useState("desc");
  const [filterChannel, setFilterChannel] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [chartMetric, setChartMetric] = useState("spend");

  const totalImpressions = sumField(CAMPAIGNS, "impressions");
  const totalClicks = sumField(CAMPAIGNS, "clicks");
  const totalConversions = sumField(CAMPAIGNS, "conversions");
  const totalSpend = sumField(CAMPAIGNS, "spend");
  const avgCTR = (totalClicks / totalImpressions) * 100;
  const avgCPC = totalSpend / totalClicks;
  const avgROAS = CAMPAIGNS.reduce((a, c) => a + c.roas, 0) / CAMPAIGNS.length;

  const channels = ["All", ...new Set(CAMPAIGNS.map((c) => c.channel))];
  const statuses = ["All", "Active", "Paused", "Ended"];

  const filtered = CAMPAIGNS
    .filter((c) => filterChannel === "All" || c.channel === filterChannel)
    .filter((c) => filterStatus === "All" || c.status === filterStatus)
    .sort((a, b) => {
      const mult = sortDir === "asc" ? 1 : -1;
      return mult * (a[sortField] > b[sortField] ? 1 : -1);
    });

  const handleSort = (field) => {
    if (field === sortField) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDir("desc"); }
  };

  const sortIcon = (field) => sortField === field ? (sortDir === "asc" ? " ↑" : " ↓") : " ↕";

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div className="logo">📊</div>
          <div>
            <h1 className="header-title">Ads Dashboard</h1>
            <p className="header-sub">Performance overview · Last 7 days</p>
          </div>
        </div>
        <div className="header-right">
          <select className="select" defaultValue="7d">
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <button className="btn-primary">Export CSV</button>
        </div>
      </header>

      {/* Nav */}
      <nav className="nav">
        {["overview", "campaigns", "analytics"].map((tab) => (
          <button
            key={tab}
            className={`nav-tab ${activeTab === tab ? "active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </nav>

      <main className="main">
        {/* ── OVERVIEW ── */}
        {activeTab === "overview" && (
          <>
            {/* KPI Cards */}
            <section className="kpi-grid">
              <KPICard label="Impressions" value={fmt(totalImpressions)} delta={12.4} color="#6366f1" />
              <KPICard label="Clicks" value={fmt(totalClicks)} delta={8.7} color="#3b82f6" />
              <KPICard label="CTR" value={fmtPct(avgCTR)} delta={-1.2} color="#f59e0b" />
              <KPICard label="Conversions" value={fmt(totalConversions)} delta={15.3} color="#10b981" />
              <KPICard label="Total Spend" value={fmtUSD(totalSpend)} delta={5.6} color="#ef4444" />
              <KPICard label="Avg. CPC" value={fmtUSD(avgCPC)} delta={-3.1} color="#8b5cf6" />
              <KPICard label="Avg. ROAS" value={`${avgROAS.toFixed(1)}x`} delta={6.8} color="#06b6d4" />
              <KPICard label="Active Campaigns" value={CAMPAIGNS.filter((c) => c.status === "Active").length} color="#64748b" />
            </section>

            {/* Trend Chart */}
            <section className="card">
              <div className="card-header">
                <h2 className="card-title">Performance Trend</h2>
                <div className="metric-tabs">
                  {["spend", "clicks", "impressions", "conversions"].map((m) => (
                    <button
                      key={m}
                      className={`metric-tab ${chartMetric === m ? "active" : ""}`}
                      onClick={() => setChartMetric(m)}
                    >
                      {m.charAt(0).toUpperCase() + m.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <LineChart data={DAILY_DATA} field={chartMetric} color="#6366f1" />
              <div className="chart-labels">
                {DAILY_DATA.map((d) => (
                  <span key={d.day} className="chart-label">{d.day}</span>
                ))}
              </div>
            </section>

            {/* Channel Breakdown */}
            <div className="two-col">
              <section className="card">
                <h2 className="card-title">Spend by Channel</h2>
                <BarChart data={CHANNELS} field="spend" />
              </section>
              <section className="card">
                <h2 className="card-title">Conversions by Channel</h2>
                <BarChart data={CHANNELS} field="conversions" />
              </section>
            </div>
          </>
        )}

        {/* ── CAMPAIGNS ── */}
        {activeTab === "campaigns" && (
          <section className="card">
            <div className="card-header">
              <h2 className="card-title">Campaign Performance</h2>
              <div className="filters">
                <select className="select" value={filterChannel} onChange={(e) => setFilterChannel(e.target.value)}>
                  {channels.map((c) => <option key={c}>{c}</option>)}
                </select>
                <select className="select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                  {statuses.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    {[
                      { label: "Campaign", field: "name" },
                      { label: "Channel", field: "channel" },
                      { label: "Status", field: "status" },
                      { label: "Impressions", field: "impressions" },
                      { label: "Clicks", field: "clicks" },
                      { label: "CTR %", field: "ctr" },
                      { label: "Conversions", field: "conversions" },
                      { label: "Spend", field: "spend" },
                      { label: "CPC", field: "cpc" },
                      { label: "ROAS", field: "roas" },
                    ].map(({ label, field }) => (
                      <th key={field} onClick={() => handleSort(field)} className="sortable">
                        {label}{sortIcon(field)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => (
                    <tr key={c.id}>
                      <td className="bold">{c.name}</td>
                      <td>{c.channel}</td>
                      <td><StatusBadge status={c.status} /></td>
                      <td>{fmt(c.impressions)}</td>
                      <td>{fmt(c.clicks)}</td>
                      <td>{fmtPct(c.ctr)}</td>
                      <td>{fmt(c.conversions)}</td>
                      <td>{fmtUSD(c.spend)}</td>
                      <td>{fmtUSD(c.cpc)}</td>
                      <td className={c.roas >= 4 ? "roas-good" : c.roas >= 2.5 ? "roas-ok" : "roas-bad"}>{c.roas}x</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="totals-row">
                    <td colSpan={3} className="bold">Totals / Averages</td>
                    <td>{fmt(sumField(filtered, "impressions"))}</td>
                    <td>{fmt(sumField(filtered, "clicks"))}</td>
                    <td>{fmtPct((sumField(filtered, "clicks") / sumField(filtered, "impressions")) * 100)}</td>
                    <td>{fmt(sumField(filtered, "conversions"))}</td>
                    <td>{fmtUSD(sumField(filtered, "spend"))}</td>
                    <td>{fmtUSD(sumField(filtered, "spend") / sumField(filtered, "clicks"))}</td>
                    <td>{(filtered.reduce((a, c) => a + c.roas, 0) / filtered.length).toFixed(1)}x</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>
        )}

        {/* ── ANALYTICS ── */}
        {activeTab === "analytics" && (
          <>
            <div className="two-col">
              <section className="card">
                <h2 className="card-title">Daily Spend</h2>
                <LineChart data={DAILY_DATA} field="spend" color="#ef4444" />
              </section>
              <section className="card">
                <h2 className="card-title">Daily Conversions</h2>
                <LineChart data={DAILY_DATA} field="conversions" color="#10b981" />
              </section>
            </div>
            <div className="two-col">
              <section className="card">
                <h2 className="card-title">Daily Impressions</h2>
                <LineChart data={DAILY_DATA} field="impressions" color="#6366f1" />
              </section>
              <section className="card">
                <h2 className="card-title">Daily Clicks</h2>
                <LineChart data={DAILY_DATA} field="clicks" color="#3b82f6" />
              </section>
            </div>
            {/* Summary stats table */}
            <section className="card">
              <h2 className="card-title">7-Day Summary</h2>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Day</th>
                      <th>Impressions</th>
                      <th>Clicks</th>
                      <th>CTR</th>
                      <th>Conversions</th>
                      <th>Spend</th>
                      <th>CPA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DAILY_DATA.map((d) => (
                      <tr key={d.day}>
                        <td className="bold">{d.day}</td>
                        <td>{fmt(d.impressions)}</td>
                        <td>{fmt(d.clicks)}</td>
                        <td>{fmtPct((d.clicks / d.impressions) * 100)}</td>
                        <td>{d.conversions}</td>
                        <td>{fmtUSD(d.spend)}</td>
                        <td>{fmtUSD(d.spend / d.conversions)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>

      <footer className="footer">
        <p>Ads Dashboard · Data refreshed: {new Date().toLocaleDateString()} · All figures are illustrative</p>
      </footer>
    </div>
  );
}
