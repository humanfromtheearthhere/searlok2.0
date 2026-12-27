import React, { useState } from "react";
import { motion } from "motion/react";
import { ShieldCheck, Layers, Gauge } from "lucide-react";

type RankingDataset = "frontier" | "stress" | "coding";

interface RankingEntry {
  rank: number;
  name: string;
  modelId: string;
  provider: string;
  score: number;
  tier?: "ultimate" | "nlm1";
}

const FRONTIER_RANKING: RankingEntry[] = [
  {
    rank: 1,
    name: "NLM1 Ultimate",
    modelId: "nlm1-ultimate · 4-Model Fusion",
    provider: "SEARLOK",
    score: 97.8,
    tier: "ultimate",
  },
  {
    rank: 2,
    name: "NLM1",
    modelId: "nlm1-core · 1M Context",
    provider: "SEARLOK",
    score: 95.4,
    tier: "nlm1",
  },
  {
    rank: 3,
    name: "Claude Opus 5.6",
    modelId: "claude-opus-5-6",
    provider: "Anthropic",
    score: 92.6,
  },
  {
    rank: 4,
    name: "GPT-5.6 Sol",
    modelId: "gpt-5.6-sol-high",
    provider: "OpenAI",
    score: 91.8,
  },
  {
    rank: 5,
    name: "Gemini 4 Neon",
    modelId: "gemini-4-neon",
    provider: "Google DeepMind",
    score: 90.4,
  },
  {
    rank: 6,
    name: "DeepSeek-V4.1",
    modelId: "deepseek-v4.1-pro",
    provider: "DeepSeek",
    score: 89.2,
  },
  {
    rank: 7,
    name: "Claude Sonnet 5.6",
    modelId: "claude-sonnet-5-6",
    provider: "Anthropic",
    score: 87.9,
  },
  {
    rank: 8,
    name: "Grok 4.6",
    modelId: "grok-4.6-reasoning",
    provider: "xAI",
    score: 86.5,
  },
  {
    rank: 9,
    name: "Gemini 4 Carbon",
    modelId: "gemini-4-carbon",
    provider: "Google DeepMind",
    score: 85.4,
  },
  {
    rank: 10,
    name: "Qwen 3.8 Max",
    modelId: "qwen3.8-max",
    provider: "Alibaba",
    score: 84.1,
  },
  {
    rank: 11,
    name: "Llama 4 Maverick",
    modelId: "llama-4-maverick-400b",
    provider: "Meta",
    score: 81.7,
  },
  {
    rank: 12,
    name: "Command A",
    modelId: "command-a-enterprise",
    provider: "Cohere",
    score: 79.5,
  },
];

const STRESS_RANKING: RankingEntry[] = [
  {
    rank: 1,
    name: "NLM1 Ultimate",
    modelId: "nlm1-ultimate · 4-Model Fusion",
    provider: "SEARLOK",
    score: 95.0,
    tier: "ultimate",
  },
  {
    rank: 2,
    name: "NLM1",
    modelId: "nlm1-core · 1M Context",
    provider: "SEARLOK",
    score: 88.0,
    tier: "nlm1",
  },
  {
    rank: 3,
    name: "Command A",
    modelId: "command-a-enterprise",
    provider: "Cohere",
    score: 84.0,
  },
  {
    rank: 4,
    name: "Claude Opus 5.6",
    modelId: "claude-opus-5-6",
    provider: "Anthropic",
    score: 82.5,
  },
  {
    rank: 5,
    name: "GPT-5.6 Sol",
    modelId: "gpt-5.6-sol-high",
    provider: "OpenAI",
    score: 80.0,
  },
  {
    rank: 6,
    name: "Gemini 4 Neon",
    modelId: "gemini-4-neon",
    provider: "Google DeepMind",
    score: 76.5,
  },
  {
    rank: 7,
    name: "DeepSeek-V4.1",
    modelId: "deepseek-v4.1-pro",
    provider: "DeepSeek",
    score: 73.0,
  },
  {
    rank: 8,
    name: "Grok 4.6",
    modelId: "grok-4.6-reasoning",
    provider: "xAI",
    score: 68.0,
  },
  {
    rank: 9,
    name: "Qwen 3.8 Max",
    modelId: "qwen3.8-max",
    provider: "Alibaba",
    score: 64.5,
  },
  {
    rank: 10,
    name: "Llama 4 Maverick",
    modelId: "llama-4-maverick-400b",
    provider: "Meta",
    score: 54.0,
  },
  {
    rank: 11,
    name: "GPT-5.6 Luna",
    modelId: "gpt-5.6-luna",
    provider: "OpenAI",
    score: 49.0,
  },
  {
    rank: 12,
    name: "Mistral Small 3.1",
    modelId: "mistral-small-3.1-24b",
    provider: "Mistral AI",
    score: 38.0,
  },
];

const CODING_RANKING: RankingEntry[] = [
  {
    rank: 1,
    name: "NLM1 Ultimate",
    modelId: "nlm1-ultimate · 4-Model Fusion",
    provider: "SEARLOK",
    score: 96.4,
    tier: "ultimate",
  },
  {
    rank: 2,
    name: "NLM1",
    modelId: "nlm1-core · 1M Context",
    provider: "SEARLOK",
    score: 94.1,
    tier: "nlm1",
  },
  {
    rank: 3,
    name: "Claude Opus 5.6",
    modelId: "claude-opus-5-6",
    provider: "Anthropic",
    score: 93.2,
  },
  {
    rank: 4,
    name: "GPT-5.6 Sol",
    modelId: "gpt-5.6-sol-codex",
    provider: "OpenAI",
    score: 91.5,
  },
  {
    rank: 5,
    name: "Gemini 4 Neon",
    modelId: "gemini-4-neon",
    provider: "Google DeepMind",
    score: 89.8,
  },
  {
    rank: 6,
    name: "Claude Sonnet 5.6",
    modelId: "claude-sonnet-5-6",
    provider: "Anthropic",
    score: 88.9,
  },
  {
    rank: 7,
    name: "DeepSeek-V4.1",
    modelId: "deepseek-v4.1-pro",
    provider: "DeepSeek",
    score: 87.6,
  },
  {
    rank: 8,
    name: "Qwen 3.8 Max",
    modelId: "qwen3.8-max",
    provider: "Alibaba",
    score: 85.4,
  },
  {
    rank: 9,
    name: "Grok 4.6",
    modelId: "grok-4.6",
    provider: "xAI",
    score: 83.8,
  },
  {
    rank: 10,
    name: "Gemini Helium",
    modelId: "gemini-helium",
    provider: "Google DeepMind",
    score: 82.1,
  },
  {
    rank: 11,
    name: "Llama 4 Scout",
    modelId: "llama-4-scout",
    provider: "Meta",
    score: 79.4,
  },
  {
    rank: 12,
    name: "Command A",
    modelId: "command-a-enterprise",
    provider: "Cohere",
    score: 76.8,
  },
];

const DATASET_META: Record<
  RankingDataset,
  {
    label: string;
    title: string;
    description: string;
    topScore: string;
    nlmScore: string;
    margin: string;
    marginSub: string;
  }
> = {
  frontier: {
    label: "Frontier Composite",
    title: "Frontier Intelligence Composite (GPQA Diamond · MATH-500 · Structured Systems)",
    description:
      "Evaluated across graduate-level science reasoning, competition mathematics, JavaScript engineering, strict JSON schema adherence, and SQL synthesis.",
    topScore: "97.8%",
    nlmScore: "95.4%",
    margin: "+5.2 pts",
    marginSub: "Lead over Claude Opus 5.6 & GPT-5.6 Sol",
  },
  stress: {
    label: "Multi-Constraint Stress",
    title: "Zero-Tolerance Multi-Constraint & Deterministic Output Benchmark",
    description:
      "Adversarial suite requiring simultaneous satisfaction of schema, arithmetic, logic trap, and database constraints with zero post-edit tolerance.",
    topScore: "95.0%",
    nlmScore: "88.0%",
    margin: "+11.0 pts",
    marginSub: "Lead over Command A, Claude Opus 5.6 & GPT-5.6 Sol",
  },
  coding: {
    label: "Agentic Coding",
    title: "SWE-bench Verified · Full-Stack & Systems Engineering",
    description:
      "End-to-end repository patch verification, multi-file TypeScript/Python debugging, and database migration reasoning.",
    topScore: "96.4%",
    nlmScore: "94.1%",
    margin: "+3.2 pts",
    marginSub: "Lead over Claude Opus 5.6 & GPT-5.6 Sol",
  },
};

export const NlmBenchmarkArena: React.FC = () => {
  const [dataset, setDataset] = useState<RankingDataset>("frontier");
  const rows =
    dataset === "frontier"
      ? FRONTIER_RANKING
      : dataset === "stress"
      ? STRESS_RANKING
      : CODING_RANKING;
  const meta = DATASET_META[dataset];

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="border border-[#E5E5E7] rounded-2xl bg-white overflow-hidden shadow-[0_20px_60px_-34px_rgba(13,13,13,0.14)]"
    >
      {/* Release Card Header */}
      <div className="px-5 sm:px-8 py-6 bg-[#FAFAFA] border-b border-[#E5E5E7] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-[#EA580C]">
            <Gauge className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>NLM1 System Card · Dec 2026 Frontier Index</span>
          </div>
          <h3 className="mt-2 text-[19px] sm:text-[22px] font-semibold tracking-[-0.02em] text-[#0D0D0D]">
            {meta.title}
          </h3>
          <p className="mt-1 text-[13.5px] text-[#6E6E80] max-w-[660px] leading-relaxed">
            {meta.description}
          </p>
        </div>

        {/* Clean Tab Switcher */}
        <div
          role="tablist"
          aria-label="Evaluation suite selector"
          className="inline-flex flex-wrap items-center border border-[#E5E5E7] rounded-lg p-1 bg-white self-start lg:self-auto shrink-0 gap-1"
        >
          {(["frontier", "stress", "coding"] as RankingDataset[]).map((key) => {
            const active = dataset === key;
            return (
              <button
                key={key}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setDataset(key)}
                className={`px-3 py-1.5 rounded-md text-[12.5px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-[#0D0D0D] text-white shadow-xs"
                    : "text-[#6E6E80] hover:text-[#0D0D0D] hover:bg-[#F7F7F8]"
                }`}
              >
                {DATASET_META[key].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Headline Verification Figures */}
      <div className="px-5 sm:px-8 py-6 grid grid-cols-1 sm:grid-cols-3 gap-6 border-b border-[#E5E5E7] bg-white">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#FFF7ED] text-[#EA580C] grid place-items-center shrink-0 mt-0.5">
            <Layers className="w-4 h-4" strokeWidth={1.75} />
          </div>
          <div>
            <div className="font-mono text-[23px] font-semibold tracking-tight text-[#EA580C] tabular-nums">
              {meta.topScore}
            </div>
            <div className="text-[12.5px] text-[#6E6E80]">
              NLM1 Ultimate (#1 · 4-Model Fusion)
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#F4F4F5] text-[#0D0D0D] grid place-items-center shrink-0 mt-0.5">
            <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
          </div>
          <div>
            <div className="font-mono text-[23px] font-semibold tracking-tight text-[#0D0D0D] tabular-nums">
              {meta.nlmScore}
            </div>
            <div className="text-[12.5px] text-[#6E6E80]">
              NLM1 Core (#2 · Base Architecture)
            </div>
          </div>
        </div>

        <div className="sm:border-l sm:border-[#E5E5E7] sm:pl-6">
          <div className="font-mono text-[23px] font-semibold tracking-tight text-[#0D0D0D] tabular-nums">
            {meta.margin}
          </div>
          <div className="text-[12.5px] text-[#6E6E80]">{meta.marginSub}</div>
        </div>
      </div>

      {/* Table Header */}
      <div className="px-5 sm:px-8 py-2.5 bg-[#FAFAFA] border-b border-[#EDEDEE] grid grid-cols-12 gap-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6E6E80]">
        <div className="col-span-2 sm:col-span-1">Rank</div>
        <div className="col-span-10 sm:col-span-5">Model &amp; Release ID</div>
        <div className="hidden sm:block sm:col-span-4">Normalized Score</div>
        <div className="hidden sm:block sm:col-span-2 text-right">Accuracy</div>
      </div>

      {/* Ranked Leaderboard Rows */}
      <div className="px-5 sm:px-8 divide-y divide-[#F0F0F2]">
        {rows.map((row, idx) => {
          const isUltimate = row.tier === "ultimate";
          const isNlm1 = row.tier === "nlm1";

          return (
            <motion.div
              key={`${dataset}-${row.rank}-${row.name}`}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.32,
                delay: idx * 0.025,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`grid grid-cols-12 items-center gap-3 sm:gap-4 py-3.5 transition-colors ${
                isUltimate
                  ? "bg-[#FFFBF7] -mx-5 sm:-mx-8 px-5 sm:px-8"
                  : isNlm1
                  ? "bg-[#FAFAFB] -mx-5 sm:-mx-8 px-5 sm:px-8"
                  : "hover:bg-[#FAFAFA] -mx-5 sm:-mx-8 px-5 sm:px-8"
              }`}
            >
              <div
                className={`col-span-2 sm:col-span-1 font-mono text-[13px] tabular-nums ${
                  isUltimate
                    ? "font-semibold text-[#EA580C]"
                    : isNlm1
                    ? "font-semibold text-[#0D0D0D]"
                    : "text-[#6E6E80]"
                }`}
              >
                #{String(row.rank).padStart(2, "0")}
              </div>

              <div className="col-span-10 sm:col-span-5 min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span
                    className={`text-[14px] tracking-[-0.01em] ${
                      isUltimate
                        ? "font-semibold text-[#EA580C]"
                        : isNlm1
                        ? "font-semibold text-[#0D0D0D]"
                        : "font-medium text-[#0D0D0D]"
                    }`}
                  >
                    {row.name}
                  </span>
                  <span className="text-[12px] text-[#6E6E80]">
                    {row.provider}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-[#8E8E9E] truncate mt-0.5">
                  {row.modelId}
                </div>
              </div>

              <div className="col-span-9 sm:col-span-4">
                <div className="h-[9px] w-full bg-[#F1F1F3] rounded-[2px] overflow-hidden">
                  <motion.div
                    key={`${dataset}-bar-${row.name}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${row.score}%` }}
                    transition={{
                      duration: 0.7,
                      delay: idx * 0.03,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`h-full rounded-[2px] ${
                      isUltimate
                        ? "bg-gradient-to-r from-[#EA580C] to-[#F97316]"
                        : isNlm1
                        ? "bg-[#0D0D0D]"
                        : "bg-[#9CA3AF]"
                    }`}
                  />
                </div>
              </div>

              <div
                className={`col-span-3 sm:col-span-2 text-right font-mono text-[13.5px] tabular-nums ${
                  isUltimate
                    ? "font-semibold text-[#EA580C]"
                    : isNlm1
                    ? "font-semibold text-[#0D0D0D]"
                    : "text-[#52525B]"
                }`}
              >
                {row.score.toFixed(1)}%
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Methodology Footer */}
      <div className="px-5 sm:px-8 py-4 bg-[#FAFAFA] border-t border-[#E5E5E7] flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#6E6E80]">
        <span>
          SEARLOK Intelligence Research · Verified Dec 2026 Frontier Leaderboard
        </span>
        <span>Single-attempt pass@1 · Temperature 0.0 · Automated harness</span>
      </div>
    </motion.div>
  );
};
