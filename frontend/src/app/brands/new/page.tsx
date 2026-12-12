"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBrand } from "@/components/BrandContext";
import { api } from "@/lib/api";

export default function NewBrandPage() {
  const router = useRouter();
  const { refreshBrands, setSelectedBrandId } = useBrand();

  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("Premium Skincare & Clean Beauty");
  const [tagline, setTagline] = useState("");
  const [productsText, setProductsText] = useState("");
  const [targetMarket, setTargetMarket] = useState("");
  const [toneTags, setToneTags] = useState("Editorial, Warm, Modern, Trustworthy");
  const [formality, setFormality] = useState(60);
  const [warmth, setWarmth] = useState(75);
  const [boldness, setBoldness] = useState(70);
  const [guidelines, setGuidelines] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [platforms, setPlatforms] = useState<string[]>(["instagram", "linkedin"]);
  const [colors, setColors] = useState(["#B45338", "#2F6F5E", "#D4A373"]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const togglePlatform = (p: string) => {
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const created = await api.createBrand({
        name: name.trim(),
        industry: industry.trim(),
        tagline: tagline.trim(),
        products_services: productsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        target_market: targetMarket.trim(),
        tone_personality: {
          adjectives: toneTags
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          formality,
          warmth,
          boldness,
          avoid: ["Overpromising miracle claims"],
        },
        brand_colors: colors,
        guidelines: guidelines.trim(),
        website_url: websiteUrl.trim(),
        platforms: platforms.length ? platforms : ["instagram"],
      });
      await refreshBrands();
      setSelectedBrandId(created.id);
      router.push("/brands");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create brand");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      title="Create Client Brand Workspace"
      subtitle="Onboard a new agency client with voice attributes, products, visual palette, and channel targets."
      actions={
        <Link
          href="/brands"
          className="glass-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-stone-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Brands
        </Link>
      }
    >
      <form
        onSubmit={handleSubmit}
        className="glass-panel mx-auto max-w-4xl space-y-6 rounded-3xl p-6 sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700">
              Brand Name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Lumina Botanicals"
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700">
              Industry / Category *
            </label>
            <input
              required
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="e.g., Clean Beauty & Skincare"
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700">
              Brand Tagline
            </label>
            <input
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="One-line brand promise"
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700">
              Website URL
            </label>
            <input
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://example.com"
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-stone-700">
            Products & Services (comma-separated)
          </label>
          <input
            value={productsText}
            onChange={(e) => setProductsText(e.target.value)}
            placeholder="Daily Hydration Gel, Niacinamide 5% Serum, Invisible SPF 50"
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-stone-700">
            Target Market & Audience
          </label>
          <textarea
            rows={2}
            value={targetMarket}
            onChange={(e) => setTargetMarket(e.target.value)}
            placeholder="Urban working professionals aged 22-35 seeking minimal routines..."
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div className="glass-card rounded-2xl p-4 space-y-3">
            <p className="text-xs font-bold text-stone-900">Voice & Tone Sliders</p>
            <div>
              <div className="flex justify-between text-[11px] text-stone-600">
                <span>Casual</span>
                <span>Formality ({formality}%)</span>
                <span>Editorial</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={formality}
                onChange={(e) => setFormality(Number(e.target.value))}
                className="mt-1 w-full accent-[#B45338]"
              />
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-stone-600">
                <span>Clinical</span>
                <span>Warmth ({warmth}%)</span>
                <span>Conversational</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={warmth}
                onChange={(e) => setWarmth(Number(e.target.value))}
                className="mt-1 w-full accent-[#2F6F5E]"
              />
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-stone-600">
                <span>Subtle</span>
                <span>Boldness ({boldness}%)</span>
                <span>Provocative</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={boldness}
                onChange={(e) => setBoldness(Number(e.target.value))}
                className="mt-1 w-full accent-stone-800"
              />
            </div>
          </div>

          <div className="glass-card rounded-2xl p-4 space-y-4">
            <div>
              <p className="mb-2 text-xs font-bold text-stone-900">
                Target Social Platforms
              </p>
              <div className="flex gap-2">
                {["instagram", "linkedin"].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => togglePlatform(p)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold capitalize transition ${
                      platforms.includes(p)
                        ? "border-stone-900 bg-stone-900 text-white"
                        : "border-stone-900/12 bg-white/70 text-stone-600"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-bold text-stone-900">
                Brand Palette Hex Colors
              </p>
              <div className="flex items-center gap-3">
                {colors.map((c, idx) => (
                  <label key={idx} className="flex items-center gap-1.5 text-xs text-stone-700">
                    <input
                      type="color"
                      value={c}
                      onChange={(e) => {
                        const next = [...colors];
                        next[idx] = e.target.value;
                        setColors(next);
                      }}
                      className="h-8 w-8 cursor-pointer rounded-lg border border-stone-900/15 bg-transparent"
                    />
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-700">
                Tone Adjectives (comma-separated)
              </label>
              <input
                value={toneTags}
                onChange={(e) => setToneTags(e.target.value)}
                className="glass-input w-full rounded-xl px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-stone-700">
            Brand Guidelines & Visual Direction Notes
          </label>
          <textarea
            rows={3}
            value={guidelines}
            onChange={(e) => setGuidelines(e.target.value)}
            placeholder="Describe visual style, dos/don'ts, and messaging constraints..."
            className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-rose-600/30 bg-rose-600/10 px-4 py-2.5 text-xs text-rose-800">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3">
          <Link
            href="/brands"
            className="glass-btn-secondary rounded-xl px-5 py-2.5 text-xs font-semibold text-stone-700"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="glass-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Create Brand Workspace
          </button>
        </div>
      </form>
    </AppShell>
  );
}
