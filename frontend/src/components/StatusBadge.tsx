"use client";

import React from "react";

const STATUS_MAP: Record<
  string,
  { label: string; className: string; dot: string }
> = {
  approved: {
    label: "Approved",
    className: "bg-emerald-700/10 text-emerald-800 border-emerald-700/25",
    dot: "bg-emerald-600",
  },
  scheduled: {
    label: "Scheduled",
    className: "bg-teal-700/10 text-teal-800 border-teal-700/25",
    dot: "bg-teal-600",
  },
  pending_approval: {
    label: "Pending Approval",
    className: "bg-amber-700/10 text-amber-800 border-amber-700/25",
    dot: "bg-amber-600",
  },
  revision_requested: {
    label: "Revision Needed",
    className: "bg-rose-700/10 text-rose-800 border-rose-700/25",
    dot: "bg-rose-600",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-700/10 text-red-800 border-red-700/25",
    dot: "bg-red-600",
  },
  draft: {
    label: "Draft",
    className: "bg-stone-600/10 text-stone-700 border-stone-600/20",
    dot: "bg-stone-500",
  },
  active: {
    label: "Active Sprint",
    className: "bg-[#B45338]/12 text-[#8F3D27] border-[#B45338]/30",
    dot: "bg-[#B45338]",
  },
  review: {
    label: "In Review",
    className: "bg-amber-700/10 text-amber-800 border-amber-700/25",
    dot: "bg-amber-600",
  },
};

export function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_MAP[status] || {
    label: status.replace(/_/g, " "),
    className: "bg-stone-500/10 text-stone-700 border-stone-400/25",
    dot: "bg-stone-500",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide backdrop-blur-sm ${cfg.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

export function PlatformBadge({ platform }: { platform: string }) {
  const isIg = platform.toLowerCase() === "instagram";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
        isIg
          ? "border-[#C26A5A]/30 bg-[#C26A5A]/12 text-[#8B3B2E]"
          : "border-stone-700/25 bg-stone-800/10 text-stone-800"
      }`}
    >
      {platform}
    </span>
  );
}

export function FormatBadge({ format }: { format: string }) {
  return (
    <span className="inline-flex items-center rounded-md border border-stone-900/12 bg-white/70 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-stone-700">
      {format.replace(/_/g, " ")}
    </span>
  );
}
