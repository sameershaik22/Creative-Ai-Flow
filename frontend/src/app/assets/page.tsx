"use client";

import React, { useEffect, useState } from "react";
import { ImagePlus, Loader2, Tag, Trash2, UploadCloud } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBrand } from "@/components/BrandContext";
import { api, resolveAssetUrl } from "@/lib/api";
import type { Asset } from "@/lib/types";

const CATEGORIES = [
  { id: "all", label: "All Assets" },
  { id: "logo", label: "Brand Logos" },
  { id: "product_image", label: "Product Images" },
  { id: "reference_creative", label: "Reference Creatives" },
  { id: "campaign_asset", label: "Campaign Assets" },
];

export default function AssetsPage() {
  const { selectedBrandId, selectedBrand } = useBrand();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [category, setCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [uploadCat, setUploadCat] = useState("campaign_asset");
  const [tags, setTags] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const list = await api.getAssets(selectedBrandId, category);
      setAssets(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBrandId, category]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBrandId || !file || !name.trim()) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("brand_id", String(selectedBrandId));
      fd.append("name", name.trim());
      fd.append("category", uploadCat);
      fd.append("tags", tags);
      fd.append("notes", notes);
      fd.append("file", file);
      const created = await api.uploadAsset(fd);
      setAssets((prev) => [created, ...prev]);
      setName("");
      setTags("");
      setNotes("");
      setFile(null);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    await api.deleteAsset(id);
    setAssets((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <AppShell
      title="Creative Asset Library"
      subtitle="Central vault for brand logos, product renders, key-visual moodboards, and uploaded campaign files."
    >
      {/* Upload Bar */}
      <form
        onSubmit={handleUpload}
        className="glass-panel grid gap-3 rounded-3xl p-5 sm:grid-cols-2 lg:grid-cols-6 lg:items-end"
      >
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-stone-600">
            Asset Title *
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={`e.g., ${selectedBrand?.name || "Brand"} Bottle Shot`}
            className="glass-input w-full rounded-xl px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-stone-600">
            Category
          </label>
          <select
            value={uploadCat}
            onChange={(e) => setUploadCat(e.target.value)}
            className="glass-input w-full rounded-xl px-3 py-2 text-xs"
          >
            <option value="logo" className="bg-white">Brand Logo</option>
            <option value="product_image" className="bg-white">Product Image</option>
            <option value="reference_creative" className="bg-white">Reference Creative</option>
            <option value="campaign_asset" className="bg-white">Campaign Asset</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-stone-600">
            Tags (comma-separated)
          </label>
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="hero, instagram, 4:5"
            className="glass-input w-full rounded-xl px-3 py-2 text-xs"
          />
        </div>
        <div className="lg:col-span-2">
          <label className="mb-1 block text-[11px] font-semibold text-stone-600">
            Select Image / File *
          </label>
          <input
            type="file"
            required
            accept="image/*,.svg,.pdf"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="glass-input w-full rounded-xl px-3 py-1.5 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-[#B45338]/15 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-[#8F3D27]"
          />
        </div>
        <button
          type="submit"
          disabled={uploading || !selectedBrandId}
          className="glass-btn-primary inline-flex h-[38px] items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <UploadCloud className="h-3.5 w-3.5" />
          )}
          Upload Asset
        </button>
      </form>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
              category === c.id
                ? "border-stone-900 bg-stone-900 text-white"
                : "border-stone-900/10 bg-white/65 text-stone-600 hover:text-stone-900"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Asset Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card h-64 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : assets.length === 0 ? (
        <div className="glass-panel flex flex-col items-center justify-center rounded-3xl p-12 text-center">
          <ImagePlus className="h-8 w-8 text-stone-400" />
          <p className="mt-2 text-sm text-stone-600">
            No creative assets in this category yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {assets.map((asset) => (
            <div
              key={asset.id}
              className="glass-card group overflow-hidden rounded-3xl flex flex-col"
            >
              <div className="relative aspect-[16/11] w-full overflow-hidden bg-stone-200/60">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolveAssetUrl(asset.file_url)}
                  alt={asset.name}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full border border-stone-900/15 bg-white/85 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-stone-800 backdrop-blur-md">
                  {asset.category.replace("_", " ")}
                </span>
                <button
                  onClick={() => handleDelete(asset.id)}
                  className="absolute right-3 top-3 rounded-lg border border-stone-900/15 bg-white/85 p-1.5 text-stone-600 opacity-0 transition group-hover:opacity-100 hover:text-rose-700"
                  title="Delete asset"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-bold text-stone-900">
                      {asset.name}
                    </h3>
                    <span className="font-mono text-[11px] text-stone-500">
                      {asset.file_size}
                    </span>
                  </div>
                  {asset.notes && (
                    <p className="mt-1 text-xs text-stone-600">{asset.notes}</p>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <Tag className="h-3 w-3 text-stone-400" />
                  {(asset.tags || []).map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-stone-900/10 bg-white/80 px-2 py-0.5 font-mono text-[10px] font-medium text-stone-700"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
