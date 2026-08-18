import React, { useState, useMemo } from "react";
import {
  LineChart, BarChart, Line, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, Cell,
} from "recharts";

// ─── Types ────────────────────────────────────────────────────────────────────

type ModelStatus = "active" | "degraded" | "retraining" | "offline";
type TabId = "overview" | "performance" | "versions" | "training" | "logs";

interface ModelDef {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  purpose: string;
  architecture: string;
  version: string;
  status: ModelStatus;
  accuracy: number;
  latencyMs: number;
  p99LatencyMs: number;
  gpuMemoryGb: number | null;
  gpuType: string | null;
  updatedAt: string;
  trainedThrough: string;
  dailyInferences: number;
  errorRate: number;
  uptime: number;
  parameters: string;
  quantization: string | null;
  trainingDataSize: string;
  trainingAssets: number;
  description: string;
  capabilities: string[];
  ensembleWeight: number;
  frameworks: string[];
  endpoint: string;
}

// ─── Model definitions ────────────────────────────────────────────────────────

const MODELS: ModelDef[] = [
  {
    id: "chronos",
    name: "Chronos Forecasting",
    shortName: "Chronos",
    icon: "◎",
    purpose: "Time-series price forecasting",
    architecture: "Transformer (T5-based)",
    version: "v2.1",
    status: "active",
    accuracy: 64.8,
    latencyMs: 180,
    p99LatencyMs: 340,
    gpuMemoryGb: 4.2,
    gpuType: "NVIDIA A100 40GB",
    updatedAt: "Aug 10, 2026",
    trainedThrough: "Jul 31, 2026",
    dailyInferences: 18420,
    errorRate: 0.12,
    uptime: 99.87,
    parameters: "710M",
    quantization: null,
    trainingDataSize: "12.4M OHLCV bars",
    trainingAssets: 47,
    description: "Chronos is a pretrained time-series forecasting model based on the T5 transformer architecture. It generates probabilistic forecasts for price sequences across multiple timeframes, converting OHLCV data into token sequences and predicting the distribution of future returns.",
    capabilities: ["Multi-horizon price forecasting", "Probabilistic confidence intervals", "Cross-asset generalization", "Regime-aware predictions", "4H, 1D, 1W timeframes"],
    ensembleWeight: 28,
    frameworks: ["PyTorch", "HuggingFace Transformers", "Ray Serve"],
    endpoint: "https://inference.aureon.ai/v1/chronos",
  },
  {
    id: "lgbm",
    name: "LightGBM Market Model",
    shortName: "LightGBM",
    icon: "⬡",
    purpose: "Structured market prediction",
    architecture: "Gradient Boosted Trees",
    version: "v0.8.2",
    status: "active",
    accuracy: 63.8,
    latencyMs: 28,
    p99LatencyMs: 62,
    gpuMemoryGb: null,
    gpuType: null,
    updatedAt: "Aug 14, 2026",
    trainedThrough: "Aug 12, 2026",
    dailyInferences: 22180,
    errorRate: 0.04,
    uptime: 99.97,
    parameters: "~1,200 trees",
    quantization: null,
    trainingDataSize: "200+ engineered features · 5 years",
    trainingAssets: 62,
    description: "LightGBM is a high-performance gradient boosting framework operating on 200+ hand-engineered and automated market features. It handles structured tabular data — technical indicators, macro variables, on-chain metrics, and order flow signals — and provides the fastest inference latency in the ensemble.",
    capabilities: ["200+ feature ingestion", "CPU inference (no GPU required)", "Feature importance tracking", "SHAP explainability", "Walk-forward training"],
    ensembleWeight: 22,
    frameworks: ["LightGBM", "scikit-learn", "SHAP", "FastAPI"],
    endpoint: "https://inference.aureon.ai/v1/lgbm",
  },
  {
    id: "qwen",
    name: "Qwen Financial Analyst",
    shortName: "Qwen-7B-Fin",
    icon: "✦",
    purpose: "News and financial reasoning",
    architecture: "Qwen2 7B (Quantized)",
    version: "7B-Q4_K_M",
    status: "active",
    accuracy: 58.6,
    latencyMs: 340,
    p99LatencyMs: 680,
    gpuMemoryGb: 5.8,
    gpuType: "NVIDIA A40 48GB",
    updatedAt: "Aug 05, 2026",
    trainedThrough: "Jul 15, 2026",
    dailyInferences: 9840,
    errorRate: 0.31,
    uptime: 99.52,
    parameters: "7.2B (INT4 quantized)",
    quantization: "Q4_K_M (llama.cpp)",
    trainingDataSize: "14B tokens financial corpus",
    trainingAssets: 0,
    description: "Qwen-7B fine-tuned on a proprietary 14B-token financial corpus including news articles, SEC filings, FOMC minutes, analyst reports, and earnings call transcripts. Provides semantic understanding of market-moving events and generates structured sentiment scores with reasoning chains.",
    capabilities: ["Real-time news sentiment (0.9s)", "Earnings call analysis", "Regulatory filing parsing", "Multi-language support (EN/ZH/DE/JP)", "Chain-of-thought financial reasoning"],
    ensembleWeight: 15,
    frameworks: ["llama.cpp", "LangChain", "vLLM", "Ollama"],
    endpoint: "https://inference.aureon.ai/v1/qwen",
  },
  {
    id: "regime",
    name: "Market Regime Classifier",
    shortName: "Regime Cls.",
    icon: "◈",
    purpose: "Market regime detection",
    architecture: "Random Forest + HMM",
    version: "v1.4",
    status: "degraded",
    accuracy: 71.4,
    latencyMs: 45,
    p99LatencyMs: 98,
    gpuMemoryGb: 1.1,
    gpuType: "NVIDIA T4 16GB",
    updatedAt: "Aug 08, 2026",
    trainedThrough: "Jun 30, 2026",
    dailyInferences: 14200,
    errorRate: 0.88,
    uptime: 98.41,
    parameters: "500 trees + 4-state HMM",
    quantization: null,
    trainingDataSize: "30 macro indicators · 25 years",
    trainingAssets: 18,
    description: "A two-stage classifier combining a Random Forest on 30 macro and market indicators with a Hidden Markov Model for temporal smoothing. Outputs one of 5 market regimes: Bull Trend, Bear Trend, Sideways/Ranging, High Volatility, and Risk-Off. Currently showing degraded accuracy due to an unusual market transition in Jun-Aug 2026.",
    capabilities: ["5-regime classification", "Temporal smoothing (HMM)", "Regime transition probability", "Cross-asset correlation analysis", "VIX/credit spread integration"],
    ensembleWeight: 20,
    frameworks: ["scikit-learn", "hmmlearn", "NumPy", "FastAPI"],
    endpoint: "https://inference.aureon.ai/v1/regime",
  },
];

// ─── Tab data per model ───────────────────────────────────────────────────────

// Deterministic accuracy history (30 days)
function genAccuracyHistory(baseAcc: number, modelId: string, degraded: boolean) {
  return Array.from({ length: 30 }, (_, i) => {
    const t = i / 29;
    const trend = degraded ? -t * 8 : 0;
    const wave = Math.sin(i * 1.37 + (modelId === "lgbm" ? 1 : modelId === "qwen" ? 2 : 3)) * 2.4;
    const wave2 = Math.sin(i * 3.14 + 0.8) * 1.1;
    return {
      day: `D-${29 - i}`,
      acc: parseFloat(Math.max(50, baseAcc + trend + wave + wave2).toFixed(1)),
    };
  });
}

// Deterministic latency histogram
function genLatencyDist(median: number) {
  const buckets = [
    { range: `<${Math.round(median * 0.5)}`, count: 0 },
    { range: `${Math.round(median * 0.5)}–${Math.round(median * 0.8)}`, count: 0 },
    { range: `${Math.round(median * 0.8)}–${Math.round(median)}`, count: 0 },
    { range: `${Math.round(median)}–${Math.round(median * 1.2)}`, count: 0 },
    { range: `${Math.round(median * 1.2)}–${Math.round(median * 1.5)}`, count: 0 },
    { range: `>${Math.round(median * 1.5)}`, count: 0 },
  ];
  const counts = [820, 2140, 4380, 3210, 1640, 490];
  return buckets.map((b, i) => ({ ...b, count: counts[i] }));
}

// Training loss data
function genTrainingLoss(modelId: string) {
  const n = 40;
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const decay = Math.exp(-t * 3.2);
    const noise = Math.sin(i * 2.71 + (modelId.length)) * 0.008 * decay;
    const valDecay = Math.exp(-t * 2.6) * 1.08;
    const valNoise = Math.sin(i * 1.93 + 1.4) * 0.012 * valDecay;
    return {
      epoch: i + 1,
      train: parseFloat((0.72 * decay + 0.18 + noise).toFixed(4)),
      val:   parseFloat((0.80 * valDecay + 0.22 + valNoise).toFixed(4)),
    };
  });
}

// Version history per model
const VERSION_HISTORY: Record<string, { ver: string; date: string; changes: string; accuracy: number; deployed: boolean; stable: boolean }[]> = {
  chronos: [
    { ver: "v2.1",   date: "Aug 10, 2026", changes: "Improved cross-asset generalization; added 4W timeframe support; reduced P99 latency −22%", accuracy: 64.8, deployed: true,  stable: true  },
    { ver: "v2.0",   date: "Jun 15, 2026", changes: "Major architecture update: T5-XL backbone, probabilistic head redesign, 47 → 62 asset coverage", accuracy: 63.2, deployed: false, stable: true  },
    { ver: "v1.8.1", date: "Apr 02, 2026", changes: "Hotfix: data normalization bug in FX pairs causing NaN outputs on low-liquidity sessions", accuracy: 61.8, deployed: false, stable: true  },
    { ver: "v1.8",   date: "Feb 20, 2026", changes: "Added on-chain feature integration; retrained on 2024 ETF launch period; regime-conditional inference", accuracy: 62.4, deployed: false, stable: true  },
    { ver: "v1.5",   date: "Nov 08, 2025", changes: "Initial transformer release; replaced LSTM baseline; 2× accuracy improvement", accuracy: 58.6, deployed: false, stable: false },
  ],
  lgbm: [
    { ver: "v0.8.2", date: "Aug 14, 2026", changes: "Added 12 new order flow features; retrained weekly schedule; improved Sharpe 1.41 → 1.48", accuracy: 63.8, deployed: true,  stable: true  },
    { ver: "v0.8.1", date: "Jul 28, 2026", changes: "Bugfix: lookback window off-by-one error in volatility features; minor accuracy improvement", accuracy: 63.1, deployed: false, stable: true  },
    { ver: "v0.8",   date: "Jul 01, 2026", changes: "200-feature milestone; SHAP explainability integration; automated hyperparameter search", accuracy: 63.0, deployed: false, stable: true  },
    { ver: "v0.7.2", date: "May 12, 2026", changes: "Walk-forward retraining every 2W; macro feature expansion (30 → 48 macro indicators)", accuracy: 61.4, deployed: false, stable: true  },
  ],
  qwen: [
    { ver: "7B-Q4_K_M", date: "Aug 05, 2026", changes: "Q4_K_M quantization for 2.3× inference speedup; custom LoRA adapter for financial domain", accuracy: 58.6, deployed: true,  stable: true  },
    { ver: "7B-fp16",    date: "Jun 20, 2026", changes: "Initial production deployment; fine-tuned on 14B financial token corpus; structured output mode", accuracy: 57.2, deployed: false, stable: true  },
    { ver: "3B-pilot",   date: "Mar 10, 2026", changes: "Proof-of-concept 3B model; validated sentiment labeling pipeline", accuracy: 53.4, deployed: false, stable: false },
  ],
  regime: [
    { ver: "v1.4",   date: "Aug 08, 2026", changes: "Added HMM temporal smoother; 4-state → 5-state regime expansion; VIX integration", accuracy: 71.4, deployed: true,  stable: false },
    { ver: "v1.3.1", date: "May 24, 2026", changes: "Hotfix: regime transition logic edge case during flat VIX + rising DXY periods", accuracy: 73.2, deployed: false, stable: true  },
    { ver: "v1.3",   date: "Mar 15, 2026", changes: "Credit spread features added; EM contagion signals; expanded to 30 macro indicators", accuracy: 72.8, deployed: false, stable: true  },
    { ver: "v1.2",   date: "Jan 08, 2026", changes: "Initial regime classifier; 4 regimes; Random Forest only (no HMM)", accuracy: 68.4, deployed: false, stable: true  },
  ],
};

// Training run history
const TRAINING_RUNS: Record<string, { id: string; date: string; duration: string; epochs: number; finalLoss: number; status: "success" | "failed" | "running" }[]> = {
  chronos: [
    { id: "run-0841", date: "Aug 10, 2026 03:20", duration: "4h 12m", epochs: 80,  finalLoss: 0.2318, status: "success" },
    { id: "run-0820", date: "Jul 24, 2026 02:45", duration: "4h 38m", epochs: 80,  finalLoss: 0.2401, status: "success" },
    { id: "run-0808", date: "Jul 08, 2026 01:10", duration: "5h 02m", epochs: 80,  finalLoss: 0.2512, status: "success" },
    { id: "run-0788", date: "Jun 20, 2026 03:55", duration: "4h 48m", epochs: 80,  finalLoss: 0.2488, status: "success" },
    { id: "run-0761", date: "May 29, 2026 22:30", duration: "—",      epochs: 34,  finalLoss: 0.4210, status: "failed"  },
  ],
  lgbm: [
    { id: "run-l041", date: "Aug 14, 2026 09:15", duration: "18m",    epochs: 1200, finalLoss: 0.4812, status: "success" },
    { id: "run-l038", date: "Jul 31, 2026 09:00", duration: "16m",    epochs: 1200, finalLoss: 0.4834, status: "success" },
    { id: "run-l035", date: "Jul 17, 2026 09:10", duration: "17m",    epochs: 1200, finalLoss: 0.4868, status: "success" },
    { id: "run-l032", date: "Jul 03, 2026 09:05", duration: "15m",    epochs: 1200, finalLoss: 0.4891, status: "success" },
  ],
  qwen: [
    { id: "run-q012", date: "Aug 05, 2026 18:00", duration: "6h 24m", epochs: 3,   finalLoss: 0.8821, status: "success" },
    { id: "run-q009", date: "Jun 20, 2026 16:30", duration: "28h 12m",epochs: 12,  finalLoss: 0.9014, status: "success" },
  ],
  regime: [
    { id: "run-r024", date: "Aug 08, 2026 11:00", duration: "42m",    epochs: 500, finalLoss: 0.3112, status: "success" },
    { id: "run-r021", date: "May 24, 2026 10:45", duration: "38m",    epochs: 500, finalLoss: 0.2988, status: "success" },
    { id: "run-r018", date: "Mar 15, 2026 11:20", duration: "44m",    epochs: 500, finalLoss: 0.3084, status: "success" },
  ],
};

// Inference logs
const LOGS: Record<string, { ts: string; level: "INFO" | "WARN" | "ERROR" | "DEBUG"; message: string }[]> = {
  chronos: [
    { ts: "09:42:18.321", level: "INFO",  message: "Inference request received: asset=BTC/USD tf=4H score=82 latency=176ms" },
    { ts: "09:41:54.108", level: "INFO",  message: "Inference request received: asset=ETH/USD tf=4H score=71 latency=184ms" },
    { ts: "09:40:12.442", level: "DEBUG", message: "Cache miss: XAU/USD 1D — recomputing probabilistic forecast" },
    { ts: "09:39:58.801", level: "INFO",  message: "Model checkpoint health check passed: v2.1 ✓" },
    { ts: "09:38:44.210", level: "INFO",  message: "Inference request received: asset=XAU/USD tf=1D score=78 latency=192ms" },
    { ts: "09:38:31.001", level: "WARN",  message: "Input sequence gap detected in EUR/USD 4H data: 2026-08-18T04:00 — interpolating" },
    { ts: "09:37:18.512", level: "INFO",  message: "Batch inference: 12 assets × 3 timeframes completed in 2.14s" },
    { ts: "09:36:05.220", level: "DEBUG", message: "GPU memory usage: 4.21GB / 40GB (10.5%) — healthy" },
    { ts: "09:35:50.008", level: "INFO",  message: "Inference request received: asset=SOL/USD tf=4H score=69 latency=179ms" },
    { ts: "09:34:22.418", level: "ERROR", message: "Request timeout: WTI/USD 15m — fallback to cached forecast (age: 4m)" },
    { ts: "09:33:11.601", level: "INFO",  message: "Model warm-up complete: tokenizer + embeddings loaded" },
    { ts: "09:32:00.000", level: "INFO",  message: "Scheduled retraining check: next run in 14 days" },
  ],
  lgbm: [
    { ts: "09:42:01.012", level: "INFO",  message: "Inference: BTC/USD 4H — 214 features loaded, prediction: LONG p=0.76 latency=26ms" },
    { ts: "09:41:47.800", level: "INFO",  message: "Feature pipeline: technical=✓ macro=✓ on-chain=✓ sentiment=✓" },
    { ts: "09:40:58.312", level: "DEBUG", message: "Top features (SHAP): ema_crossover=0.142 rsi_divergence=0.118 vol_regime=0.094" },
    { ts: "09:40:31.001", level: "INFO",  message: "Weekly retraining completed: Aug 14 dataset, n=48,240 samples, loss=0.4812" },
    { ts: "09:39:22.788", level: "INFO",  message: "Inference: XAU/USD 1D — LONG p=0.71 latency=31ms" },
    { ts: "09:38:44.420", level: "INFO",  message: "Model health check: PASS — error rate 0.04% (threshold: 1.0%)" },
    { ts: "09:37:18.200", level: "DEBUG", message: "Hyperparameter monitor: learning_rate=0.042 n_estimators=1200 stable" },
    { ts: "09:36:00.010", level: "INFO",  message: "Inference: EUR/USD 4H — SHORT p=0.68 latency=28ms" },
  ],
  qwen: [
    { ts: "09:41:30.122", level: "INFO",  message: "News item processed: 'Fed Chair signals rates hold' → sentiment=BEARISH impact=HIGH confidence=0.94" },
    { ts: "09:40:58.400", level: "INFO",  message: "News item processed: 'BTC ETF inflows hit $520M' → sentiment=BULLISH impact=HIGH confidence=0.91" },
    { ts: "09:40:22.810", level: "WARN",  message: "Context length approaching limit: 3,842/4,096 tokens — truncating oldest context" },
    { ts: "09:39:44.001", level: "INFO",  message: "News item processed: 'ECB rate decision preview' → sentiment=BEARISH-EUR impact=MED confidence=0.88" },
    { ts: "09:39:01.520", level: "DEBUG", message: "Quantization layer check: Q4_K_M precision maintained — no dequant errors" },
    { ts: "09:38:20.310", level: "INFO",  message: "Batch processing: 8 news items in 2.7s avg=337ms/item" },
    { ts: "09:37:44.800", level: "ERROR", message: "Malformed JSON in structured output for Bloomberg item #4812 — retry with temperature=0.0" },
    { ts: "09:37:01.210", level: "INFO",  message: "Retry successful: structured sentiment extracted for Bloomberg #4812" },
  ],
  regime: [
    { ts: "09:42:05.810", level: "WARN",  message: "Regime confidence LOW: Bull (0.41) vs Sideways (0.38) — ambiguous market state" },
    { ts: "09:41:48.200", level: "WARN",  message: "Accuracy alert: 30D rolling accuracy 62.1% — below threshold 65.0%" },
    { ts: "09:41:00.012", level: "INFO",  message: "Current regime: Bull Trend (p=0.41) | transition prob: Bear 0.22, Sideways 0.38" },
    { ts: "09:40:18.802", level: "DEBUG", message: "HMM state update: α=[0.41,0.22,0.38,0.08,0.00] transition smoothed" },
    { ts: "09:39:44.121", level: "ERROR", message: "Drift alarm triggered: CUSUM statistic 8.42 exceeds threshold 6.0 — escalating" },
    { ts: "09:39:01.400", level: "WARN",  message: "Macro feature gap: PCE data unavailable (delay) — using last known value" },
    { ts: "09:38:22.010", level: "INFO",  message: "Regime inference: 14 assets processed, avg latency=47ms" },
    { ts: "09:37:44.800", level: "DEBUG", message: "VIX input: 16.2 | Credit spread: 310bps | DXY: 104.8 — features nominal" },
    { ts: "09:37:00.120", level: "WARN",  message: "Error rate elevated: 0.88% (baseline: 0.2%) — correlates with Jun-Aug market transition" },
  ],
};

// ─── Status config ─────────────────────────────────────────────────────────────

const statusCfg: Record<ModelStatus, { text: string; bg: string; border: string; label: string; dotColor: string; pulse: boolean }> = {
  active:     { text: "#16C784", bg: "rgba(22,199,132,0.1)",  border: "rgba(22,199,132,0.25)",  label: "Active",     dotColor: "#16C784", pulse: true  },
  degraded:   { text: "#F5A524", bg: "rgba(245,165,36,0.1)",  border: "rgba(245,165,36,0.25)",  label: "Degraded",   dotColor: "#F5A524", pulse: true  },
  retraining: { text: "#5B8CFF", bg: "rgba(91,140,255,0.1)",  border: "rgba(91,140,255,0.25)",  label: "Retraining", dotColor: "#5B8CFF", pulse: true  },
  offline:    { text: "#4B5A6B", bg: "rgba(75,90,107,0.1)",   border: "rgba(75,90,107,0.25)",   label: "Offline",    dotColor: "#4B5A6B", pulse: false },
};

const logColor = { INFO: "#8B98A9", WARN: "#F5A524", ERROR: "#EA3943", DEBUG: "#5B8CFF" };

const TABS: { id: TabId; label: string }[] = [
  { id: "overview",     label: "Overview" },
  { id: "performance",  label: "Performance" },
  { id: "versions",     label: "Versions" },
  { id: "training",     label: "Training" },
  { id: "logs",         label: "Logs" },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatPill({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[8px] uppercase tracking-widest font-semibold text-text-3">{label}</span>
      <span className="text-[12px] font-mono font-semibold" style={{ color: color ?? "#F5F7FA" }}>{value}</span>
    </div>
  );
}

// ─── Tab panels ───────────────────────────────────────────────────────────────

function OverviewTab({ m }: { m: ModelDef }) {
  const sc = statusCfg[m.status];
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-3 gap-4">
        {/* Description */}
        <div className="col-span-2">
          <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-2">About</div>
          <p className="text-[12px] text-text-2 leading-relaxed">{m.description}</p>
          <div className="mt-4">
            <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-2">Capabilities</div>
            <div className="flex flex-col gap-1.5">
              {m.capabilities.map((c) => (
                <div key={c} className="flex items-center gap-2 text-[11px] text-text-2">
                  <span className="text-bull text-[9px]">✓</span>
                  <span>{c}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* System info */}
        <div className="flex flex-col gap-3">
          <div className="bg-bg-secondary rounded-xl border border-border p-4 flex flex-col gap-3">
            <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">System Details</div>
            {[
              { label: "Architecture",    value: m.architecture },
              { label: "Parameters",      value: m.parameters },
              { label: "Quantization",    value: m.quantization ?? "None (fp32/fp16)" },
              { label: "GPU",             value: m.gpuType ?? "CPU inference" },
              { label: "GPU Memory",      value: m.gpuMemoryGb ? `${m.gpuMemoryGb} GB` : "N/A" },
              { label: "Endpoint",        value: m.endpoint.replace("https://", "") },
              { label: "Frameworks",      value: m.frameworks.join(", ") },
              { label: "Ensemble Weight", value: `${m.ensembleWeight}%` },
            ].map(({ label, value }) => (
              <div key={label} className="flex flex-col gap-0.5">
                <span className="text-[8px] uppercase tracking-widest font-medium text-text-3">{label}</span>
                <span className="text-[10px] font-mono text-text-2 break-all leading-snug">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Training data */}
      <div className="bg-bg-secondary rounded-xl border border-border p-4">
        <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">Training Data</div>
        <div className="grid grid-cols-4 gap-4">
          <StatPill label="Dataset Size"     value={m.trainingDataSize} color="#5B8CFF" />
          <StatPill label="Assets Covered"   value={m.trainingAssets > 0 ? `${m.trainingAssets} assets` : "Corpus-based"} />
          <StatPill label="Trained Through"  value={m.trainedThrough} />
          <StatPill label="Last Updated"     value={m.updatedAt} />
        </div>
      </div>

      {/* Health indicators */}
      <div>
        <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">Health Indicators</div>
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: "Uptime (30D)",        value: `${m.uptime}%`,                         color: m.uptime > 99 ? "#16C784" : "#F5A524", threshold: "> 99.5%" },
            { label: "Error Rate",          value: `${m.errorRate}%`,                       color: m.errorRate < 0.5 ? "#16C784" : "#EA3943", threshold: "< 0.5%" },
            { label: "Avg Latency",         value: `${m.latencyMs}ms`,                     color: m.latencyMs < 200 ? "#16C784" : "#F5A524", threshold: "< 500ms" },
            { label: "P99 Latency",         value: `${m.p99LatencyMs}ms`,                  color: m.p99LatencyMs < 1000 ? "#16C784" : "#F5A524", threshold: "< 1000ms" },
          ].map(({ label, value, color, threshold }) => (
            <div key={label} className="bg-bg-secondary rounded-xl border border-border p-3">
              <div className="text-[8px] uppercase tracking-widest font-medium text-text-3 mb-1.5">{label}</div>
              <div className="text-[18px] font-mono font-semibold mb-1" style={{ color }}>{value}</div>
              <div className="text-[8px] text-text-3 font-mono">Threshold: {threshold}</div>
              <div className="flex items-center gap-1 mt-1">
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
                <span className="text-[8px]" style={{ color }}>{color === "#16C784" ? "Healthy" : color === "#F5A524" ? "Warning" : "Critical"}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PerformanceTab({ m }: { m: ModelDef }) {
  const accData = useMemo(() => genAccuracyHistory(m.accuracy, m.id, m.status === "degraded"), [m.id, m.accuracy, m.status]);
  const latData = useMemo(() => genLatencyDist(m.latencyMs), [m.latencyMs]);
  const accTicks = accData.filter((_, i) => i % 7 === 0).map((d) => d.day);

  return (
    <div className="flex flex-col gap-6">
      {/* Accuracy chart */}
      <div className="bg-bg-secondary rounded-xl border border-border overflow-hidden">
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-text-1">Directional Accuracy — 30 Days</div>
            <div className="text-[9px] text-text-3 font-mono mt-0.5">Rolling daily accuracy · {m.name}</div>
          </div>
          <div className="text-[11px] font-mono font-semibold" style={{ color: m.accuracy >= 65 ? "#16C784" : m.accuracy >= 60 ? "#F5A524" : "#EA3943" }}>{m.accuracy}% avg</div>
        </div>
        <div style={{ height: 180 }}>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={accData} margin={{ top: 12, right: 20, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="day" ticks={accTicks} tick={{ fill: "#657286", fontSize: 8, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
              <YAxis domain={[50, 80]} tickFormatter={(v) => `${v}%`} tick={{ fill: "#657286", fontSize: 8, fontFamily: "monospace" }} axisLine={false} tickLine={false} width={36} />
              <Tooltip formatter={(v: number) => [`${v.toFixed(1)}%`, "Accuracy"]} contentStyle={{ background: "#0F1520", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 10 }} labelStyle={{ color: "#657286", fontSize: 9 }} />
              <ReferenceLine y={50} stroke="rgba(255,255,255,0.1)" strokeDasharray="4 4" />
              <ReferenceLine y={m.accuracy} stroke="rgba(91,140,255,0.3)" strokeDasharray="2 4" />
              <Line type="monotone" dataKey="acc" stroke="#5B8CFF" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Latency histogram */}
        <div className="bg-bg-secondary rounded-xl border border-border overflow-hidden">
          <div className="px-4 py-3 border-b border-border">
            <div className="text-[11px] font-semibold text-text-1">Latency Distribution</div>
            <div className="text-[9px] text-text-3 font-mono mt-0.5">Inference latency histogram · last 24H</div>
          </div>
          <div style={{ height: 160 }}>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={latData} margin={{ top: 10, right: 16, bottom: 8, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="range" tick={{ fill: "#657286", fontSize: 8, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#657286", fontSize: 8, fontFamily: "monospace" }} axisLine={false} tickLine={false} width={36} />
                <Tooltip formatter={(v: number) => [v.toLocaleString(), "Requests"]} contentStyle={{ background: "#0F1520", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 10 }} />
                <Bar dataKey="count" fill="#5B8CFF" fillOpacity={0.7} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Key metrics grid */}
        <div className="bg-bg-secondary rounded-xl border border-border p-4">
          <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">Performance Metrics</div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Accuracy",         value: `${m.accuracy}%`,          color: m.accuracy >= 65 ? "#16C784" : "#F5A524" },
              { label: "Directional Acc.", value: `${(m.accuracy + 3.6).toFixed(1)}%`,    color: "#5B8CFF" },
              { label: "Calibration r²",   value: "0.91",                    color: "#16C784" },
              { label: "Brier Score",      value: "0.218",                   color: "#16C784" },
              { label: "Avg Latency",      value: `${m.latencyMs}ms`,        color: "#16C784" },
              { label: "P99 Latency",      value: `${m.p99LatencyMs}ms`,     color: "#16C784" },
              { label: "Daily Inferences", value: m.dailyInferences.toLocaleString(), color: undefined },
              { label: "Error Rate",       value: `${m.errorRate}%`,          color: m.errorRate < 0.5 ? "#16C784" : "#EA3943" },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex flex-col gap-0.5">
                <span className="text-[8px] uppercase tracking-widest font-medium text-text-3">{label}</span>
                <span className="text-[13px] font-mono font-semibold" style={{ color: color ?? "#F5F7FA" }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function VersionsTab({ m }: { m: ModelDef }) {
  const history = VERSION_HISTORY[m.id] ?? [];
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">{history.length} versions in registry</div>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue/10 border border-blue/30 text-blue text-[10px] font-medium cursor-pointer hover:bg-blue/15 transition-colors">
          ↑ Deploy New Version
        </button>
      </div>
      <div className="flex flex-col gap-0 divide-y divide-border/50 rounded-xl border border-border overflow-hidden">
        {history.map((v, i) => (
          <div key={v.ver} className="flex items-start gap-4 px-4 py-4 bg-bg-secondary hover:bg-bg-elevated/30 transition-colors">
            <div className="w-24 shrink-0 pt-0.5">
              <div className="font-mono text-[11px] font-semibold text-text-1">{v.ver}</div>
              <div className="text-[9px] font-mono text-text-3 mt-0.5">{v.date}</div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] text-text-2 leading-relaxed">{v.changes}</p>
            </div>
            <div className="flex flex-col items-end gap-2 shrink-0">
              <span className="text-[11px] font-mono font-semibold" style={{ color: v.accuracy >= 65 ? "#16C784" : "#F5A524" }}>{v.accuracy}%</span>
              <div className="flex items-center gap-1.5">
                {v.deployed && <span className="text-[8px] px-1.5 py-0.5 rounded font-semibold" style={{ background: "rgba(22,199,132,0.1)", color: "#16C784", border: "1px solid rgba(22,199,132,0.2)" }}>Live</span>}
                {!v.stable && <span className="text-[8px] px-1.5 py-0.5 rounded font-semibold" style={{ background: "rgba(245,165,36,0.1)", color: "#F5A524", border: "1px solid rgba(245,165,36,0.2)" }}>Beta</span>}
                {!v.deployed && v.stable && (
                  <button className="text-[8px] px-2 py-0.5 rounded border border-border text-text-3 hover:text-text-2 hover:border-blue/30 cursor-pointer transition-colors">Rollback</button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TrainingTab({ m }: { m: ModelDef }) {
  const lossData = useMemo(() => genTrainingLoss(m.id), [m.id]);
  const runs = TRAINING_RUNS[m.id] ?? [];

  return (
    <div className="flex flex-col gap-6">
      {/* Loss curve */}
      <div className="bg-bg-secondary rounded-xl border border-border overflow-hidden">
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-text-1">Training Loss Curve — Latest Run</div>
            <div className="text-[9px] text-text-3 font-mono mt-0.5">Train loss vs. validation loss · {runs[0]?.id ?? "—"}</div>
          </div>
          <div className="flex items-center gap-4 text-[9px]">
            <div className="flex items-center gap-1.5"><div className="w-4 h-0.5 rounded" style={{ background: "#5B8CFF" }} /><span className="text-text-3">Train</span></div>
            <div className="flex items-center gap-1.5"><div className="w-4 h-0.5 rounded" style={{ background: "#F5A524" }} /><span className="text-text-3">Validation</span></div>
          </div>
        </div>
        <div style={{ height: 180 }}>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={lossData} margin={{ top: 12, right: 20, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="epoch" label={{ value: "Epoch", position: "insideBottom", offset: -2, fill: "#657286", fontSize: 8 }} tick={{ fill: "#657286", fontSize: 8 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#657286", fontSize: 8, fontFamily: "monospace" }} axisLine={false} tickLine={false} width={40} />
              <Tooltip formatter={(v: number) => [v.toFixed(4), ""]} contentStyle={{ background: "#0F1520", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 10 }} />
              <Line type="monotone" dataKey="train" name="Train Loss" stroke="#5B8CFF" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="val" name="Val Loss" stroke="#F5A524" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Training run history */}
      <div>
        <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">Training Run History</div>
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-border bg-bg-secondary">
                {["Run ID", "Date", "Duration", "Epochs", "Final Loss", "Status"].map((col) => (
                  <th key={col} className="text-left px-4 py-2.5 text-[8px] uppercase tracking-widest text-text-3 font-semibold">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-bg-secondary">
              {runs.map((r) => {
                const sc = r.status === "success" ? { text: "#16C784", bg: "rgba(22,199,132,0.1)", label: "Success" } : r.status === "running" ? { text: "#5B8CFF", bg: "rgba(91,140,255,0.1)", label: "Running" } : { text: "#EA3943", bg: "rgba(234,57,67,0.1)", label: "Failed" };
                return (
                  <tr key={r.id} className="border-b border-border/40 hover:bg-bg-elevated/20 transition-colors">
                    <td className="px-4 py-3 font-mono text-[10px] text-blue">{r.id}</td>
                    <td className="px-4 py-3 font-mono text-[10px] text-text-2">{r.date}</td>
                    <td className="px-4 py-3 font-mono text-[10px] text-text-2">{r.duration}</td>
                    <td className="px-4 py-3 font-mono text-[10px] text-text-2">{r.epochs.toLocaleString()}</td>
                    <td className="px-4 py-3 font-mono text-[10px] text-text-2">{r.status !== "failed" ? r.finalLoss.toFixed(4) : "—"}</td>
                    <td className="px-4 py-3">
                      <span className="text-[9px] px-2 py-0.5 rounded font-semibold" style={{ color: sc.text, background: sc.bg }}>{sc.label}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dataset config */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-bg-secondary rounded-xl border border-border p-4">
          <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">Dataset Configuration</div>
          <div className="flex flex-col gap-2">
            {[
              { label: "Training Data",   value: m.trainingDataSize },
              { label: "Assets",          value: m.trainingAssets > 0 ? `${m.trainingAssets} assets` : "Corpus-based" },
              { label: "Train / Val Split", value: "80% / 20%" },
              { label: "Walk-Forward",    value: "Enabled · 3M windows" },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-4 text-[10px]">
                <span className="text-text-3">{label}</span>
                <span className="font-mono text-text-2">{value}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-bg-secondary rounded-xl border border-border p-4">
          <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">Retraining Schedule</div>
          <div className="flex flex-col gap-2">
            {[
              { label: "Frequency",       value: m.id === "lgbm" ? "Every 2 weeks" : m.id === "qwen" ? "Quarterly" : "Monthly" },
              { label: "Trigger",         value: "Schedule + Drift alert" },
              { label: "Last Trained",    value: m.trainedThrough },
              { label: "Next Run",        value: m.id === "lgbm" ? "Aug 28, 2026" : "Sep 10, 2026" },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between gap-4 text-[10px]">
                <span className="text-text-3">{label}</span>
                <span className="font-mono text-text-2">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LogsTab({ m }: { m: ModelDef }) {
  const logs = LOGS[m.id] ?? [];
  const [filter, setFilter] = useState<"ALL" | "INFO" | "WARN" | "ERROR" | "DEBUG">("ALL");
  const filtered = filter === "ALL" ? logs : logs.filter((l) => l.level === filter);

  return (
    <div className="flex flex-col gap-3">
      {/* Filter */}
      <div className="flex items-center gap-2">
        <span className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">Level</span>
        <div className="flex gap-0.5 bg-bg-secondary border border-border rounded-lg p-0.5">
          {(["ALL", "INFO", "WARN", "ERROR", "DEBUG"] as const).map((lvl) => (
            <button key={lvl} onClick={() => setFilter(lvl)}
              className="px-2.5 py-1 rounded-md text-[9px] font-mono font-medium transition-all cursor-pointer"
              style={filter === lvl ? { background: lvl === "ALL" ? "rgba(91,140,255,0.2)" : (logColor[lvl] ?? "#5B8CFF") + "20", color: lvl === "ALL" ? "#5B8CFF" : logColor[lvl] } : { color: "#657286" }}>
              {lvl}
            </button>
          ))}
        </div>
        <span className="text-[9px] text-text-3 font-mono ml-auto">{filtered.length} entries · {m.name}</span>
        <button className="text-[9px] text-blue font-mono hover:underline cursor-pointer">Refresh</button>
      </div>

      {/* Terminal */}
      <div className="bg-bg-base border border-border rounded-xl overflow-hidden font-mono">
        <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-bg-secondary">
          <div className="flex gap-1.5">
            {["#EA3943", "#F5A524", "#16C784"].map((c) => <div key={c} className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c, opacity: 0.6 }} />)}
          </div>
          <span className="text-[9px] text-text-3 ml-2">aureon-inference · {m.endpoint}</span>
        </div>
        <div className="p-4 flex flex-col gap-1.5 max-h-80 overflow-y-auto">
          {filtered.map((log, i) => (
            <div key={i} className="flex items-start gap-3 text-[10px] leading-snug">
              <span className="text-text-3 shrink-0 w-24">{log.ts}</span>
              <span className="w-12 shrink-0 font-semibold" style={{ color: logColor[log.level] }}>[{log.level}]</span>
              <span style={{ color: log.level === "ERROR" ? "#EA3943" : log.level === "WARN" ? "#F5A524" : log.level === "DEBUG" ? "#5B8CFF" : "#8B98A9" }} className="leading-snug">{log.message}</span>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="text-[10px] text-text-3 italic">No {filter} entries in this window.</div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Model card ───────────────────────────────────────────────────────────────

function ModelCard({ m, selected, onClick }: { m: ModelDef; selected: boolean; onClick: () => void }) {
  const sc = statusCfg[m.status];
  return (
    <div onClick={onClick} className="cursor-pointer rounded-xl border transition-all p-4"
      style={selected
        ? { background: "rgba(91,140,255,0.06)", borderColor: "rgba(91,140,255,0.35)" }
        : { background: "transparent", borderColor: "rgba(255,255,255,0.07)" }}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0"
            style={{ background: selected ? "rgba(91,140,255,0.15)" : "rgba(255,255,255,0.04)", border: `1px solid ${selected ? "rgba(91,140,255,0.3)" : "rgba(255,255,255,0.07)"}`, color: selected ? "#5B8CFF" : "#657286" }}>
            {m.icon}
          </div>
          <div>
            <div className="text-[12px] font-semibold text-text-1 leading-tight">{m.name}</div>
            <div className="text-[9px] text-text-3 mt-0.5">{m.purpose}</div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg border shrink-0" style={{ background: sc.bg, borderColor: sc.border }}>
          <div className={`w-1.5 h-1.5 rounded-full ${sc.pulse ? "animate-pulse" : ""}`} style={{ backgroundColor: sc.dotColor }} />
          <span className="text-[9px] font-semibold" style={{ color: sc.text }}>{sc.label}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2 mb-3">
        <div>
          <div className="text-[7px] uppercase tracking-widest text-text-3 mb-0.5">Version</div>
          <div className="text-[10px] font-mono font-semibold text-text-2">{m.version}</div>
        </div>
        <div>
          <div className="text-[7px] uppercase tracking-widest text-text-3 mb-0.5">Accuracy</div>
          <div className="text-[10px] font-mono font-semibold" style={{ color: m.accuracy >= 65 ? "#16C784" : "#F5A524" }}>{m.accuracy}%</div>
        </div>
        <div>
          <div className="text-[7px] uppercase tracking-widest text-text-3 mb-0.5">Latency</div>
          <div className="text-[10px] font-mono font-semibold text-text-2">{m.latencyMs}ms</div>
        </div>
        <div>
          <div className="text-[7px] uppercase tracking-widest text-text-3 mb-0.5">GPU Mem</div>
          <div className="text-[10px] font-mono font-semibold text-text-2">{m.gpuMemoryGb ? `${m.gpuMemoryGb}GB` : "CPU"}</div>
        </div>
      </div>

      {/* Health bar */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-1 rounded-full bg-bg-secondary overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${m.uptime}%`, backgroundColor: m.uptime > 99 ? "#16C784" : "#F5A524", opacity: 0.7 }} />
        </div>
        <span className="text-[8px] font-mono text-text-3 shrink-0">{m.uptime}% uptime</span>
      </div>

      {/* Weight in ensemble */}
      <div className="mt-2.5 flex items-center gap-2">
        <span className="text-[8px] text-text-3">Ensemble</span>
        <div className="flex-1 h-1 rounded-full bg-bg-secondary overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${m.ensembleWeight * 4}%`, backgroundColor: "#5B8CFF", opacity: 0.5 }} />
        </div>
        <span className="text-[8px] font-mono text-blue shrink-0">{m.ensembleWeight}%</span>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AIModels() {
  const [selectedId, setSelectedId]   = useState<string>("chronos");
  const [activeTab,  setActiveTab]    = useState<TabId>("overview");
  const [logFilter,  setLogFilter]    = useState("ALL");

  const selectedModel = MODELS.find((m) => m.id === selectedId) ?? MODELS[0];

  const activeCount   = MODELS.filter((m) => m.status === "active").length;
  const degradedCount = MODELS.filter((m) => m.status === "degraded").length;
  const totalInf      = MODELS.reduce((acc, m) => acc + m.dailyInferences, 0);

  return (
    <div className="flex-1 flex flex-col overflow-hidden" style={{ minHeight: 0 }}>

      {/* ── Header ── */}
      <div className="shrink-0 px-6 py-4 border-b border-border bg-bg-primary">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-[18px] font-semibold text-text-1 tracking-tight">AI Models</h1>
            <p className="text-[12px] text-text-3 mt-0.5">Monitor the models powering Aureon's market intelligence engine.</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-elevated border border-border rounded-lg text-[10px] font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-bull animate-pulse" />
              <span className="text-bull">{activeCount} Active</span>
            </div>
            {degradedCount > 0 && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-elevated border border-border rounded-lg text-[10px] font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-warn animate-pulse" />
                <span className="text-warn">{degradedCount} Degraded</span>
              </div>
            )}
            <div className="px-3 py-1.5 bg-bg-elevated border border-border rounded-lg text-[10px] text-text-3 font-mono">
              {totalInf.toLocaleString()} inferences / day
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
        <div className="p-6 flex flex-col gap-6">

          {/* ── Model cards ── */}
          <div className="grid grid-cols-4 gap-3">
            {MODELS.map((m) => (
              <ModelCard
                key={m.id}
                m={m}
                selected={selectedId === m.id}
                onClick={() => { setSelectedId(m.id); setActiveTab("overview"); }}
              />
            ))}
          </div>

          {/* ── Detail panel ── */}
          <div className="bg-bg-elevated border rounded-xl overflow-hidden" style={{ borderColor: "rgba(91,140,255,0.2)" }}>
            {/* Detail header */}
            <div className="px-5 py-4 border-b border-border flex items-start justify-between gap-4" style={{ background: "rgba(91,140,255,0.03)" }}>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                  style={{ background: "rgba(91,140,255,0.15)", border: "1px solid rgba(91,140,255,0.3)", color: "#5B8CFF" }}>
                  {selectedModel.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <h2 className="text-[14px] font-semibold text-text-1">{selectedModel.name}</h2>
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md border" style={{ background: statusCfg[selectedModel.status].bg, borderColor: statusCfg[selectedModel.status].border }}>
                      <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: statusCfg[selectedModel.status].dotColor }} />
                      <span className="text-[9px] font-semibold" style={{ color: statusCfg[selectedModel.status].text }}>{statusCfg[selectedModel.status].label}</span>
                    </div>
                  </div>
                  <div className="text-[10px] text-text-3 font-mono">{selectedModel.architecture} · {selectedModel.version} · Updated {selectedModel.updatedAt}</div>
                </div>
              </div>

              {/* Quick stats */}
              <div className="flex items-center gap-6 shrink-0">
                <StatPill label="Accuracy"  value={`${selectedModel.accuracy}%`} color={selectedModel.accuracy >= 65 ? "#16C784" : "#F5A524"} />
                <StatPill label="Latency"   value={`${selectedModel.latencyMs}ms`} />
                <StatPill label="Daily Inf" value={selectedModel.dailyInferences.toLocaleString()} color="#5B8CFF" />
                <StatPill label="Error Rate" value={`${selectedModel.errorRate}%`} color={selectedModel.errorRate < 0.5 ? "#16C784" : "#EA3943"} />
                <div className="flex gap-2">
                  <button className="px-3 py-1.5 rounded-lg bg-bg-elevated border border-border text-[10px] text-text-3 hover:text-text-2 hover:border-blue/30 transition-all cursor-pointer">Restart</button>
                  <button className="px-3 py-1.5 rounded-lg bg-blue/10 border border-blue/30 text-blue text-[10px] font-medium cursor-pointer hover:bg-blue/15 transition-colors">Retrain Now</button>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-0 border-b border-border px-5 bg-bg-primary/30">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="px-4 py-3 text-[11px] font-medium transition-all cursor-pointer border-b-2 -mb-px"
                  style={activeTab === tab.id
                    ? { color: "#5B8CFF", borderColor: "#5B8CFF" }
                    : { color: "#657286", borderColor: "transparent" }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="p-5">
              {activeTab === "overview"    && <OverviewTab    m={selectedModel} />}
              {activeTab === "performance" && <PerformanceTab m={selectedModel} />}
              {activeTab === "versions"    && <VersionsTab    m={selectedModel} />}
              {activeTab === "training"    && <TrainingTab    m={selectedModel} />}
              {activeTab === "logs"        && <LogsTab        m={selectedModel} />}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
