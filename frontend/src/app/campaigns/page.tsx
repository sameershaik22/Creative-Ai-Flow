"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Sparkles,
  Workflow,
  Zap,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBrand } from "@/components/BrandContext";
import { PlatformBadge, StatusBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import type { Campaign } from "@/lib/types";

export default function CampaignsPage() {
  const { selectedBrandId, selectedBrand } = useBrand();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(30);
  const [contentCount, setContentCount] = useState(15);
  const [prompt, setPrompt] = useState(
    "Create a 30-day Instagram and LinkedIn campaign for a premium skincare brand targeting working professionals aged 22-35. Research competitors, identify content opportunities, develop a creative strategy, and generate the first 15 content ideas."
  );
  const [running, setRunning] = useState(false);
  const [resultMsg, setResultMsg] = useState<string | null>(null);

  const load = async (brandId?: number) => {
    setLoading(true);
    try {
      const list = await api.getCampaigns(brandId);
      setCampaigns(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(selectedBrandId);
  }, [selectedBrandId]);

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBrandId || !prompt.trim()) return;
    setRunning(true);
    setResultMsg(null);
    try {
      const res = await api.runWorkflow({
        brand_id: selectedBrandId,
        title: title.trim() || undefined,
        prompt: prompt.trim(),
        duration_days: duration,
        platforms: selectedBrand?.platforms || ["instagram", "linkedin"],
        content_count: contentCount,
      });
      setResultMsg(
        `Orchestrated "${res.campaign.title}": 5 agents completed, ${res.content_count} deliverables scheduled & sent to Approval Queue.`
      );
      setTitle("");
      await load(selectedBrandId);
    } finally {
      setRunning(false);
    }
  };

  return (
    <AppShell
      title="AI Campaign Orchestrator"
      subtitle="Run the end-to-end 5-agent workflow from one brief and inspect every active client campaign."
    >
      {/* Workflow Runner */}
      <form
        onSubmit={handleRun}
        className="glass-panel space-y-4 rounded-3xl p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Workflow className="h-5 w-5 text-[#B45338]" />
            <h2 className="text-base font-bold text-stone-900">
              Launch Connected 5-Agent Campaign Workflow
            </h2>
          </div>
          <span className="font-mono text-[11px] font-medium text-stone-500">
            Research → Strategy → Content → Calendar → QA Review
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`Campaign Name (optional, e.g., ${selectedBrand?.name || "GlowSkin"} Q2 Sprint)`}
            className="glass-input rounded-xl px-3.5 py-2.5 text-xs sm:col-span-1"
          />
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-stone-600 shrink-0">Days:</label>
            <input
              type="number"
              min={7}
              max={90}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="glass-input w-full rounded-xl px-3 py-2 text-xs"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-stone-600 shrink-0">Deliverables:</label>
            <input
              type="number"
              min={3}
              max={30}
              value={contentCount}
              onChange={(e) => setContentCount(Number(e.target.value))}
              className="glass-input w-full rounded-xl px-3 py-2 text-xs"
            />
          </div>
        </div>

        <textarea
          rows={3}
          required
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="glass-input w-full rounded-2xl px-4 py-3 text-sm"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-stone-500">
            Outputs populate Research, Strategy, Content Studio, Calendar & Approval Queue automatically.
          </p>
          <button
            type="submit"
            disabled={running || !selectedBrandId}
            className="glass-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
          >
            {running ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Executing 5 Specialist Agents...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4" />
                Run End-to-End Workflow
              </>
            )}
          </button>
        </div>

        {resultMsg && (
          <div className="rounded-xl border border-emerald-700/25 bg-emerald-700/10 px-4 py-3 text-xs font-medium text-emerald-900">
            {resultMsg}
          </div>
        )}
      </form>

      {/* Active Campaigns List */}
      <div className="space-y-4">
        {loading ? (
          <div className="glass-card h-56 animate-pulse rounded-3xl" />
        ) : (
          campaigns.map((camp) => (
            <div key={camp.id} className="glass-panel rounded-3xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={camp.status} />
                    {(camp.platforms || []).map((p) => (
                      <PlatformBadge key={p} platform={p} />
                    ))}
                    <span className="rounded-md border border-stone-900/10 bg-white/75 px-2 py-0.5 font-mono text-[10px] font-semibold text-stone-700">
                      {camp.duration_days} days ·{" "}
                      {camp.mode === "live_ai"
                        ? "Live AI"
                        : "Illustrative Demo"}
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-stone-900">
                    {camp.title}
                  </h3>
                  <p className="mt-1 text-xs text-stone-600">{camp.brief}</p>
                </div>

                <div className="text-right">
                  <p className="font-mono text-2xl font-extrabold text-[#9A422B]">
                    {camp.progress_pct}%
                  </p>
                  <p className="text-[11px] text-stone-500">
                    {camp.approved_items ?? 0}/{camp.total_items ?? 0} approved
                  </p>
                </div>
              </div>

              {/* 5-Agent Telemetry Log */}
              <div className="grid gap-2.5 sm:grid-cols-5">
                {(camp.workflow_log || []).map((step) => (
                  <div
                    key={step.agent}
                    className="rounded-xl border border-stone-900/10 bg-white/65 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1 text-[11px] font-bold text-[#2F6F5E]">
                        <CheckCircle2 className="h-3 w-3" />
                        {step.agent}
                      </span>
                      <span className="font-mono text-[10px] text-stone-400 flex items-center gap-0.5">
                        <Clock className="h-2.5 w-2.5" />
                        {step.duration_ms}ms
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-stone-600">
                      {step.output_summary}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-end gap-3 pt-1">
                <Link
                  href="/content-studio"
                  className="glass-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-stone-800"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#B45338]" />
                  Inspect Studio Deliverables
                </Link>
                <Link
                  href="/approvals"
                  className="glass-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-[#2F6F5E]"
                >
                  Open Approval Queue <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </AppShell>
  );
}
