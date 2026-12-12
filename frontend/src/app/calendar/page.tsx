"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  X,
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

export default function CalendarPage() {
  const { selectedBrandId } = useBrand();
  const [items, setItems] = useState<ContentItem[]>([]);
  const [platformFilter, setPlatformFilter] = useState("all");
  const [viewDate, setViewDate] = useState(() => new Date());
  const [activeItem, setActiveItem] = useState<ContentItem | null>(null);
  const [newDate, setNewDate] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const list = await api.getContent({
      brand_id: selectedBrandId,
      platform: platformFilter,
    });
    setItems(list);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBrandId, platformFilter]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const daysGrid = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: { dateStr: string | null; dayNum: number | null }[] = [];
    for (let i = 0; i < startWeekday; i++) cells.push({ dateStr: null, dayNum: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(month + 1).padStart(2, "0");
      const dd = String(d).padStart(2, "0");
      cells.push({ dateStr: `${year}-${mm}-${dd}`, dayNum: d });
    }
    return cells;
  }, [year, month]);

  const itemsByDate = useMemo(() => {
    const map: Record<string, ContentItem[]> = {};
    for (const item of items) {
      if (item.scheduled_date) {
        map[item.scheduled_date] = map[item.scheduled_date] || [];
        map[item.scheduled_date].push(item);
      }
    }
    return map;
  }, [items]);

  const monthLabel = viewDate.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  const handleReschedule = async () => {
    if (!activeItem || !newDate) return;
    setSaving(true);
    try {
      const updated = await api.updateContent(activeItem.id, {
        scheduled_date: newDate,
      });
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
      setActiveItem(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      title="Campaign Content Calendar"
      subtitle="30-day publishing cadence with platform filters, status pills, and instant rescheduling."
      actions={
        <div className="flex items-center gap-1.5">
          {["all", "instagram", "linkedin"].map((p) => (
            <button
              key={p}
              onClick={() => setPlatformFilter(p)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold capitalize transition ${
                platformFilter === p
                  ? "border-stone-900 bg-stone-900 text-white"
                  : "border-stone-900/10 bg-white/70 text-stone-600"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      }
    >
      {/* Month Controls */}
      <div className="glass-panel flex items-center justify-between rounded-2xl px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <CalendarDays className="h-5 w-5 text-[#B45338]" />
          <h2 className="text-base font-bold text-stone-900">{monthLabel}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewDate(new Date(year, month - 1, 1))}
            className="glass-btn-secondary rounded-xl p-2 text-stone-700"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewDate(new Date())}
            className="glass-btn-secondary rounded-xl px-3 py-1.5 text-xs font-semibold text-stone-700"
          >
            Today
          </button>
          <button
            onClick={() => setViewDate(new Date(year, month + 1, 1))}
            className="glass-btn-secondary rounded-xl p-2 text-stone-700"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="glass-panel overflow-hidden rounded-3xl p-4">
        <div className="grid grid-cols-7 gap-2 pb-2 text-center font-mono text-[11px] font-semibold uppercase tracking-wider text-stone-500">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-7">
          {daysGrid.map((cell, idx) => {
            const dayItems = cell.dateStr ? itemsByDate[cell.dateStr] || [] : [];
            return (
              <div
                key={idx}
                className={`min-h-[112px] rounded-2xl border p-2 transition ${
                  cell.dateStr
                    ? "border-stone-900/10 bg-white/55 hover:border-stone-900/20"
                    : "border-transparent bg-transparent opacity-30"
                }`}
              >
                {cell.dayNum && (
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-stone-600">
                      {cell.dayNum}
                    </span>
                    {dayItems.length > 0 && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#B45338]" />
                    )}
                  </div>
                )}
                <div className="space-y-1.5">
                  {dayItems.map((it) => (
                    <button
                      key={it.id}
                      onClick={() => {
                        setActiveItem(it);
                        setNewDate(it.scheduled_date || "");
                      }}
                      className={`w-full rounded-xl border p-2 text-left transition hover:scale-[1.01] ${
                        it.platform === "instagram"
                          ? "border-[#C26A5A]/30 bg-[#C26A5A]/12"
                          : "border-[#2F6F5E]/30 bg-[#2F6F5E]/10"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[9px] font-bold uppercase text-stone-700">
                          {it.platform === "instagram" ? "IG" : "LI"} · {it.format}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-[11px] font-semibold leading-tight text-stone-900">
                        {it.title}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Upcoming List View for quick inspection */}
      <div className="glass-panel rounded-2xl p-5">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-stone-900">
          <Clock className="h-4 w-4 text-[#2F6F5E]" /> Scheduled Timeline ({items.length} deliverables)
        </h3>
        <div className="grid gap-2.5 md:grid-cols-2">
          {items.map((it) => (
            <button
              key={it.id}
              onClick={() => {
                setActiveItem(it);
                setNewDate(it.scheduled_date || "");
              }}
              className="glass-card flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-left"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <PlatformBadge platform={it.platform} />
                  <FormatBadge format={it.format} />
                </div>
                <p className="mt-1 truncate text-xs font-bold text-stone-900">
                  {it.title}
                </p>
              </div>
              <div className="shrink-0 text-right space-y-1">
                <p className="font-mono text-[11px] font-semibold text-[#9A422B]">
                  {it.scheduled_date || "TBD"}
                </p>
                <StatusBadge status={it.status} />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Modal to Inspect & Reschedule */}
      {activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/35 p-4 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-lg rounded-3xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <PlatformBadge platform={activeItem.platform} />
                  <FormatBadge format={activeItem.format} />
                  <StatusBadge status={activeItem.status} />
                </div>
                <h3 className="mt-2 text-base font-bold text-stone-900">
                  {activeItem.title}
                </h3>
              </div>
              <button
                onClick={() => setActiveItem(null)}
                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-900/10 hover:text-stone-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-stone-700">
              <strong className="text-stone-900">Hook: </strong>
              {activeItem.hook}
            </p>
            <p className="text-xs leading-relaxed text-stone-700">
              <strong className="text-stone-900">Caption: </strong>
              {activeItem.caption}
            </p>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-stone-700">
                Reschedule Publish Date
              </label>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="glass-input w-full rounded-xl px-3.5 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setActiveItem(null)}
                className="glass-btn-secondary rounded-xl px-4 py-2 text-xs font-semibold text-stone-700"
              >
                Close
              </button>
              <button
                onClick={handleReschedule}
                disabled={saving}
                className="glass-btn-primary rounded-xl px-5 py-2 text-xs font-semibold text-white"
              >
                {saving ? "Saving..." : "Update Schedule"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
