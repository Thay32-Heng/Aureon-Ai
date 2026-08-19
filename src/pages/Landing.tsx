import { useState, useMemo } from "react";

// ─── Data ────────────────────────────────────────────────────────────────────

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    sub: "Explore the signal",
    price: { mo: 0, yr: 0 },
    trial: false,
    cta: "Get Started Free",
    hot: false,
    features: [
      "5 AI signals per day",
      "3 watchlist assets",
      "Basic market data feed",
      "Economic calendar",
      "Mobile app access",
    ],
  },
  {
    id: "trader",
    name: "Trader",
    sub: "For active participants",
    price: { mo: 29, yr: 23 },
    trial: true,
    cta: "Start Free Trial",
    hot: false,
    features: [
      "30 AI signals per day",
      "15 watchlist assets",
      "AI Analyst — 20 queries/day",
      "Signal history (30 days)",
      "Email & push alerts",
      "Multi-timeframe analysis",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    sub: "Most popular",
    price: { mo: 79, yr: 63 },
    trial: true,
    cta: "Start Free Trial",
    hot: true,
    features: [
      "Unlimited AI signals",
      "50 watchlist assets",
      "AI Analyst — unlimited",
      "Strategy backtesting lab",
      "Portfolio P&L tracking",
      "Custom alert builder",
      "Signal history (1 year)",
      "Priority support",
    ],
  },
  {
    id: "institutional",
    name: "Institutional",
    sub: "For funds & trading desks",
    price: { mo: 199, yr: 159 },
    trial: true,
    cta: "Start Free Trial",
    hot: false,
    features: [
      "Everything in Pro",
      "Full REST API access",
      "5 team seats included",
      "Model performance lab",
      "Risk attribution reports",
      "Webhook integrations",
      "Dedicated Slack channel",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    sub: "Custom scale",
    price: { mo: null, yr: null },
    trial: false,
    cta: "Contact Sales",
    hot: false,
    features: [
      "Everything in Institutional",
      "White-label deployment",
      "Custom AI model training",
      "Unlimited team seats",
      "Custom data integrations",
      "99.9% uptime SLA",
      "Dedicated success manager",
    ],
  },
];

const FEATURES = [
  {
    icon: "◆",
    color: "#5B8CFF",
    title: "Real-Time Signal Engine",
    desc: "Multi-model AI consensus generates probability-weighted signals across crypto, forex, equities, and commodities — refreshed every 60 seconds.",
  },
  {
    icon: "✦",
    color: "#A855F7",
    title: "AI Market Analyst",
    desc: "Ask anything about conditions, risk, or positioning. Aureon synthesizes live data and model outputs into plain-language answers — not summaries of summaries.",
  },
  {
    icon: "↺",
    color: "#22D3EE",
    title: "Strategy Backtesting",
    desc: "Test any signal strategy against 5 years of tick data. Walk-forward validation, drawdown curves, and Sharpe optimization included.",
  },
  {
    icon: "▤",
    color: "#16C784",
    title: "Economic Intelligence",
    desc: "High-impact event calendar with AI impact forecasts, historical precedent lookups, and asset-specific sensitivity scores before each release.",
  },
  {
    icon: "⬡",
    color: "#F5A524",
    title: "Portfolio Risk Engine",
    desc: "Real-time P&L attribution, VaR modeling, correlation matrix, and stress testing across 6 macro scenarios including CPI shocks and credit events.",
  },
  {
    icon: "◈",
    color: "#EA3943",
    title: "Model Performance Lab",
    desc: "Track signal accuracy, factor exposure, regime detection rate, and alpha generation across every Aureon AI model with full audit trails.",
  },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function Orb3D() {
  return (
    <div style={{ position: "relative", width: 500, height: 500, flexShrink: 0 }}>
      {/* Outer glow */}
      <div style={{
        position: "absolute", inset: -40, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(91,140,255,0.10) 0%, transparent 70%)",
        animation: "orb-pulse 5s ease-in-out infinite",
      }} />

      {/* Sphere body */}
      <div style={{
        position: "absolute", inset: 80, borderRadius: "50%",
        background: "radial-gradient(ellipse at 38% 32%, rgba(123,163,255,0.22) 0%, rgba(91,140,255,0.06) 45%, rgba(2,4,14,0.7) 100%)",
        border: "1px solid rgba(91,140,255,0.18)",
        boxShadow: "inset 0 0 90px rgba(91,140,255,0.06), 0 0 80px rgba(91,140,255,0.12)",
      }} />

      {/* Rings */}
      {[
        { inset: 55, rx: 78, ry: 0,  rz: 10,  dur: "7s",  color: "rgba(91,140,255,0.40)",  rev: false },
        { inset: 40, rx: 65, ry: 55, rz: 0,   dur: "11s", color: "rgba(168,85,247,0.32)",  rev: true  },
        { inset: 60, rx: 45, ry: 25, rz: 50,  dur: "15s", color: "rgba(34,211,238,0.22)",  rev: false },
      ].map((r, i) => (
        <div key={i} style={{
          position: "absolute",
          top: r.inset, bottom: r.inset, left: r.inset, right: r.inset,
          borderRadius: "50%",
          border: `1px solid ${r.color}`,
          boxShadow: `0 0 14px ${r.color}`,
          transform: `rotateX(${r.rx}deg) rotateY(${r.ry}deg) rotateZ(${r.rz}deg)`,
          animation: `${r.rev ? "ring-spin-rev" : "ring-spin"} ${r.dur} linear infinite`,
          transformStyle: "preserve-3d",
        }} />
      ))}

      {/* Orbital dots */}
      {[0, 60, 120, 180, 240, 300].map((deg, i) => (
        <div key={deg} style={{
          position: "absolute",
          left: `${50 + Math.cos((deg * Math.PI) / 180) * 43}%`,
          top: `${50 + Math.sin((deg * Math.PI) / 180) * 43}%`,
          width: i % 2 === 0 ? 7 : 5,
          height: i % 2 === 0 ? 7 : 5,
          borderRadius: "50%",
          background: i % 3 === 0 ? "#5B8CFF" : i % 3 === 1 ? "#A855F7" : "#22D3EE",
          boxShadow: `0 0 10px ${i % 3 === 0 ? "#5B8CFF" : i % 3 === 1 ? "#A855F7" : "#22D3EE"}`,
          transform: "translate(-50%,-50%)",
          animation: `orb-float ${3.5 + i * 0.4}s ease-in-out infinite`,
          animationDelay: `${i * 0.35}s`,
        }} />
      ))}

      {/* Floating data cards */}
      <div style={{
        position: "absolute", top: "10%", left: "4%",
        background: "rgba(6,10,24,0.92)", border: "1px solid rgba(91,140,255,0.22)",
        borderRadius: 12, padding: "10px 16px", backdropFilter: "blur(16px)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
        animation: "orb-float 6s ease-in-out infinite",
      }}>
        <div style={{ fontSize: 9, color: "#5B8CFF", fontFamily: "'JetBrains Mono',monospace", letterSpacing: 2, marginBottom: 3 }}>BTC/USD · 4H</div>
        <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'JetBrains Mono',monospace", color: "#F0F4FF", lineHeight: 1 }}>$112,450</div>
        <div style={{ fontSize: 10, color: "#16C784", fontFamily: "'JetBrains Mono',monospace", marginTop: 3 }}>▲ LONG · 79%</div>
      </div>

      <div style={{
        position: "absolute", bottom: "12%", right: "2%",
        background: "rgba(6,10,24,0.92)", border: "1px solid rgba(168,85,247,0.22)",
        borderRadius: 12, padding: "10px 16px", backdropFilter: "blur(16px)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
        animation: "orb-float 8s ease-in-out infinite",
        animationDelay: "1.5s",
      }}>
        <div style={{ fontSize: 9, color: "#A855F7", fontFamily: "'JetBrains Mono',monospace", letterSpacing: 2, marginBottom: 3 }}>AUREON SCORE</div>
        <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'JetBrains Mono',monospace", color: "#F0F4FF", lineHeight: 1 }}>82 / 100</div>
        <div style={{ fontSize: 10, color: "#A855F7", fontFamily: "'JetBrains Mono',monospace", marginTop: 3 }}>● Bullish Regime</div>
      </div>

      <div style={{
        position: "absolute", bottom: "32%", left: "-4%",
        background: "rgba(6,10,24,0.92)", border: "1px solid rgba(22,199,132,0.22)",
        borderRadius: 12, padding: "10px 16px", backdropFilter: "blur(16px)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
        animation: "orb-float 7s ease-in-out infinite",
        animationDelay: "3s",
      }}>
        <div style={{ fontSize: 9, color: "#16C784", fontFamily: "'JetBrains Mono',monospace", letterSpacing: 2, marginBottom: 3 }}>MODEL CONF</div>
        <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'JetBrains Mono',monospace", color: "#F0F4FF", lineHeight: 1 }}>84%</div>
        <div style={{ fontSize: 10, color: "#16C784", fontFamily: "'JetBrains Mono',monospace", marginTop: 3 }}>↑ High Confidence</div>
      </div>
    </div>
  );
}

function PlanCard({ plan, billing, onCta }: { plan: typeof PLANS[0]; billing: "mo" | "yr"; onCta: () => void }) {
  const price = plan.price[billing];
  return (
    <div
      style={{
        background: plan.hot
          ? "linear-gradient(160deg, rgba(91,140,255,0.13) 0%, rgba(124,58,237,0.07) 100%)"
          : "rgba(8,12,28,0.8)",
        border: plan.hot ? "1px solid rgba(91,140,255,0.45)" : "1px solid rgba(255,255,255,0.07)",
        borderRadius: 20, padding: "28px 22px",
        display: "flex", flexDirection: "column" as const,
        position: "relative" as const,
        boxShadow: plan.hot ? "0 0 48px rgba(91,140,255,0.10), inset 0 1px 0 rgba(255,255,255,0.05)" : "none",
        backdropFilter: "blur(14px)",
        transition: "transform 0.25s ease",
        flex: "1 1 0",
        minWidth: 0,
      }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-6px)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = ""; }}
    >
      {plan.hot && (
        <div style={{
          position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)",
          background: "linear-gradient(135deg,#5B8CFF,#7C3AED)", borderRadius: 100,
          padding: "4px 18px", fontSize: 9, fontWeight: 800, color: "#fff",
          letterSpacing: 1.5, textTransform: "uppercase" as const, whiteSpace: "nowrap",
        }}>Most Popular</div>
      )}

      {plan.trial && (
        <div style={{
          position: "absolute", top: 14, right: 14,
          background: "rgba(22,199,132,0.1)", border: "1px solid rgba(22,199,132,0.3)",
          borderRadius: 100, padding: "3px 10px",
          fontSize: 8, fontWeight: 800, color: "#16C784", letterSpacing: 1,
        }}>7-DAY TRIAL</div>
      )}

      {/* Plan name */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: plan.hot ? "#7BA3FF" : "#4A5E72", letterSpacing: 2, textTransform: "uppercase" as const, marginBottom: 3 }}>{plan.name}</div>
        <div style={{ fontSize: 11, color: "#2E3E52", marginBottom: 14 }}>{plan.sub}</div>

        {price !== null ? (
          <>
            <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
              <span style={{ fontSize: 38, fontWeight: 900, color: "#F0F4FF", letterSpacing: -1.5, fontFamily: "'JetBrains Mono',monospace", lineHeight: 1 }}>
                ${price}
              </span>
              {price > 0 && <span style={{ fontSize: 12, color: "#2E3E52" }}>/mo</span>}
              {price === 0 && <span style={{ fontSize: 13, color: "#2E3E52", marginLeft: 4 }}>free forever</span>}
            </div>
            {billing === "yr" && price > 0 && (
              <div style={{ fontSize: 10, color: "#16C784", marginTop: 4, fontFamily: "'JetBrains Mono',monospace" }}>
                ${plan.price.mo! * 12}/yr → billed as ${price * 12}/yr
              </div>
            )}
          </>
        ) : (
          <div style={{ fontSize: 32, fontWeight: 900, color: "#F0F4FF", letterSpacing: -1 }}>Custom</div>
        )}
      </div>

      {/* CTA */}
      <button onClick={onCta} style={{
        width: "100%", padding: "11px 0", borderRadius: 11, border: "none",
        background: plan.hot ? "linear-gradient(135deg,#5B8CFF,#7C3AED)" : "rgba(255,255,255,0.055)",
        color: plan.hot ? "#fff" : "#9AAAB8",
        fontSize: 13, fontWeight: 700, cursor: "pointer", marginBottom: 24,
        boxShadow: plan.hot ? "0 0 24px rgba(91,140,255,0.4)" : "none",
        outline: "none",
        transition: "opacity 0.2s",
        ...(plan.id === "enterprise" ? { border: "1px solid rgba(255,255,255,0.12)", background: "transparent" } : {}),
      }}
        onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.82"; }}
        onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; }}
      >
        {plan.cta}
      </button>

      {/* Features */}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 9, fontWeight: 700, color: "#2E3E52", letterSpacing: 2, textTransform: "uppercase" as const, marginBottom: 12 }}>Includes</div>
        <div style={{ display: "flex", flexDirection: "column" as const, gap: 9 }}>
          {plan.features.map((f) => (
            <div key={f} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
              <span style={{ color: plan.hot ? "#5B8CFF" : "#16C784", fontSize: 10, marginTop: 1, flexShrink: 0, fontWeight: 700 }}>✓</span>
              <span style={{ fontSize: 12, color: "#7A8CA0", lineHeight: 1.45 }}>{f}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function Landing({ onEnterApp }: { onEnterApp: () => void }) {
  const [billing, setBilling] = useState<"mo" | "yr">("mo");

  const particles = useMemo(() =>
    Array.from({ length: 24 }, (_, i) => ({
      x: (Math.sin(i * 2.39996) * 0.5 + 0.5) * 100,
      y: (Math.cos(i * 1.73205) * 0.5 + 0.5) * 100,
      size: 1.5 + (i % 3) * 0.7,
      delay: (i * 0.38) % 4,
      dur: 3.2 + (i % 5) * 0.9,
      opacity: 0.25 + (i % 4) * 0.12,
      color: ["#5B8CFF", "#A855F7", "#22D3EE"][i % 3],
    })), []);

  const root: React.CSSProperties = {
    fontFamily: "'Outfit', system-ui, sans-serif",
    background: "#02040E",
    color: "#F0F4FF",
    overflowX: "hidden",
    minHeight: "100vh",
  };

  return (
    <div style={root}>

      {/* ── Navbar ── */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        height: 64, padding: "0 48px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(2,4,14,0.72)", backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.055)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 9,
            background: "linear-gradient(135deg,#5B8CFF,#A855F7)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, fontWeight: 900, color: "#fff",
          }}>A</div>
          <span style={{ fontSize: 17, fontWeight: 800, letterSpacing: -0.4, color: "#F0F4FF" }}>Aureon AI</span>
        </div>

        <div style={{ display: "flex", gap: 36 }}>
          {[["Features", "#features"], ["Pricing", "#pricing"], ["Models", "#features"], ["Docs", "#pricing"]].map(([l, h]) => (
            <a key={l} href={h} style={{ fontSize: 13, fontWeight: 500, color: "#6A7A8E", textDecoration: "none", transition: "color 0.18s" }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "#D0DAE8"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "#6A7A8E"; }}>
              {l}
            </a>
          ))}
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button onClick={onEnterApp} style={{
            padding: "8px 18px", borderRadius: 9,
            border: "1px solid rgba(255,255,255,0.1)", background: "transparent",
            color: "#9AAAB8", fontSize: 13, fontWeight: 500, cursor: "pointer", transition: "all 0.18s",
          }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.055)"; e.currentTarget.style.color = "#F0F4FF"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#9AAAB8"; }}>
            Sign In
          </button>
          <button onClick={onEnterApp} style={{
            padding: "9px 20px", borderRadius: 9, border: "none",
            background: "linear-gradient(135deg,#5B8CFF,#7C3AED)", color: "#fff",
            fontSize: 13, fontWeight: 700, cursor: "pointer",
            boxShadow: "0 0 22px rgba(91,140,255,0.32)", transition: "all 0.22s",
          }}
            onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "0 0 38px rgba(91,140,255,0.58)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "0 0 22px rgba(91,140,255,0.32)"; e.currentTarget.style.transform = ""; }}>
            Open Platform
          </button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section style={{
        minHeight: "100vh", display: "flex", alignItems: "center",
        padding: "80px 0 0", position: "relative", overflow: "hidden",
      }}>
        {/* Animated grid */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          backgroundImage: "linear-gradient(rgba(91,140,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(91,140,255,0.035) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          animation: "grid-move 10s linear infinite",
          maskImage: "radial-gradient(ellipse 85% 75% at 50% 50%, black 30%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 85% 75% at 50% 50%, black 30%, transparent 100%)",
        }} />

        {/* Ambient orbs */}
        {[
          { x: 28, y: 30, size: 440, c: "rgba(91,140,255,0.13)", delay: 0, dur: 7 },
          { x: 72, y: 60, size: 360, c: "rgba(168,85,247,0.10)", delay: 2, dur: 9 },
          { x: 52, y: 80, size: 280, c: "rgba(34,211,238,0.07)", delay: 4, dur: 11 },
        ].map((o, i) => (
          <div key={i} style={{
            position: "absolute",
            left: `${o.x}%`, top: `${o.y}%`,
            width: o.size, height: o.size,
            background: `radial-gradient(circle, ${o.c} 0%, transparent 70%)`,
            transform: "translate(-50%,-50%)", borderRadius: "50%", pointerEvents: "none",
            animation: `orb-float ${o.dur}s ease-in-out infinite, orb-pulse ${o.dur - 2}s ease-in-out infinite`,
            animationDelay: `${o.delay}s`,
          }} />
        ))}

        {/* Particles */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          {particles.map((p, i) => (
            <div key={i} style={{
              position: "absolute", left: `${p.x}%`, top: `${p.y}%`,
              width: p.size, height: p.size, borderRadius: "50%",
              background: p.color, opacity: p.opacity,
              animation: `particle-drift ${p.dur}s ease-in-out infinite`,
              animationDelay: `${p.delay}s`,
            }} />
          ))}
        </div>

        {/* Content row */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          width: "100%", maxWidth: 1280, margin: "0 auto", padding: "0 64px",
          position: "relative", zIndex: 2, gap: 48,
        }}>
          {/* Left: copy */}
          <div style={{ flex: "0 0 560px" }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              padding: "6px 16px", borderRadius: 100,
              border: "1px solid rgba(91,140,255,0.22)",
              background: "rgba(91,140,255,0.06)", marginBottom: 32,
            }}>
              <span style={{
                width: 6, height: 6, borderRadius: "50%", background: "#16C784",
                boxShadow: "0 0 8px #16C784", display: "inline-block",
                animation: "orb-pulse 2s ease-in-out infinite",
              }} />
              <span style={{ fontSize: 11, fontWeight: 700, color: "#7BA3FF", letterSpacing: 2, textTransform: "uppercase" }}>
                Now Live — Aureon AI v3.2
              </span>
            </div>

            <h1 style={{
              fontSize: 74, fontWeight: 900, lineHeight: 1.0, letterSpacing: -3,
              marginBottom: 24, color: "#F0F4FF", margin: "0 0 24px",
            }}>
              The AI Edge.{" "}
              <span style={{
                background: "linear-gradient(135deg, #7BA3FF 0%, #A855F7 52%, #22D3EE 100%)",
                backgroundClip: "text", WebkitBackgroundClip: "text", color: "transparent",
                backgroundSize: "200% 200%", animation: "text-shimmer 5s ease infinite",
                display: "inline-block",
              }}>
                Institutionalized.
              </span>
            </h1>

            <p style={{
              fontSize: 17, lineHeight: 1.72, color: "#6A7A8E",
              marginBottom: 40, maxWidth: 520, fontWeight: 400, margin: "0 0 40px",
            }}>
              Probability-weighted signals. Multi-model AI consensus. Real-time risk intelligence. Built for market participants who act on conviction, not noise.
            </p>

            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 48 }}>
              <button onClick={onEnterApp} style={{
                padding: "15px 34px", borderRadius: 13, border: "none",
                background: "linear-gradient(135deg,#5B8CFF,#7C3AED)", color: "#fff",
                fontSize: 15, fontWeight: 800, cursor: "pointer",
                boxShadow: "0 0 36px rgba(91,140,255,0.42)", transition: "all 0.24s",
                letterSpacing: -0.3,
              }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 0 56px rgba(91,140,255,0.64)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 0 36px rgba(91,140,255,0.42)"; }}>
                Start 7-Day Free Trial →
              </button>
              <button onClick={onEnterApp} style={{
                padding: "15px 30px", borderRadius: 13,
                border: "1px solid rgba(255,255,255,0.11)", background: "rgba(255,255,255,0.04)",
                color: "#9AAAB8", fontSize: 15, fontWeight: 600, cursor: "pointer", transition: "all 0.22s",
                backdropFilter: "blur(8px)",
              }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.color = "#F0F4FF"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.22)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "#9AAAB8"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.11)"; }}>
                View Live Demo
              </button>
            </div>

            <div style={{ display: "flex", gap: 36 }}>
              {[["12,400+", "Active Traders"], ["94.2%", "Signal Accuracy"], ["< 200ms", "Latency"]].map(([n, l]) => (
                <div key={l}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: "#F0F4FF", fontFamily: "'JetBrains Mono',monospace", letterSpacing: -0.5, marginBottom: 2 }}>{n}</div>
                  <div style={{ fontSize: 11, color: "#3A4E62", fontWeight: 500 }}>{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: 3D sphere */}
          <div style={{ flex: "0 0 auto" }}>
            <Orb3D />
          </div>
        </div>
      </section>

      {/* ── Stats band ── */}
      <div style={{
        borderTop: "1px solid rgba(255,255,255,0.055)",
        borderBottom: "1px solid rgba(255,255,255,0.055)",
        background: "rgba(6,10,22,0.85)", backdropFilter: "blur(12px)",
      }}>
        <div style={{
          maxWidth: 1200, margin: "0 auto", padding: "30px 64px",
          display: "grid", gridTemplateColumns: "repeat(4,1fr)",
        }}>
          {[
            { v: "$4.2B+", l: "Portfolio Value Tracked", c: "#5B8CFF" },
            { v: "38M+", l: "Signals Generated",         c: "#A855F7" },
            { v: "127",   l: "Assets Covered",           c: "#22D3EE" },
            { v: "99.97%",l: "Platform Uptime",          c: "#16C784" },
          ].map((s, i) => (
            <div key={s.l} style={{ padding: "0 28px", borderRight: i < 3 ? "1px solid rgba(255,255,255,0.055)" : "none", textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: s.c, fontFamily: "'JetBrains Mono',monospace", letterSpacing: -0.5, marginBottom: 4 }}>{s.v}</div>
              <div style={{ fontSize: 11, color: "#3A4E62", fontWeight: 500 }}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Features ── */}
      <section id="features" style={{ padding: "100px 64px", maxWidth: 1280, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 60 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#5B8CFF", letterSpacing: 3.5, textTransform: "uppercase", marginBottom: 14 }}>Platform Intelligence</div>
          <h2 style={{ fontSize: 50, fontWeight: 900, letterSpacing: -2, lineHeight: 1.06, color: "#F0F4FF", marginBottom: 14 }}>Every edge. One platform.</h2>
          <p style={{ fontSize: 16, color: "#4A5E72", maxWidth: 460, margin: "0 auto", lineHeight: 1.72 }}>Aureon combines institutional-grade AI models with real-time market intelligence — built for precision, not noise.</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 18 }}>
          {FEATURES.map((f) => (
            <div key={f.title} style={{
              background: "rgba(10,14,30,0.72)", border: "1px solid rgba(255,255,255,0.065)",
              borderRadius: 18, padding: "28px 26px", backdropFilter: "blur(12px)",
              transition: "all 0.28s ease", cursor: "default",
            }}
              onMouseEnter={(e) => { const el = e.currentTarget; el.style.borderColor = `${f.color}44`; el.style.background = "rgba(14,20,42,0.92)"; el.style.transform = "translateY(-4px)"; el.style.boxShadow = `0 24px 64px ${f.color}0F`; }}
              onMouseLeave={(e) => { const el = e.currentTarget; el.style.borderColor = "rgba(255,255,255,0.065)"; el.style.background = "rgba(10,14,30,0.72)"; el.style.transform = ""; el.style.boxShadow = ""; }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12, marginBottom: 18,
                background: `${f.color}1A`, border: `1px solid ${f.color}44`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 20, color: f.color,
              }}>{f.icon}</div>
              <h3 style={{ fontSize: 16, fontWeight: 800, color: "#EEF2FA", marginBottom: 10, letterSpacing: -0.4 }}>{f.title}</h3>
              <p style={{ fontSize: 13, color: "#4A5E72", lineHeight: 1.72, margin: 0 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" style={{ padding: "100px 40px", background: "rgba(3,6,18,0.9)" }}>
        <div style={{ maxWidth: 1340, margin: "0 auto" }}>

          {/* Trial pill */}
          <div style={{ textAlign: "center", marginBottom: 14 }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 10,
              padding: "10px 26px", borderRadius: 100,
              background: "rgba(22,199,132,0.07)", border: "1px solid rgba(22,199,132,0.22)",
              marginBottom: 32,
            }}>
              <span style={{ fontSize: 15 }}>🎁</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#16C784" }}>
                7-day free trial included on all paid plans — no credit card required
              </span>
            </div>
          </div>

          <div style={{ textAlign: "center", marginBottom: 44 }}>
            <h2 style={{ fontSize: 50, fontWeight: 900, letterSpacing: -2, color: "#F0F4FF", marginBottom: 12, lineHeight: 1.06 }}>Invest in your edge</h2>
            <p style={{ fontSize: 16, color: "#4A5E72", marginBottom: 28 }}>Scale from exploring to institutional-grade intelligence.</p>

            {/* Billing toggle */}
            <div style={{
              display: "inline-flex", background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: 4,
            }}>
              {([["mo", "Monthly"], ["yr", "Annual — save 20%"]] as const).map(([k, lbl]) => (
                <button key={k} onClick={() => setBilling(k)} style={{
                  padding: "8px 22px", borderRadius: 9, border: "none",
                  fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
                  background: billing === k ? "linear-gradient(135deg,#5B8CFF,#7C3AED)" : "transparent",
                  color: billing === k ? "#fff" : "#4A5E72",
                }}>{lbl}</button>
              ))}
            </div>
          </div>

          {/* Cards — 5 across */}
          <div style={{ display: "flex", gap: 14, alignItems: "stretch" }}>
            {PLANS.map((plan) => (
              <PlanCard key={plan.id} plan={plan} billing={billing} onCta={onEnterApp} />
            ))}
          </div>

          <p style={{ textAlign: "center", marginTop: 30, fontSize: 12, color: "#2A3A4E" }}>
            All plans include SSL encryption, GDPR compliance, and 24/7 infrastructure monitoring. Cancel anytime.
          </p>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section style={{ padding: "110px 64px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 65% 55% at 50% 50%, rgba(91,140,255,0.07) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#5B8CFF", letterSpacing: 3.5, textTransform: "uppercase", marginBottom: 18 }}>Get started today</div>
          <h2 style={{ fontSize: 60, fontWeight: 900, letterSpacing: -2.5, color: "#F0F4FF", lineHeight: 1.04, marginBottom: 18 }}>
            Trade with{" "}
            <span style={{
              background: "linear-gradient(135deg,#7BA3FF,#A855F7)",
              backgroundClip: "text", WebkitBackgroundClip: "text", color: "transparent",
            }}>conviction.</span>
          </h2>
          <p style={{ fontSize: 17, color: "#4A5E72", marginBottom: 44, lineHeight: 1.7 }}>
            7-day free trial on all paid plans. No credit card required. Cancel anytime.
          </p>
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={onEnterApp} style={{
              padding: "16px 42px", borderRadius: 14, border: "none",
              background: "linear-gradient(135deg,#5B8CFF,#7C3AED)", color: "#fff",
              fontSize: 16, fontWeight: 800, cursor: "pointer",
              boxShadow: "0 0 44px rgba(91,140,255,0.42)", transition: "all 0.26s",
              letterSpacing: -0.3,
            }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 0 70px rgba(91,140,255,0.62)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 0 44px rgba(91,140,255,0.42)"; }}>
              Start 7-Day Free Trial →
            </button>
            <button onClick={onEnterApp} style={{
              padding: "16px 32px", borderRadius: 14,
              border: "1px solid rgba(255,255,255,0.11)", background: "rgba(255,255,255,0.04)",
              color: "#9AAAB8", fontSize: 16, fontWeight: 600, cursor: "pointer", transition: "all 0.22s",
            }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.color = "#F0F4FF"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "#9AAAB8"; }}>
              Contact Sales
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{
        borderTop: "1px solid rgba(255,255,255,0.055)",
        padding: "36px 64px",
        display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 20,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 26, height: 26, borderRadius: 7, background: "linear-gradient(135deg,#5B8CFF,#A855F7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 900, color: "#fff" }}>A</div>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#3A4A5E" }}>Aureon AI</span>
          <span style={{ fontSize: 11, color: "#202E3E", marginLeft: 8 }}>© 2026</span>
        </div>
        <div style={{ display: "flex", gap: 24 }}>
          {["Privacy", "Terms", "Security", "API Docs", "Status"].map((l) => (
            <a key={l} href="#" style={{ fontSize: 12, color: "#2A3A4E", textDecoration: "none", transition: "color 0.18s" }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "#6A7A8E"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "#2A3A4E"; }}>
              {l}
            </a>
          ))}
        </div>
        <div style={{ fontSize: 11, color: "#1E2C3A" }}>AI outputs are analytical estimates, not financial advice.</div>
      </footer>
    </div>
  );
}
