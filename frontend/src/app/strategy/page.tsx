"use client";

import React, { useEffect, useState } from "react";
import {
  Compass,
  Flag,
  Layers,
  Loader2,
  MessageSquareQuote,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBrand } from "@/components/BrandContext";
import { api } from "@/lib/api";
import type { Strategy } from "@/lib/types";

export default function StrategyPage() {
  const { selectedBrandId, selectedBrand } = useBrand();
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [objectivePrompt, setObjectivePrompt] = useState("");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const load = async (brandId?: number) => {
    setLoading(true);
    try {
      const list = await api.getStrategies(brandId);
      setStrategies(list);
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
      const created = await api.generateStrategy(selectedBrandId, objectivePrompt);
      setStrategies((prev) => [created, ...prev]);
      setObjectivePrompt("");
    } finally {
      setGenerating(false);
    }
  };

  const active = strategies[0];

  return (
    <AppShell
      title="AI Creative Strategist"
      subtitle="Transform brand research into campaign objectives, target personas, messaging, and 4 content pillars."
    >
      <section className="glass-panel rounded-3xl p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Compass className="absolute left-3.5 top-3 h-4 w-4 text-stone-400" />
            <input
              value={objectivePrompt}
              onChange={(e) => setObjectivePrompt(e.target.value)}
              placeholder={`Enter campaign goal for ${
                selectedBrand?.name || "brand"
              } (e.g., "Drive Instagram saves & LinkedIn authority over 30 days")...`}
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
            Synthesize Strategy
          </button>
        </div>
      </section>

      {loading ? (
        <div className="glass-card h-72 animate-pulse rounded-3xl" />
      ) : !active ? (
        <div className="glass-panel rounded-3xl p-10 text-center text-sm text-stone-500">
          No strategy built yet for this brand. Click{" "}
          <strong className="text-stone-900">Synthesize Strategy</strong> above.
        </div>
      ) : (
        <div className="space-y-5">
          {/* Top Grid: Objectives + Creative Direction */}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="glass-panel rounded-2xl p-5 lg:col-span-6">
              <div className="flex items-center gap-2">
                <Flag className="h-4 w-4 text-[#2F6F5E]" />
                <h2 className="text-sm font-bold text-stone-900">
                  Campaign Objectives
                </h2>
              </div>
              <ul className="mt-3 space-y-2">
                {(active.campaign_objectives || []).map((obj, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-stone-900/10 bg-white/70 px-3.5 py-2.5 text-xs leading-relaxed text-stone-700"
                  >
                    <span className="mr-2 font-mono font-bold text-[#B45338]">
                      0{idx + 1}
                    </span>
                    {obj}
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-panel rounded-2xl p-5 lg:col-span-6 space-y-4">
              <div className="flex items-center gap-2">
                <MessageSquareQuote className="h-4 w-4 text-[#B45338]" />
                <h2 className="text-sm font-bold text-stone-900">
                  Key Messaging & Creative Direction
                </h2>
              </div>
              <div className="rounded-xl border border-[#B45338]/25 bg-[#B45338]/[0.08] p-3.5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9A422B]">
                  Core Promise
                </p>
                <p className="mt-1 text-sm font-bold text-stone-900">
                  {active.key_messaging?.core_promise}
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-stone-900/10 bg-white/65 p-3">
                  <p className="text-[11px] font-bold text-[#8B3B2E]">
                    Instagram Angle
                  </p>
                  <p className="mt-1 text-xs text-stone-600">
                    {active.key_messaging?.instagram_angle}
                  </p>
                </div>
                <div className="rounded-xl border border-stone-900/10 bg-white/65 p-3">
                  <p className="text-[11px] font-bold text-stone-800">
                    LinkedIn Angle
                  </p>
                  <p className="mt-1 text-xs text-stone-600">
                    {active.key_messaging?.linkedin_angle}
                  </p>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-stone-600">
                <strong className="text-stone-900">Art Direction: </strong>
                {active.creative_direction}
              </p>
            </div>
          </div>

          {/* 4 Content Pillars */}
          <section>
            <div className="mb-3 flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#B45338]" />
              <h2 className="text-sm font-bold text-stone-900">
                Content Pillars ({(active.content_pillars || []).length})
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {(active.content_pillars || []).map((pillar, idx) => {
                const mutedColors = ["#B45338", "#2F6F5E", "#9E7B4F", "#4A5568"];
                const dotColor = mutedColors[idx % mutedColors.length];
                return (
                  <div key={pillar.name} className="glass-card rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: dotColor }}
                      />
                      <span className="font-mono text-lg font-extrabold text-stone-900">
                        {pillar.percentage}%
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-bold text-stone-900">
                      {pillar.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Personas & Weekly Campaign Themes */}
          <section className="grid gap-5 lg:grid-cols-12">
            <div className="glass-panel rounded-2xl p-5 lg:col-span-7">
              <div className="mb-3 flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-[#2F6F5E]" />
                <h2 className="text-sm font-bold text-stone-900">
                  Target Audience Personas
                </h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {(active.personas || []).map((persona) => (
                  <div
                    key={persona.name}
                    className="rounded-xl border border-stone-900/10 bg-white/70 p-4"
                  >
                    <p className="text-sm font-bold text-stone-900">{persona.name}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                      {persona.bio}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(persona.triggers || []).map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-[#2F6F5E]/25 bg-[#2F6F5E]/10 px-2 py-0.5 text-[10px] font-semibold text-[#2F6F5E]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 lg:col-span-5">
              <h2 className="mb-3 text-sm font-bold text-stone-900">
                Weekly Campaign Themes
              </h2>
              <div className="space-y-2.5">
                {(active.campaign_themes || []).map((theme, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-stone-900/10 bg-white/70 px-3.5 py-2.5 text-xs font-medium text-stone-800"
                  >
                    {theme}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}
