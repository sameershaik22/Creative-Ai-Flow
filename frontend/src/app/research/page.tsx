"use client";

import React, { useEffect, useState } from "react";
import {
  Compass,
  Lightbulb,
  Loader2,
  Search,
  ShieldAlert,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBrand } from "@/components/BrandContext";
import { api } from "@/lib/api";
import type { ResearchReport } from "@/lib/types";

export default function ResearchPage() {
  const { selectedBrandId, selectedBrand } = useBrand();
  const [reports, setReports] = useState<ResearchReport[]>([]);
  const [focusPrompt, setFocusPrompt] = useState("");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const load = async (brandId?: number) => {
    setLoading(true);
    try {
      const list = await api.getResearch(brandId);
      setReports(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(selectedBrandId);
  }, [selectedBrandId]);

  const handleGenerate = async () => {
    if (!selectedBrandId) return;
    setGenerating(true);
    try {
      const created = await api.generateResearch(selectedBrandId, focusPrompt);
      setReports((prev) => [created, ...prev]);
      setFocusPrompt("");
    } finally {
      setGenerating(false);
    }
  };

  const activeReport = reports[0];

  return (
    <AppShell
      title="AI Brand & Market Research"
      subtitle="Industry intelligence, competitor benchmarking, audience pain points, and white-space opportunities."
    >
      {/* Generator Bar */}
      <section className="glass-panel rounded-3xl p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-stone-400" />
            <input
              value={focusPrompt}
              onChange={(e) => setFocusPrompt(e.target.value)}
              placeholder={`Run new AI Research Agent pass for ${
                selectedBrand?.name || "brand"
              } (e.g., "Compare clean skincare competitors on Instagram Reels")...`}
              className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
            />
          </div>
          <button
            onClick={handleGenerate}
            disabled={generating || !selectedBrandId}
            className="glass-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
          >
            {generating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Run Research Agent
          </button>
        </div>
      </section>

      {loading ? (
        <div className="glass-card h-72 animate-pulse rounded-3xl" />
      ) : !activeReport ? (
        <div className="glass-panel rounded-3xl p-10 text-center text-sm text-stone-500">
          No research brief generated yet for this brand. Click{" "}
          <strong className="text-stone-900">Run Research Agent</strong> above.
        </div>
      ) : (
        <div className="space-y-5">
          {/* Executive Summary */}
          <div className="glass-panel rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#2F6F5E]/30 bg-[#2F6F5E]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#2F6F5E]">
                <Target className="h-3.5 w-3.5" /> RESEARCH BRIEF ·{" "}
                {activeReport.source_mode === "illustrative_demo"
                  ? "ILLUSTRATIVE DEMO DATA"
                  : "LIVE TAVILY + GEMINI"}
              </span>
              <span className="text-xs text-stone-500">
                {reports.length} saved research report(s)
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-stone-700">
              {activeReport.summary}
            </p>
          </div>

          {/* Competitor Analysis Matrix */}
          <section>
            <h2 className="mb-3 text-sm font-bold text-stone-900">
              Competitor Positioning & Creative Gaps
            </h2>
            <div className="grid gap-4 lg:grid-cols-3">
              {(activeReport.competitors || []).map((comp) => (
                <div key={comp.name} className="glass-card rounded-2xl p-5">
                  <h3 className="text-base font-bold text-stone-900">{comp.name}</h3>
                  <p className="mt-1 text-xs font-medium text-[#9A422B]">
                    {comp.positioning}
                  </p>
                  <div className="mt-4 space-y-3">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                        Strengths
                      </p>
                      <ul className="mt-1 space-y-1 text-xs text-stone-600">
                        {(comp.strengths || []).map((s, idx) => (
                          <li key={idx}>+ {s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-xl border border-rose-700/15 bg-rose-700/[0.06] p-3">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-700">
                        Exploitable Gaps
                      </p>
                      <ul className="mt-1 space-y-1 text-xs text-rose-900">
                        {(comp.gaps || []).map((g, idx) => (
                          <li key={idx}>• {g}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Audience Insights + Opportunities */}
          <section className="grid gap-5 lg:grid-cols-2">
            <div className="glass-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#B45338]" />
                <h2 className="text-sm font-bold text-stone-900">
                  Target Audience Intelligence
                </h2>
              </div>
              <p className="rounded-xl border border-stone-900/10 bg-white/70 p-3 text-xs text-stone-700">
                <strong className="text-stone-900">Cohort: </strong>
                {activeReport.audience_insights?.demographics}
              </p>
              <div>
                <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-rose-700">
                  <ShieldAlert className="h-3.5 w-3.5" /> Core Pain Points
                </p>
                <ul className="space-y-1.5 text-xs text-stone-700">
                  {(activeReport.audience_insights?.pain_points || []).map(
                    (p, i) => (
                      <li
                        key={i}
                        className="rounded-lg border border-stone-900/10 bg-white/60 px-3 py-2"
                      >
                        {p}
                      </li>
                    )
                  )}
                </ul>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-bold text-emerald-800">
                  Key Desires
                </p>
                <ul className="space-y-1 text-xs text-stone-700">
                  {(activeReport.audience_insights?.desires || []).map((d, i) => (
                    <li key={i}>• {d}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-amber-700" />
                <h2 className="text-sm font-bold text-stone-900">
                  Market Opportunities & Positioning
                </h2>
              </div>
              <div className="space-y-2">
                {(activeReport.market_opportunities || []).map((opp, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#2F6F5E]/20 bg-[#2F6F5E]/[0.07] p-3 text-xs text-stone-800"
                  >
                    <span className="mr-2 font-mono font-bold text-[#2F6F5E]">
                      0{idx + 1}
                    </span>
                    {opp}
                  </div>
                ))}
              </div>
              <div className="border-t border-stone-900/10 pt-3">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#9A422B]">
                  <Compass className="h-3.5 w-3.5" /> Brand Positioning Moves
                </p>
                <ul className="space-y-2 text-xs text-stone-700">
                  {(activeReport.positioning_suggestions || []).map((s, idx) => (
                    <li key={idx} className="rounded-lg border border-stone-900/10 bg-white/60 p-2.5">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}
