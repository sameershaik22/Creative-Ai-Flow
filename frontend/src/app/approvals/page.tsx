"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  History,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useBrand } from "@/components/BrandContext";
import {
  FormatBadge,
  PlatformBadge,
  StatusBadge,
} from "@/components/StatusBadge";
import { api } from "@/lib/api";
import type { ApprovalLog, ContentItem } from "@/lib/types";

export default function ApprovalsPage() {
  const { selectedBrandId, selectedBrand } = useBrand();
  const [items, setItems] = useState<ContentItem[]>([]);
  const [logs, setLogs] = useState<ApprovalLog[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<ContentItem | null>(null);
  const [comment, setComment] = useState("");
  const [reviewer, setReviewer] = useState("Sarah Jenkins (Creative Director)");
  const [acting, setActing] = useState(false);

  const load = async () => {
    const res = await api.getApprovals(selectedBrandId);
    setItems(res.items);
    setLogs(res.logs);
    if (res.items.length > 0) {
      setSelected((prev) =>
        prev ? res.items.find((i) => i.id === prev.id) || res.items[0] : res.items[0]
      );
    } else {
      setSelected(null);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBrandId]);

  const filtered = items.filter((i) =>
    statusFilter === "all" ? true : i.status === statusFilter
  );

  const handleAction = async (action: string) => {
    if (!selected) return;
    setActing(true);
    try {
      const res = await api.actApproval(selected.id, action, comment, reviewer);
      setItems((prev) => prev.map((i) => (i.id === res.item.id ? res.item : i)));
      setSelected(res.item);
      setLogs((prev) => [res.log, ...prev]);
      setComment("");
    } finally {
      setActing(false);
    }
  };

  return (
    <AppShell
      title="Human Approval System"
      subtitle="Keep agency Creative Directors in full control: inspect platform previews, request revisions, or approve for calendar."
    >
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: `All (${items.length})` },
            {
              id: "pending_approval",
              label: `Pending (${
                items.filter((i) => i.status === "pending_approval").length
              })`,
            },
            {
              id: "revision_requested",
              label: `Revision Needed (${
                items.filter((i) => i.status === "revision_requested").length
              })`,
            },
            {
              id: "approved",
              label: `Approved (${
                items.filter((i) => i.status === "approved").length
              })`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab.id
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-900/10 bg-white/65 text-stone-600 hover:text-stone-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-stone-500">Reviewer:</span>
          <input
            value={reviewer}
            onChange={(e) => setReviewer(e.target.value)}
            className="glass-input rounded-xl px-3 py-1.5 text-xs w-60"
          />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Queue Column */}
        <div className="space-y-2.5 lg:col-span-4 max-h-[680px] overflow-y-auto pr-1">
          {filtered.map((item) => {
            const active = selected?.id === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSelected(item)}
                className={`glass-card w-full rounded-2xl p-4 text-left ${
                  active ? "border-[#B45338]/55 bg-white/90 ring-1 ring-[#B45338]/25" : ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <PlatformBadge platform={item.platform} />
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-2 text-sm font-bold text-stone-900">
                  {item.title}
                </p>
                <div className="mt-2 flex items-center justify-between text-[11px] text-stone-500">
                  <span>{item.format.replace("_", " ")}</span>
                  <span className="font-mono font-semibold text-[#2F6F5E]">
                    QA {item.ai_quality_score}/10
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Review Desk + Social Mockup */}
        <div className="space-y-5 lg:col-span-8">
          {!selected ? (
            <div className="glass-panel flex h-72 items-center justify-center rounded-3xl text-xs text-stone-500">
              Select a deliverable from the queue to inspect and approve.
            </div>
          ) : (
            <>
              <div className="glass-panel grid gap-6 rounded-3xl p-6 md:grid-cols-2">
                {/* Editorial Social Mockup Card */}
                <div className="rounded-2xl border border-stone-900/12 bg-white/90 p-4 shadow-md">
                  <div className="flex items-center justify-between border-b border-stone-900/10 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#1C1917] to-[#B45338] text-xs font-bold text-white">
                        {(selectedBrand?.name || "GS").slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-stone-900">
                          {selectedBrand?.name || "GlowSkin"}
                        </p>
                        <p className="text-[10px] capitalize text-stone-500">
                          {selected.platform} · {selected.format.replace("_", " ")}
                        </p>
                      </div>
                    </div>
                    <FormatBadge format={selected.format} />
                  </div>

                  {/* Mock Visual Frame */}
                  <div className="mt-3 flex min-h-[145px] flex-col justify-between rounded-xl border border-stone-900/10 bg-gradient-to-br from-[#F3EAE2] via-[#F7F4EE] to-[#E3EDE8] p-4">
                    <span className="w-fit rounded-full border border-stone-900/10 bg-white/80 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#9A422B]">
                      {selected.pillar}
                    </span>
                    <p className="mt-3 text-sm font-bold leading-snug text-stone-900">
                      “{selected.hook}”
                    </p>
                    <p className="mt-2 text-[11px] text-stone-600">
                      Visual: {selected.visual_direction}
                    </p>
                  </div>

                  <div className="mt-3 space-y-2 text-xs">
                    <p className="text-stone-700 leading-relaxed">
                      {selected.caption}
                    </p>
                    <p className="font-semibold text-[#2F6F5E]">
                      CTA: {selected.cta}
                    </p>
                    <p className="font-mono text-[11px] text-[#9A422B]">
                      {(selected.hashtags || []).join(" ")}
                    </p>
                  </div>
                </div>

                {/* Creative Director Controls */}
                <div className="flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <StatusBadge status={selected.status} />
                      <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-700/25 bg-emerald-700/10 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-800">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        AI Brand Fit: {selected.ai_quality_score}/10
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-stone-900">
                      {selected.title}
                    </h2>

                    <div className="rounded-xl border border-stone-900/10 bg-white/70 p-3 text-xs text-stone-700">
                      <p className="font-bold text-stone-900">Script / Concept Notes</p>
                      <p className="mt-1 whitespace-pre-line leading-relaxed">
                        {selected.body}
                      </p>
                    </div>

                    {selected.review_notes && (
                      <div className="rounded-xl border border-amber-700/25 bg-amber-700/10 p-3 text-xs text-amber-900">
                        <strong className="text-amber-950">Latest Review Note: </strong>
                        {selected.review_notes}
                      </div>
                    )}

                    <div>
                      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                        <MessageSquare className="h-3.5 w-3.5" /> Add Feedback / Approval Note
                      </label>
                      <textarea
                        rows={3}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="e.g., Approved for Tuesday slot, or tighten first 2s hook..."
                        className="glass-input w-full rounded-xl px-3.5 py-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => handleAction("approved")}
                      disabled={acting}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-700/35 bg-emerald-700/12 px-3 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-700/20 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleAction("revision_requested")}
                      disabled={acting}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-700/35 bg-amber-700/12 px-3 py-2.5 text-xs font-bold text-amber-800 hover:bg-amber-700/20 disabled:opacity-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Revise
                    </button>
                    <button
                      onClick={() => handleAction("rejected")}
                      disabled={acting}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-700/35 bg-rose-700/12 px-3 py-2.5 text-xs font-bold text-rose-800 hover:bg-rose-700/20 disabled:opacity-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              </div>

              {/* Audit Trail */}
              <div className="glass-panel rounded-2xl p-5">
                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-700">
                  <History className="h-4 w-4 text-[#B45338]" /> Human Approval Audit Trail
                </h3>
                <div className="space-y-2 max-h-52 overflow-y-auto">
                  {logs.map((log) => (
                    <div
                      key={log.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-900/10 bg-white/65 px-3.5 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <StatusBadge status={log.action} />
                        <span className="font-semibold text-stone-900">
                          {log.reviewer_name}
                        </span>
                        <span className="text-stone-600">— {log.comment}</span>
                      </div>
                      <span className="font-mono text-[10px] text-stone-500">
                        v{log.version_snapshot}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}
