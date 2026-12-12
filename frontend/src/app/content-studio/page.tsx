"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  Film,
  Hash,
  Layers,
  Loader2,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBrand } from "@/components/BrandContext";
import {
  FormatBadge,
  PlatformBadge,
  StatusBadge,
} from "@/components/StatusBadge";
import { api } from "@/lib/api";
import type { ContentItem } from "@/lib/types";

export default function ContentStudioPage() {
  const { selectedBrandId, selectedBrand } = useBrand();
  const [items, setItems] = useState<ContentItem[]>([]);
  const [selected, setSelected] = useState<ContentItem | null>(null);
  const [platformFilter, setPlatformFilter] = useState("all");
  const [formatFilter, setFormatFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const [genPlatform, setGenPlatform] = useState("instagram");
  const [genFormat, setGenFormat] = useState("reel");
  const [genPillar, setGenPillar] = useState("Skincare education");
  const [genTopic, setGenTopic] = useState("");
  const [generating, setGenerating] = useState(false);

  const [editHook, setEditHook] = useState("");
  const [editBody, setEditBody] = useState("");
  const [editCaption, setEditCaption] = useState("");
  const [editCta, setEditCta] = useState("");
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const list = await api.getContent({
        brand_id: selectedBrandId,
        platform: platformFilter,
        format: formatFilter,
      });
      setItems(list);
      if (list.length > 0) {
        const nextSel =
          (selected && list.find((i) => i.id === selected.id)) || list[0];
        selectItem(nextSel);
      } else {
        setSelected(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const selectItem = (item: ContentItem) => {
    setSelected(item);
    setEditHook(item.hook || "");
    setEditBody(item.body || "");
    setEditCaption(item.caption || "");
    setEditCta(item.cta || "");
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBrandId, platformFilter, formatFilter]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBrandId) return;
    setGenerating(true);
    try {
      const created = await api.generateContent({
        brand_id: selectedBrandId,
        platform: genPlatform,
        format: genFormat,
        pillar: genPillar,
        topic: genTopic,
      });
      setGenTopic("");
      setItems((prev) => [created, ...prev]);
      selectItem(created);
      showToast("New AI deliverable generated and queued for review.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await api.updateContent(selected.id, {
        hook: editHook,
        body: editBody,
        caption: editCaption,
        cta: editCta,
      });
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
      selectItem(updated);
      showToast(`Saved v${updated.version} edits.`);
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerate = async () => {
    if (!selected) return;
    setRegenerating(true);
    try {
      const updated = await api.regenerateContent(selected.id);
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
      selectItem(updated);
      showToast("Hook & caption refreshed by Content Agent.");
    } finally {
      setRegenerating(false);
    }
  };

  const handleDelete = async (id: number) => {
    await api.deleteContent(id);
    const remaining = items.filter((i) => i.id !== id);
    setItems(remaining);
    if (remaining.length > 0) selectItem(remaining[0]);
    else setSelected(null);
    showToast("Deliverable removed.");
  };

  return (
    <AppShell
      title="AI Content Studio"
      subtitle="Generate, inspect, edit, and regenerate Instagram & LinkedIn posts, Reels, Carousels, and Video Scripts."
    >
      {/* Quick Generator Bar */}
      <form
        onSubmit={handleGenerate}
        className="glass-panel grid gap-3 rounded-3xl p-4 sm:grid-cols-2 lg:grid-cols-6"
      >
        <select
          value={genPlatform}
          onChange={(e) => setGenPlatform(e.target.value)}
          className="glass-input rounded-xl px-3 py-2 text-xs font-semibold"
        >
          <option value="instagram" className="bg-white">
            Instagram
          </option>
          <option value="linkedin" className="bg-white">
            LinkedIn
          </option>
        </select>

        <select
          value={genFormat}
          onChange={(e) => setGenFormat(e.target.value)}
          className="glass-input rounded-xl px-3 py-2 text-xs font-semibold"
        >
          <option value="reel" className="bg-white">
            Reel Script
          </option>
          <option value="carousel" className="bg-white">
            Carousel Deck
          </option>
          <option value="video_script" className="bg-white">
            Talking-Head Video
          </option>
          <option value="post" className="bg-white">
            Static / Feed Post
          </option>
        </select>

        <select
          value={genPillar}
          onChange={(e) => setGenPillar(e.target.value)}
          className="glass-input rounded-xl px-3 py-2 text-xs font-semibold"
        >
          <option value="Skincare education" className="bg-white">
            Skincare education
          </option>
          <option value="Product demonstrations" className="bg-white">
            Product demonstrations
          </option>
          <option value="Customer experiences" className="bg-white">
            Customer experiences
          </option>
          <option value="Lifestyle and brand storytelling" className="bg-white">
            Lifestyle & storytelling
          </option>
        </select>

        <input
          value={genTopic}
          onChange={(e) => setGenTopic(e.target.value)}
          placeholder={`Topic for ${selectedBrand?.name || "brand"}...`}
          className="glass-input rounded-xl px-3.5 py-2 text-xs lg:col-span-2"
        />

        <button
          type="submit"
          disabled={generating || !selectedBrandId}
          className="glass-btn-primary inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
        >
          {generating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Wand2 className="h-3.5 w-3.5" />
          )}
          Generate Piece
        </button>
      </form>

      {toast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-700/25 bg-emerald-700/10 px-4 py-2 text-xs font-medium text-emerald-900">
          <Check className="h-3.5 w-3.5" /> {toast}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {["all", "instagram", "linkedin"].map((p) => (
            <button
              key={p}
              onClick={() => setPlatformFilter(p)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold capitalize transition ${
                platformFilter === p
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-900/10 bg-white/65 text-stone-600 hover:text-stone-900"
              }`}
            >
              {p === "all" ? "All Platforms" : p}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {["all", "reel", "carousel", "video_script", "post"].map((f) => (
            <button
              key={f}
              onClick={() => setFormatFilter(f)}
              className={`rounded-xl border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase transition ${
                formatFilter === f
                  ? "border-[#B45338] bg-[#B45338]/12 text-[#8F3D27]"
                  : "border-stone-900/10 bg-white/65 text-stone-600 hover:text-stone-900"
              }`}
            >
              {f.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Split Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left List */}
        <div className="space-y-2.5 lg:col-span-5 max-h-[680px] overflow-y-auto pr-1">
          {loading ? (
            <div className="glass-card h-40 animate-pulse rounded-2xl" />
          ) : items.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center text-xs text-stone-500">
              No deliverables match the selected filter.
            </div>
          ) : (
            items.map((item) => {
              const active = selected?.id === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => selectItem(item)}
                  className={`glass-card w-full rounded-2xl p-4 text-left transition ${
                    active
                      ? "border-[#B45338]/55 bg-white/90 ring-1 ring-[#B45338]/25"
                      : ""
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <PlatformBadge platform={item.platform} />
                      <FormatBadge format={item.format} />
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                  <h3 className="mt-2.5 text-sm font-bold text-stone-900">
                    {item.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-stone-600">
                    {item.hook}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-stone-500">
                    <span>{item.pillar}</span>
                    <span className="font-mono font-semibold text-[#2F6F5E]">
                      v{item.version} · QA {item.ai_quality_score}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right Studio Inspector */}
        <div className="lg:col-span-7">
          {!selected ? (
            <div className="glass-panel flex h-80 items-center justify-center rounded-3xl text-xs text-stone-500">
              Select a deliverable to edit scripts, slides, captions, and hashtags.
            </div>
          ) : (
            <div className="glass-panel space-y-5 rounded-3xl p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-900/10 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <PlatformBadge platform={selected.platform} />
                    <FormatBadge format={selected.format} />
                    <StatusBadge status={selected.status} />
                    <span className="font-mono text-[11px] text-stone-500">
                      {selected.scheduled_date || "Unscheduled"}
                    </span>
                  </div>
                  <h2 className="mt-2 text-lg font-bold text-stone-900">
                    {selected.title}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleRegenerate}
                    disabled={regenerating}
                    className="glass-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-stone-800"
                  >
                    {regenerating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5 text-[#2F6F5E]" />
                    )}
                    Regenerate Hook
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="glass-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    {saving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )}
                    Save v{selected.version + 1}
                  </button>
                  <button
                    onClick={() => handleDelete(selected.id)}
                    className="rounded-xl border border-stone-900/10 bg-white/75 p-2 text-stone-500 hover:border-rose-600/35 hover:text-rose-700"
                    title="Delete deliverable"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#9A422B]">
                  <Sparkles className="h-3.5 w-3.5" /> Opening Hook
                </label>
                <input
                  value={editHook}
                  onChange={(e) => setEditHook(e.target.value)}
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#2F6F5E]">
                  <Film className="h-3.5 w-3.5" /> Script / Core Body
                </label>
                <textarea
                  rows={5}
                  value={editBody}
                  onChange={(e) => setEditBody(e.target.value)}
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
                />
              </div>

              {/* Carousel Slides / Reel Scenes */}
              {selected.slides && selected.slides.length > 0 && (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-stone-800">
                    <Layers className="h-3.5 w-3.5 text-[#B45338]" /> Structured Slides / Scenes
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {selected.slides.map((sl, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-stone-900/10 bg-white/70 p-3"
                      >
                        <p className="font-mono text-[11px] font-bold text-[#2F6F5E]">
                          {sl.slide ? `Slide 0${sl.slide}` : String(sl.scene || `Beat ${idx + 1}`)}
                        </p>
                        {sl.headline && (
                          <p className="mt-1 text-xs font-bold text-stone-900">
                            {String(sl.headline)}
                          </p>
                        )}
                        {sl.visual && (
                          <p className="mt-1 text-[11px] font-medium text-[#9A422B]">
                            Visual: {String(sl.visual)}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-stone-600">
                          {String(sl.copy || "")}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-800">
                    Publish Caption
                  </label>
                  <textarea
                    rows={3}
                    value={editCaption}
                    onChange={(e) => setEditCaption(e.target.value)}
                    className="glass-input w-full rounded-xl px-3.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-800">
                    Call To Action (CTA)
                  </label>
                  <textarea
                    rows={3}
                    value={editCta}
                    onChange={(e) => setEditCta(e.target.value)}
                    className="glass-input w-full rounded-xl px-3.5 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-900/10 bg-white/60 p-3.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Hash className="h-3.5 w-3.5 text-stone-400" />
                  {(selected.hashtags || []).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-stone-900/10 bg-white/80 px-2 py-0.5 font-mono text-[11px] font-medium text-stone-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <p className="text-[11px] text-stone-500">
                  Visual: {selected.visual_direction}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
