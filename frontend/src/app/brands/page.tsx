"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  ExternalLink,
  Layers,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBrand } from "@/components/BrandContext";
import { PlatformBadge } from "@/components/StatusBadge";
import { api } from "@/lib/api";
import type { Brand } from "@/lib/types";

export default function BrandsPage() {
  const { selectedBrandId, setSelectedBrandId, refreshBrands } = useBrand();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const list = await api.getBrands();
      setBrands(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete client workspace "${name}" and all its campaigns?`)) return;
    await api.deleteBrand(id);
    await refreshBrands();
    await load();
  };

  return (
    <AppShell
      title="Client Brand Workspaces"
      subtitle="Manage client identities, products, tone profiles, color palettes, and guidelines."
      actions={
        <Link
          href="/brands/new"
          className="glass-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-stone-800"
        >
          <Plus className="h-3.5 w-3.5 text-[#B45338]" />
          New Client Brand
        </Link>
      }
    >
      {loading ? (
        <div className="grid gap-5 md:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="glass-card h-64 animate-pulse rounded-2xl p-6" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {brands.map((brand) => {
            const active = brand.id === selectedBrandId;
            return (
              <div
                key={brand.id}
                className={`glass-card relative overflow-hidden rounded-3xl p-6 ${
                  active ? "border-[#B45338]/45 ring-1 ring-[#B45338]/20" : ""
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-xl font-bold text-stone-900">{brand.name}</h2>
                      {active && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#2F6F5E]/30 bg-[#2F6F5E]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#2F6F5E]">
                          <Check className="h-3 w-3" /> Active Workspace
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs font-semibold text-[#9A422B]">
                      {brand.industry}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedBrandId(brand.id)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "bg-stone-900 text-white"
                          : "glass-btn-secondary text-stone-800"
                      }`}
                    >
                      {active ? "Selected" : "Switch Workspace"}
                    </button>
                    {brands.length > 1 && (
                      <button
                        onClick={() => handleDelete(brand.id, brand.name)}
                        className="rounded-xl border border-stone-900/10 bg-white/70 p-2 text-stone-500 hover:border-rose-600/35 hover:text-rose-700"
                        title="Delete brand"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {brand.tagline && (
                  <p className="mt-3 text-sm text-stone-700">{brand.tagline}</p>
                )}

                {/* Brand Palette + Platforms */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-y border-stone-900/10 py-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-stone-500">
                      Palette
                    </span>
                    <div className="flex items-center gap-1.5">
                      {(brand.brand_colors || []).map((hex, idx) => (
                        <span
                          key={idx}
                          className="h-4 w-4 rounded-full border border-stone-900/20"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {(brand.platforms || []).map((p) => (
                      <PlatformBadge key={p} platform={p} />
                    ))}
                  </div>
                </div>

                {/* Products & Tone */}
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-stone-500">
                      Products & Offerings
                    </p>
                    <ul className="mt-1.5 space-y-1">
                      {(brand.products_services || []).slice(0, 4).map((prod) => (
                        <li key={prod} className="truncate text-xs text-stone-700">
                          • {prod}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-stone-500">
                      Brand Tone
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {(brand.tone_personality?.adjectives || []).map((adj) => (
                        <span
                          key={adj}
                          className="rounded-lg border border-stone-900/10 bg-white/80 px-2 py-0.5 text-[11px] font-medium text-stone-700"
                        >
                          {adj}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Target & Guidelines */}
                <div className="mt-4 rounded-xl border border-stone-900/10 bg-white/55 p-3">
                  <p className="text-xs text-stone-700">
                    <span className="font-bold text-stone-900">Target Market: </span>
                    {brand.target_market}
                  </p>
                  {brand.guidelines && (
                    <p className="mt-1.5 line-clamp-2 text-[11px] text-stone-500">
                      {brand.guidelines}
                    </p>
                  )}
                </div>

                {/* Footer Links */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4 text-xs font-medium text-stone-500">
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5 text-[#2F6F5E]" />
                      {brand.campaign_count ?? 0} campaigns
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5 text-[#B45338]" />
                      {brand.content_count ?? 0} deliverables
                    </span>
                  </div>
                  <Link
                    href="/research"
                    onClick={() => setSelectedBrandId(brand.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A422B] hover:text-[#7C321F]"
                  >
                    Open Research <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
