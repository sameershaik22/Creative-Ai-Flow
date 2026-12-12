"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Compass,
  Layers,
  Loader2,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wand2,
  Zap,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBrand } from "@/components/BrandContext";
import { FormatBadge, PlatformBadge, StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import type { DashboardData } from "@/lib/types";

const AGENT_STEPS = [
  { name: "Research Agent", desc: "Competitor & audience signals", icon: Search },
  { name: "Strategy Agent", desc: "Personas & 4 content pillars", icon: Compass },
  { name: "Content Agent", desc: "Reels, carousels & LinkedIn copy", icon: Wand2 },
  { name: "Planning Agent", desc: "30-day cadence scheduling", icon: CalendarDays },
  { name: "Review Agent", desc: "Brand voice QA & approval queue", icon: ShieldCheck },
];

const DEFAULT_PROMPT =
  "Create a 30-day Instagram and LinkedIn campaign for a premium skincare brand targeting working professionals aged 22–35. Research competitors, identify content opportunities, develop a creative strategy, and generate the first 15 content ideas.";

export default function DashboardPage() {
  const { selectedBrandId, selectedBrand, modeStatus } = useBrand();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [runningWorkflow, setRunningWorkflow] = useState(false);
  const [activeAgentIdx, setActiveAgentIdx] = useState(-1);
  const [workflowBanner, setWorkflowBanner] = useState<string | null>(null);

  const loadDashboard = async (brandId?: number) => {
    setLoading(true);
    try {
      const res = await api.getDashboard(brandId);
      setData(res);
    } catch {
      // handled via empty state
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard(selectedBrandId);
  }, [selectedBrandId]);

  const handleRunWorkflow = async () => {
    if (!selectedBrandId || !prompt.trim()) return;
    setRunningWorkflow(true);
    setWorkflowBanner(null);
    setActiveAgentIdx(0);

    const timer = setInterval(() => {
      setActiveAgentIdx((prev) => (prev < 4 ? prev + 1 : prev));
    }, 450);

    try {
      const res = await api.runWorkflow({
        brand_id: selectedBrandId,
        prompt,
        duration_days: 30,
        platforms: selectedBrand?.platforms || ["instagram", "linkedin"],
        content_count: 15,
      });
      clearInterval(timer);
      setActiveAgentIdx(5);
      setWorkflowBanner(
        `Campaign "${res.campaign.title}" orchestrated: Research, Strategy, ${res.content_count} Deliverables, Calendar & Approval Queue created (${res.mode === "live_ai" ? "Live Gemini AI" : "Illustrative Demo Mode"}).`
      );
      await loadDashboard(selectedBrandId);
    } catch (err) {
      clearInterval(timer);
      setWorkflowBanner(
        `Could not reach backend API: ${err instanceof Error ? err.message : "Unknown error"}`
      );
    } finally {
      setRunningWorkflow(false);
      setTimeout(() => setActiveAgentIdx(-1), 1500);
    }
  };

  const kpis = data?.kpis;
  const totalContent = kpis?.content_generated || 1;
  const pillarEntries = Object.entries(data?.pillar_breakdown || {});
  const platformEntries = Object.entries(data?.platform_breakdown || {});

  return (
    <AppShell
      title="Agency Command Dashboard"
      subtitle="From client brand brief to researched strategy, studio deliverables, calendar & human sign-off."
      actions={
        <Link
          href="/approvals"
          className="glass-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-stone-700"
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-amber-600" />
          Review Queue ({kpis?.pending_approvals ?? 0})
        </Link>
      }
    >
      {/* Hero AI Workflow Command Glass Banner */}
      <section className="glass-panel relative overflow-hidden rounded-3xl p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#E5C9B6]/45 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B45338]/30 bg-[#B45338]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#8F3D27]">
                <Sparkles className="h-3.5 w-3.5 text-[#B45338]" />
                5-AGENT CREATIVE ORCHESTRATOR
              </span>
              <span className="rounded-full border border-stone-900/10 bg-white/75 px-2.5 py-1 text-[11px] font-medium text-stone-600">
                {modeStatus.gemini
                  ? "Live Gemini + Tavily Engine"
                  : "Illustrative Demo Output · Not Live Market Data"}
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs text-stone-600">
              <span>
                <strong className="text-stone-900">30</strong> Days
              </span>
              <span>
                <strong className="text-stone-900">15</strong> Ideas
              </span>
              <span>
                <strong className="text-stone-900">2</strong> Platforms
              </span>
              <span>
                <strong className="text-stone-900">4</strong> Pillars
              </span>
            </div>
          </div>

          <div className="grid gap-3 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <label className="mb-2 block text-xs font-semibold text-stone-700">
                Natural-Language Client Campaign Brief ({selectedBrand?.name || "GlowSkin"})
              </label>
              <textarea
                rows={2}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="glass-input w-full resize-none rounded-2xl px-4 py-3 text-sm leading-relaxed"
                placeholder="Describe the client brand, audience, platforms, and deliverables..."
              />
            </div>
            <button
              onClick={handleRunWorkflow}
              disabled={runningWorkflow || !selectedBrandId}
              className="glass-btn-primary inline-flex h-[54px] items-center justify-center gap-2 rounded-2xl px-6 text-sm font-semibold text-white disabled:opacity-50"
            >
              {runningWorkflow ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Orchestrating 5 Agents...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4" />
                  Generate Full Campaign
                </>
              )}
            </button>
          </div>

          {/* Live 5-Agent Stepper */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {AGENT_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isDone =
                activeAgentIdx > idx ||
                (!runningWorkflow &&
                  data &&
                  data.campaigns.length > 0 &&
                  activeAgentIdx === -1);
              const isRunning = runningWorkflow && activeAgentIdx === idx;
              return (
                <div
                  key={step.name}
                  className={`rounded-xl border px-3 py-2.5 transition-all ${
                    isRunning
                      ? "border-[#B45338]/55 bg-[#B45338]/12 shadow-sm"
                      : isDone
                      ? "border-emerald-700/20 bg-emerald-700/[0.06]"
                      : "border-stone-900/10 bg-white/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Icon
                      className={`h-4 w-4 ${
                        isRunning
                          ? "text-[#B45338] animate-pulse"
                          : isDone
                          ? "text-emerald-700"
                          : "text-stone-400"
                      }`}
                    />
                    <span className="font-mono text-[10px] text-stone-400">
                      0{idx + 1}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-stone-900">
                    {step.name}
                  </p>
                  <p className="text-[11px] text-stone-500">{step.desc}</p>
                </div>
              );
            })}
          </div>

          {workflowBanner && (
            <div className="rounded-xl border border-emerald-700/25 bg-emerald-700/10 px-4 py-2.5 text-xs font-medium text-emerald-900">
              {workflowBanner}
            </div>
          )}
        </div>
      </section>

      {/* KPI Row */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">
              Active Campaigns
            </span>
            <span className="rounded-lg bg-[#B45338]/12 p-2 text-[#9A422B]">
              <Layers className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-stone-900">
              {loading ? "—" : kpis?.active_campaigns ?? 0}
            </span>
            <span className="text-xs font-medium text-emerald-700">
              {kpis?.total_brands ?? 0} client brands
            </span>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-stone-900/10">
            <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-[#B45338] to-[#D4A373]" />
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">
              Content Generated
            </span>
            <span className="rounded-lg bg-[#2F6F5E]/12 p-2 text-[#2F6F5E]">
              <Wand2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-stone-900">
              {loading ? "—" : kpis?.content_generated ?? 0}
            </span>
            <span className="text-xs text-stone-500">
              Reels, Carousels & Posts
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {platformEntries.map(([plat, count]) => (
              <span
                key={plat}
                className="rounded-md border border-stone-900/10 bg-white/75 px-2 py-0.5 font-mono text-[10px] font-semibold capitalize text-stone-700"
              >
                {plat}: {count}
              </span>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">
              Pending Approvals
            </span>
            <span className="rounded-lg bg-amber-700/12 p-2 text-amber-700">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-stone-900">
              {loading ? "—" : kpis?.pending_approvals ?? 0}
            </span>
            <span className="text-xs font-medium text-amber-800">
              {kpis?.revision_requested ?? 0} revisions flagged
            </span>
          </div>
          <Link
            href="/approvals"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#9A422B] hover:text-[#7C321F]"
          >
            Open approval queue <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-500">
              Approved & Consistency
            </span>
            <span className="rounded-lg bg-emerald-700/12 p-2 text-emerald-700">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-stone-900">
              {loading ? "—" : kpis?.approved_content ?? 0}
            </span>
            <span className="text-xs font-semibold text-emerald-800">
              QA Score {kpis?.avg_quality_score ?? 9.2}/10
            </span>
          </div>
          <p className="mt-3 text-xs text-stone-500">
            {kpis?.total_assets ?? 0} brand assets linked in library
          </p>
        </div>
      </section>

      {/* Pillar Mix & Recent Campaign Deliverables */}
      <section className="grid gap-5 xl:grid-cols-12">
        {/* Content Pillars Distribution */}
        <div className="glass-panel rounded-2xl p-5 xl:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-stone-900">
                Content Pillar Architecture
              </h2>
              <p className="text-xs text-stone-500">
                Balanced distribution across generated deliverables
              </p>
            </div>
            <Link
              href="/strategy"
              className="text-xs font-semibold text-[#9A422B] hover:text-[#7C321F]"
            >
              Strategy Builder →
            </Link>
          </div>

          <div className="mt-5 space-y-3.5">
            {pillarEntries.length === 0 ? (
              <p className="text-xs text-stone-500">No pillar metrics yet.</p>
            ) : (
              pillarEntries.map(([pillar, count], idx) => {
                const pct = Math.round((count / totalContent) * 100);
                const gradients = [
                  "from-[#B45338] to-[#D4846A]",
                  "from-[#2F6F5E] to-[#589987]",
                  "from-[#9E7B4F] to-[#C9A875]",
                  "from-[#4A5568] to-[#718096]",
                ];
                return (
                  <div key={pillar} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-stone-800">{pillar}</span>
                      <span className="font-mono text-stone-500">
                        {count} items ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-stone-900/10">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${
                          gradients[idx % gradients.length]
                        }`}
                        style={{ width: `${Math.max(pct, 8)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Connected Module Shortcuts */}
          <div className="mt-6 grid grid-cols-2 gap-2.5">
            <Link
              href="/research"
              className="glass-card rounded-xl p-3"
            >
              <p className="text-xs font-bold text-stone-900">02 · Brand Research</p>
              <p className="mt-0.5 text-[11px] text-stone-500">
                Competitors & gaps
              </p>
            </Link>
            <Link
              href="/content-studio"
              className="glass-card rounded-xl p-3"
            >
              <p className="text-xs font-bold text-stone-900">04 · Content Studio</p>
              <p className="mt-0.5 text-[11px] text-stone-500">
                Edit scripts & hooks
              </p>
            </Link>
            <Link
              href="/calendar"
              className="glass-card rounded-xl p-3"
            >
              <p className="text-xs font-bold text-stone-900">05 · Calendar</p>
              <p className="mt-0.5 text-[11px] text-stone-500">
                30-day schedule grid
              </p>
            </Link>
            <Link
              href="/assets"
              className="glass-card rounded-xl p-3"
            >
              <p className="text-xs font-bold text-stone-900">06 · Asset Vault</p>
              <p className="mt-0.5 text-[11px] text-stone-500">
                Logos & key visuals
              </p>
            </Link>
          </div>
        </div>

        {/* Upcoming Deliverables Queue */}
        <div className="glass-panel rounded-2xl p-5 xl:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-stone-900">
                Campaign Deliverables Pipeline
              </h2>
              <p className="text-xs text-stone-500">
                Structured posts, Reels, and carousels ready for agency review
              </p>
            </div>
            <Link
              href="/content-studio"
              className="text-xs font-semibold text-[#9A422B] hover:text-[#7C321F]"
            >
              Open Studio →
            </Link>
          </div>

          <div className="mt-4 space-y-2.5">
            {(data?.recent_content || []).map((item) => (
              <div
                key={item.id}
                className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <PlatformBadge platform={item.platform} />
                    <FormatBadge format={item.format} />
                    <span className="text-[11px] font-medium text-stone-500">
                      {item.pillar}
                    </span>
                  </div>
                  <p className="mt-1.5 truncate text-sm font-semibold text-stone-900">
                    {item.title}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="hidden font-mono text-xs text-stone-500 sm:inline">
                    {item.scheduled_date || "Unscheduled"}
                  </span>
                  <span className="rounded-md border border-stone-900/10 bg-white/80 px-2 py-0.5 font-mono text-[11px] font-semibold text-stone-800">
                    QA {item.ai_quality_score}
                  </span>
                  <StatusBadge status={item.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </AppShell>
  );
}
