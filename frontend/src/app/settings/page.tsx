"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  Database,
  KeyRound,
  RefreshCcw,
  Save,
  ShieldAlert,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBrand } from "@/components/BrandContext";
import { api } from "@/lib/api";

export default function SettingsPage() {
  const { refreshBrands } = useBrand();
  const [agencyName, setAgencyName] = useState("MediaSolace Showcase Agency");
  const [geminiKey, setGeminiKey] = useState("");
  const [tavilyKey, setTavilyKey] = useState("");
  const [geminiSet, setGeminiSet] = useState(false);
  const [tavilySet, setTavilySet] = useState(false);
  const [model, setModel] = useState("gemini-2.5-flash");
  const [demoMode, setDemoMode] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    api
      .getSettings()
      .then((s) => {
        setAgencyName(s.agency_name);
        setGeminiSet(s.gemini_api_key_set);
        setTavilySet(s.tavily_api_key_set);
        setModel(s.default_model);
        setDemoMode(s.demo_mode);
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      await api.updateSettings({
        agency_name: agencyName,
        ...(geminiKey ? { gemini_api_key: geminiKey } : {}),
        ...(tavilyKey ? { tavily_api_key: tavilyKey } : {}),
        default_model: model,
        demo_mode: demoMode,
      });
      setGeminiKey("");
      setTavilyKey("");
      await refreshBrands();
      const s = await api.getSettings();
      setGeminiSet(s.gemini_api_key_set);
      setTavilySet(s.tavily_api_key_set);
      setMessage("Workspace & AI provider configuration saved.");
    } finally {
      setSaving(false);
    }
  };

  const handleResetDemo = async () => {
    if (!confirm("Restore default GlowSkin & Veloce Brew demo workspace data?")) return;
    setResetting(true);
    try {
      const res = await api.resetDemo();
      await refreshBrands();
      setMessage(res.message);
    } finally {
      setResetting(false);
    }
  };

  return (
    <AppShell
      title="API & Workspace Settings"
      subtitle="Connect Gemini & Tavily API keys for live AI research and generation, or manage showcase demo state."
    >
      <div className="mx-auto max-w-3xl space-y-5">
        <form
          onSubmit={handleSave}
          className="glass-panel space-y-5 rounded-3xl p-6 sm:p-8"
        >
          <div className="flex items-center gap-2 border-b border-stone-900/10 pb-3">
            <KeyRound className="h-4 w-4 text-[#B45338]" />
            <h2 className="text-sm font-bold text-stone-900">
              Agency & AI Provider Configuration
            </h2>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-stone-700">
              Agency Workspace Name
            </label>
            <input
              value={agencyName}
              onChange={(e) => setAgencyName(e.target.value)}
              className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-700">Gemini API Key</span>
                <span
                  className={`font-mono text-[10px] font-semibold ${
                    geminiSet ? "text-emerald-700" : "text-amber-700"
                  }`}
                >
                  {geminiSet ? "Configured" : "Not Set (Demo Fallback)"}
                </span>
              </div>
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder={geminiSet ? "•••••••••••• (leave blank to keep)" : "AIza..."}
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-stone-700">Tavily Search Key</span>
                <span
                  className={`font-mono text-[10px] font-semibold ${
                    tavilySet ? "text-emerald-700" : "text-amber-700"
                  }`}
                >
                  {tavilySet ? "Configured" : "Not Set (Demo Fallback)"}
                </span>
              </div>
              <input
                type="password"
                value={tavilyKey}
                onChange={(e) => setTavilyKey(e.target.value)}
                placeholder={tavilySet ? "•••••••••••• (leave blank to keep)" : "tvly-..."}
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                Default Gemini Model
              </label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="glass-input w-full rounded-xl px-3.5 py-2.5 text-xs"
              >
                <option value="gemini-2.5-flash" className="bg-white">
                  gemini-2.5-flash (Fast Campaign Generation)
                </option>
                <option value="gemini-2.5-pro" className="bg-white">
                  gemini-2.5-pro (Deep Strategy & Research)
                </option>
              </select>
            </div>

            <div className="flex items-end">
              <label className="glass-card flex w-full cursor-pointer items-center justify-between rounded-xl px-4 py-2.5">
                <span className="text-xs font-semibold text-stone-700">
                  Label Illustrative Demo Outputs
                </span>
                <input
                  type="checkbox"
                  checked={demoMode}
                  onChange={(e) => setDemoMode(e.target.checked)}
                  className="h-4 w-4 accent-[#B45338]"
                />
              </label>
            </div>
          </div>

          {message && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-700/25 bg-emerald-700/10 px-4 py-2.5 text-xs font-medium text-emerald-900">
              <Check className="h-4 w-4" /> {message}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="glass-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-white"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save Configuration"}
            </button>
          </div>
        </form>

        {/* Showcase Reset & Stack Info */}
        <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-stone-900">
              <Database className="h-4 w-4 text-[#2F6F5E]" />
              GlowSkin Demo Showcase Data
            </div>
            <p className="text-xs text-stone-600">
              Restore the pristine 30-day GlowSkin campaign, 15 deliverables, 4 content pillars, and brand assets before a live demo.
            </p>
          </div>
          <button
            onClick={handleResetDemo}
            disabled={resetting}
            className="glass-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-[#9A422B]"
          >
            <RefreshCcw className={`h-3.5 w-3.5 ${resetting ? "animate-spin" : ""}`} />
            {resetting ? "Restoring..." : "Reset Demo Workspace"}
          </button>
        </div>

        <div className="glass-card flex items-start gap-3 rounded-2xl p-4 text-xs text-stone-600">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B45338]" />
          <p>
            <strong className="text-stone-900">Transparency Notice:</strong> When Gemini or Tavily API keys are not configured, CreativeFlow AI uses deterministic structured synthesis labeled as{" "}
            <em>Illustrative Demo Output</em> rather than claiming live web research or historical campaign performance.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
