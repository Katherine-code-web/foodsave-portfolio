import { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ScatterChart, Scatter, ZAxis, Legend } from "recharts";

// ══════════════════════════════════════════════
// REAL KAGGLE DATA (1,782 events analyzed)
// ══════════════════════════════════════════════
const DATA = {
  overview: { events: 1782, totalWaste: 50852, totalCost: 177982, avgRate: 6.9, co2: 193238, avgGuests: 318 },

  byFoodType: [
    { name: "Meat", waste: 12540, rate: 6.8, cost: 43890, events: 437 },
    { name: "Baked Goods", waste: 12072, rate: 6.9, cost: 42252, events: 419 },
    { name: "Dairy", waste: 10779, rate: 6.8, cost: 37727, events: 387 },
    { name: "Fruits", waste: 9667, rate: 7.0, cost: 33835, events: 328 },
    { name: "Vegetables", waste: 5794, rate: 6.7, cost: 20279, events: 211 },
  ],

  byEventType: [
    { name: "Wedding", rate: 6.9, cost: 44765, events: 438, guests: 321 },
    { name: "Social", rate: 6.9, cost: 45640, events: 461, guests: 314 },
    { name: "Corporate", rate: 6.8, cost: 51314, events: 515, guests: 315 },
    { name: "Birthday", rate: 6.8, cost: 36264, events: 368, guests: 322 },
  ],

  byPriceTier: [
    { name: "High", rate: 8.8, waste: 38.8, cost: 91641, events: 674 },
    { name: "Moderate", rate: 5.8, waste: 22.4, cost: 52651, events: 673 },
    { name: "Low", rate: 5.4, waste: 22.1, cost: 33691, events: 435 },
  ],

  byPrepMethod: [
    { name: "Sit-down Dinner", rate: 7.5, perGuest: 0.10, cost: 90297, events: 781 },
    { name: "Buffet", rate: 7.0, perGuest: 0.09, cost: 30846, events: 299 },
    { name: "Finger Food", rate: 6.0, perGuest: 0.08, cost: 56840, events: 702 },
  ],

  byStorage: [
    { name: "Refrigerated", rate: 6.9, cost: 63354, events: 625 },
    { name: "Room Temp", rate: 6.8, cost: 114629, events: 1157 },
  ],

  bySeason: [
    { name: "Summer", rate: 7.0, waste: 29.2, cost: 53855, events: 527 },
    { name: "Winter", rate: 6.8, waste: 28.5, cost: 62955, events: 632 },
    { name: "All Seasons", rate: 6.7, waste: 28.1, cost: 61173, events: 623 },
  ],

  byLocation: [
    { name: "Urban", rate: 6.9, cost: 58041, events: 564, guests: 324 },
    { name: "Suburban", rate: 6.9, cost: 82663, events: 821, guests: 317 },
    { name: "Rural", rate: 6.7, cost: 37279, events: 397, guests: 311 },
  ],

  crossFoodPrep: [
    { food: "Fruits", buffet: 7.4, finger: 6.2, sitdown: 7.7 },
    { food: "Baked Goods", buffet: 6.9, finger: 6.0, sitdown: 7.7 },
    { food: "Dairy", buffet: 7.0, finger: 6.0, sitdown: 7.5 },
    { food: "Meat", buffet: 6.8, finger: 6.0, sitdown: 7.5 },
    { food: "Vegetables", buffet: 6.9, finger: 5.7, sitdown: 7.4 },
  ],
};

// ══════════════════════════════════════════════
// CUSTOM TOOLTIP
// ══════════════════════════════════════════════
const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "rgba(8,12,21,0.96)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "10px 14px", fontSize: 12, backdropFilter: "blur(16px)", boxShadow: "0 12px 40px rgba(0,0,0,0.5)" }}>
      <p style={{ fontWeight: 700, color: "#f1f5f9", margin: "0 0 6px" }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ margin: "2px 0", color: "#94a3b8", display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: p.color, display: "inline-block" }} />
          {p.name}: <span style={{ color: "#fff", fontWeight: 600 }}>{typeof p.value === "number" && p.value > 1000 ? `$${p.value.toLocaleString()}` : p.value}{typeof p.value === "number" && p.value < 20 ? "%" : ""}</span>
        </p>
      ))}
    </div>
  );
};

// ══════════════════════════════════════════════
// SECTION WRAPPER
// ══════════════════════════════════════════════
const Card = ({ children, span = 1, style = {} }) => (
  <div style={{
    gridColumn: `span ${span}`, background: "rgba(255,255,255,0.018)",
    border: "1px solid rgba(255,255,255,0.05)", borderRadius: 16,
    padding: "20px 22px", position: "relative", overflow: "hidden",
    transition: "border-color 0.3s, box-shadow 0.3s", ...style,
  }}
    onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.boxShadow = "0 4px 30px rgba(0,0,0,0.2)"; }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)"; e.currentTarget.style.boxShadow = "none"; }}
  >{children}</div>
);

const SectionTitle = ({ icon, text, sub }) => (
  <div style={{ marginBottom: 14 }}>
    <p style={{ fontSize: 13, fontWeight: 700, color: "#7c8ba5", margin: 0, letterSpacing: "0.06em", textTransform: "uppercase" }}>
      {icon} {text}
    </p>
    {sub && <p style={{ fontSize: 11, color: "#4a5568", margin: "4px 0 0", fontStyle: "italic" }}>{sub}</p>}
  </div>
);

// ══════════════════════════════════════════════
// MAIN DASHBOARD
// ══════════════════════════════════════════════
export default function FoodSaveDashboard() {
  const [hoveredInsight, setHoveredInsight] = useState(null);

  const C = {
    bg: "#080C16", green: "#3EBD7A", red: "#E05555", orange: "#E8A63A",
    blue: "#4E8FD9", purple: "#9B7FCC", teal: "#52BFB8", peach: "#E08A62",
    muted: "#64748B", text: "#E2E8F0",
  };
  const pal = [C.green, C.red, C.blue, C.orange, C.purple, C.teal, C.peach];

  const kpis = [
    { label: "TOTAL EVENTS", value: "1,782", icon: "📋", color: C.blue },
    { label: "FOOD WASTED", value: "50,852", unit: "units", icon: "🗑️", color: C.red },
    { label: "EST. LOSS", value: "$177,982", icon: "💵", color: C.orange },
    { label: "AVG WASTE RATE", value: "6.9%", icon: "📊", color: C.purple },
    { label: "CO₂ IMPACT", value: "193,238", unit: "units", icon: "🌍", color: C.green },
  ];

  const insights = [
    { id: 1, icon: "💰", title: "#1 Price Tier = Biggest Factor", body: "High-end restaurants waste 8.8% vs Low 5.4% — a 63% gap. Your best customers are premium restaurants.", color: C.red },
    { id: 2, icon: "🍽️", title: "#2 Sit-down Wastes 25% More", body: "Sit-down dinner (7.5%) vs Finger food (6.0%). Fixed portions don't match individual appetites.", color: C.orange },
    { id: 3, icon: "🔄", title: "#3 Waste Is Systemic", body: "All food types cluster at 6.7–7.0%. The problem isn't WHAT you serve — it's HOW you manage it.", color: C.blue },
  ];

  return (
    <div style={{
      minHeight: "100vh", background: `linear-gradient(170deg, ${C.bg} 0%, #0D1320 40%, #091018 100%)`,
      fontFamily: "'Outfit', 'DM Sans', -apple-system, sans-serif",
      color: C.text, padding: 0, margin: 0,
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />

      {/* Noise */}
      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, opacity: 0.35,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.7' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E")` }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 1380, margin: "0 auto", padding: "28px 28px 40px" }}>

        {/* ── HEADER ── */}
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 4 }}>
              <div style={{ width: 40, height: 40, borderRadius: 11, background: `linear-gradient(135deg, ${C.green}, #2A9D5C)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 19, boxShadow: `0 6px 20px rgba(62,189,122,0.3)` }}>🌿</div>
              <h1 style={{ fontSize: 23, fontWeight: 800, margin: 0, background: `linear-gradient(135deg, #f8fafc, #8899aa)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: "-0.03em" }}>FoodSave Analytics</h1>
              <span style={{ fontSize: 9, fontWeight: 700, background: "rgba(62,189,122,0.15)", color: C.green, padding: "3px 8px", borderRadius: 6, letterSpacing: "0.08em" }}>REAL DATA</span>
            </div>
            <p style={{ color: "#3e4a5e", fontSize: 12.5, margin: 0, paddingLeft: 52, fontWeight: 500 }}>
              Kaggle Restaurant Dataset ・ 1,782 Events Analyzed ・ 5 Food Types ・ 4 Event Types
            </p>
          </div>
        </header>

        {/* ── KPI ROW ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 20 }}>
          {kpis.map((k, i) => (
            <div key={i} style={{
              background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)",
              borderRadius: 14, padding: "16px 18px", position: "relative", overflow: "hidden",
              transition: "all 0.25s",
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = k.color + "40"; e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.05)"; e.currentTarget.style.transform = "none"; }}
            >
              <div style={{ position: "absolute", top: -25, right: -25, width: 80, height: 80, borderRadius: "50%", background: k.color, opacity: 0.04, filter: "blur(20px)" }} />
              <p style={{ fontSize: 10, color: C.muted, margin: "0 0 6px", fontWeight: 600, letterSpacing: "0.08em" }}>{k.label}</p>
              <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
                <span style={{ fontSize: 24, fontWeight: 800, color: "#f8fafc", letterSpacing: "-0.02em" }}>{k.value}</span>
                {k.unit && <span style={{ fontSize: 11, color: C.muted, fontWeight: 500 }}>{k.unit}</span>}
              </div>
            </div>
          ))}
        </div>

        {/* ── TOP 3 INSIGHTS ── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
          {insights.map((ins) => (
            <div key={ins.id} style={{
              background: `${ins.color}08`, border: `1px solid ${ins.color}18`,
              borderLeft: `3px solid ${ins.color}`, borderRadius: 12, padding: "14px 16px",
              cursor: "default", transition: "all 0.25s",
            }}
              onMouseEnter={e => { e.currentTarget.style.background = `${ins.color}12`; setHoveredInsight(ins.id); }}
              onMouseLeave={e => { e.currentTarget.style.background = `${ins.color}08`; setHoveredInsight(null); }}
            >
              <p style={{ fontSize: 13, fontWeight: 700, color: ins.color, margin: "0 0 5px" }}>{ins.icon} {ins.title}</p>
              <p style={{ fontSize: 12, color: "#8899aa", margin: 0, lineHeight: 1.5 }}>{ins.body}</p>
            </div>
          ))}
        </div>

        {/* ── CHARTS GRID ── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>

          {/* Chart 1: Price Tier — THE Key Finding */}
          <Card span={1}>
            <SectionTitle icon="💰" text="Waste Rate by Price Tier" sub="Finding #1 — The biggest factor driving waste" />
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={DATA.byPriceTier} barCategoryGap="28%">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="name" tick={{ fill: C.muted, fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#3e4a5e", fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 10]} unit="%" />
                <Tooltip content={<Tip />} />
                <Bar dataKey="rate" name="Waste Rate" radius={[6, 6, 0, 0]}>
                  {DATA.byPriceTier.map((d, i) => (
                    <Cell key={i} fill={i === 0 ? C.red : i === 1 ? C.orange : C.green} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 6 }}>
              <span style={{ fontSize: 11, color: C.red, fontWeight: 700 }}>High: 8.8%</span>
              <span style={{ fontSize: 11, color: "#3e4a5e" }}>vs</span>
              <span style={{ fontSize: 11, color: C.green, fontWeight: 700 }}>Low: 5.4%</span>
              <span style={{ fontSize: 11, color: C.muted }}>= 63% gap</span>
            </div>
          </Card>

          {/* Chart 2: Prep Method */}
          <Card span={1}>
            <SectionTitle icon="🍽️" text="Waste by Prep Method" sub="Finding #2 — How you serve matters more than what" />
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={DATA.byPrepMethod} layout="vertical" barCategoryGap="24%">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis type="number" tick={{ fill: "#3e4a5e", fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 8.5]} unit="%" />
                <YAxis type="category" dataKey="name" tick={{ fill: C.muted, fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} width={110} />
                <Tooltip content={<Tip />} />
                <Bar dataKey="rate" name="Waste Rate" radius={[0, 6, 6, 0]}>
                  <Cell fill={C.red} />
                  <Cell fill={C.orange} />
                  <Cell fill={C.green} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div style={{ marginTop: 6, padding: "8px 10px", borderRadius: 8, background: "rgba(224,85,85,0.06)", borderLeft: `2px solid ${C.red}` }}>
              <p style={{ fontSize: 11, color: "#8899aa", margin: 0 }}>💡 Sit-down dinner wastes <span style={{ color: C.red, fontWeight: 700 }}>25% more</span> than finger food across all food types</p>
            </div>
          </Card>

          {/* Chart 3: Food Type Donut */}
          <Card span={1}>
            <SectionTitle icon="🥩" text="Waste by Food Type" sub="Finding #3 — All types cluster at 6.7-7.0% (systemic)" />
            <div style={{ display: "flex", alignItems: "center" }}>
              <ResponsiveContainer width="50%" height={250}>
                <PieChart>
                  <Pie data={DATA.byFoodType} dataKey="waste" innerRadius={52} outerRadius={88} paddingAngle={3} stroke="none">
                    {DATA.byFoodType.map((_, i) => <Cell key={i} fill={pal[i]} />)}
                  </Pie>
                  <Tooltip content={<Tip />} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1, paddingLeft: 4 }}>
                {DATA.byFoodType.map((d, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 10 }}>
                    <span style={{ width: 9, height: 9, borderRadius: 3, background: pal[i], flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span style={{ fontSize: 12, color: "#b0bec5", fontWeight: 500 }}>{d.name}</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: "#f1f5f9" }}>{d.rate}%</span>
                      </div>
                      <div style={{ height: 3, background: "rgba(255,255,255,0.05)", borderRadius: 2, marginTop: 3 }}>
                        <div style={{ height: "100%", width: `${(d.rate / 7.5) * 100}%`, background: pal[i], borderRadius: 2 }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Chart 4: Cross Analysis — Food × Prep (Grouped Bar) */}
          <Card span={2}>
            <SectionTitle icon="🔬" text="Cross Analysis: Food Type × Preparation Method" sub="Sit-down dinner is consistently worst across ALL food types" />
            <ResponsiveContainer width="100%" height={270}>
              <BarChart data={DATA.crossFoodPrep} barCategoryGap="20%" barGap={3}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="food" tick={{ fill: C.muted, fontSize: 11, fontWeight: 500 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#3e4a5e", fontSize: 11 }} axisLine={false} tickLine={false} domain={[4, 8.5]} unit="%" />
                <Tooltip content={<Tip />} />
                <Legend wrapperStyle={{ fontSize: 11, color: C.muted, paddingTop: 8 }} />
                <Bar dataKey="sitdown" name="Sit-down" fill={C.red} radius={[4, 4, 0, 0]} />
                <Bar dataKey="buffet" name="Buffet" fill={C.orange} radius={[4, 4, 0, 0]} />
                <Bar dataKey="finger" name="Finger Food" fill={C.green} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Chart 5: Season */}
          <Card span={1}>
            <SectionTitle icon="🌡️" text="Seasonal Patterns" sub="Summer slightly worse due to spoilage" />
            <ResponsiveContainer width="100%" height={270}>
              <BarChart data={DATA.bySeason} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="name" tick={{ fill: C.muted, fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#3e4a5e", fontSize: 11 }} axisLine={false} tickLine={false} domain={[6, 7.5]} unit="%" />
                <Tooltip content={<Tip />} />
                <Bar dataKey="rate" name="Waste Rate" radius={[6, 6, 0, 0]}>
                  <Cell fill={C.red} />
                  <Cell fill={C.blue} />
                  <Cell fill={C.teal} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Chart 6: Event Type */}
          <Card span={1}>
            <SectionTitle icon="🎉" text="Event Type Comparison" sub="Almost no difference — waste is systemic" />
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={DATA.byEventType} barCategoryGap="22%">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="name" tick={{ fill: C.muted, fontSize: 11, fontWeight: 500 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#3e4a5e", fontSize: 11 }} axisLine={false} tickLine={false} domain={[6, 7.5]} unit="%" />
                <Tooltip content={<Tip />} />
                <Bar dataKey="rate" name="Waste Rate" fill={C.purple} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <p style={{ fontSize: 11, color: "#4a5568", margin: "8px 0 0", textAlign: "center", fontStyle: "italic" }}>
              All event types ≈ 6.8-6.9% — confirms systemic issue
            </p>
          </Card>

          {/* Chart 7: Location */}
          <Card span={1}>
            <SectionTitle icon="📍" text="Location Type" sub="Urban & Suburban waste slightly more" />
            <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingTop: 8 }}>
              {DATA.byLocation.map((d, i) => {
                const colors = [C.red, C.orange, C.green];
                const barWidth = (d.rate / 7.5) * 100;
                return (
                  <div key={i}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                      <span style={{ fontSize: 13, color: "#b0bec5", fontWeight: 600 }}>{d.name}</span>
                      <div style={{ display: "flex", gap: 12 }}>
                        <span style={{ fontSize: 12, color: colors[i], fontWeight: 700 }}>{d.rate}%</span>
                        <span style={{ fontSize: 12, color: C.muted }}>${d.cost.toLocaleString()}</span>
                        <span style={{ fontSize: 12, color: "#3e4a5e" }}>{d.events} events</span>
                      </div>
                    </div>
                    <div style={{ height: 10, background: "rgba(255,255,255,0.04)", borderRadius: 5 }}>
                      <div style={{ height: "100%", width: `${barWidth}%`, background: `linear-gradient(90deg, ${colors[i]}cc, ${colors[i]})`, borderRadius: 5, transition: "width 0.8s ease" }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 16, padding: "8px 10px", borderRadius: 8, background: "rgba(78,143,217,0.06)" }}>
              <p style={{ fontSize: 11, color: "#8899aa", margin: 0 }}>📍 Suburban has highest total cost ($82K) due to most events</p>
            </div>
          </Card>

          {/* Chart 8: Storage Impact */}
          <Card span={1}>
            <SectionTitle icon="❄️" text="Storage Conditions" sub="Refrigeration helps baked goods & dairy" />
            <div style={{ display: "flex", gap: 14, marginTop: 8 }}>
              {DATA.byStorage.map((d, i) => (
                <div key={i} style={{
                  flex: 1, padding: "16px 14px", borderRadius: 12, textAlign: "center",
                  background: i === 0 ? "rgba(78,143,217,0.06)" : "rgba(224,138,62,0.06)",
                  border: `1px solid ${i === 0 ? C.blue : C.peach}18`,
                }}>
                  <p style={{ fontSize: 28, margin: 0 }}>{i === 0 ? "❄️" : "🌡️"}</p>
                  <p style={{ fontSize: 13, fontWeight: 700, color: i === 0 ? C.blue : C.peach, margin: "6px 0 2px" }}>{d.name}</p>
                  <p style={{ fontSize: 28, fontWeight: 800, color: "#f8fafc", margin: "4px 0" }}>{d.rate}%</p>
                  <p style={{ fontSize: 11, color: C.muted, margin: 0 }}>{d.events} events</p>
                  <p style={{ fontSize: 11, color: C.muted, margin: "2px 0 0" }}>${d.cost.toLocaleString()}</p>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 12, padding: "8px 10px", borderRadius: 8, background: "rgba(78,143,217,0.06)" }}>
              <p style={{ fontSize: 11, color: "#8899aa", margin: 0 }}>❄️ Refrigeration drops Baked Goods waste from 6.9% → 5.3%</p>
            </div>
          </Card>
        </div>

        {/* ── BOTTOM: PITCH SECTION ── */}
        <div style={{
          marginTop: 20, background: "rgba(62,189,122,0.04)", border: "1px solid rgba(62,189,122,0.12)",
          borderRadius: 16, padding: "22px 26px",
        }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: C.green, margin: "0 0 12px", letterSpacing: "0.02em" }}>
            🎯 Pitch-Ready Data Points
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
            {[
              { stat: "63%", desc: "more waste at high-end restaurants vs budget — your #1 target market" },
              { stat: "25%", desc: "more waste from sit-down dinners vs finger food — actionable service change" },
              { stat: "$177K", desc: "total loss across 1,782 events = ~$100 wasted per event on average" },
            ].map((p, i) => (
              <div key={i} style={{ display: "flex", gap: 10 }}>
                <span style={{ fontSize: 24, fontWeight: 800, color: C.green, lineHeight: 1 }}>{p.stat}</span>
                <p style={{ fontSize: 12, color: "#8899aa", margin: 0, lineHeight: 1.5 }}>{p.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <footer style={{ textAlign: "center", padding: "22px 0 6px", color: "#1e2a3e", fontSize: 11, fontWeight: 500 }}>
          FoodSave Analytics ・ Built with Python + SQL + React ・ Data: Kaggle Restaurant Food Wastage Dataset (1,782 events)
        </footer>
      </div>
    </div>
  );
}
