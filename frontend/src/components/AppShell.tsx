"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Compass,
  FolderKanban,
  Images,
  LayoutDashboard,
  Menu,
  Plus,
  Search,
  Settings,
  Sparkles,
  Wand2,
  Workflow,
  X,
} from "lucide-react";
import { useBrand } from "./BrandContext";

const NAV_GROUPS = [
  {
    label: "Command Center",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/campaigns", label: "AI Campaigns", icon: Workflow },
    ],
  },
  {
    label: "Brand Intelligence",
    items: [
      { href: "/brands", label: "Brand Workspaces", icon: Briefcase },
      { href: "/research", label: "AI Brand Research", icon: Search },
      { href: "/strategy", label: "Creative Strategist", icon: Compass },
    ],
  },
  {
    label: "Creative Operations",
    items: [
      { href: "/content-studio", label: "Content Studio", icon: Wand2 },
      { href: "/calendar", label: "Campaign Calendar", icon: CalendarDays },
      { href: "/assets", label: "Asset Library", icon: Images },
      { href: "/approvals", label: "Human Approvals", icon: CheckCircle2 },
      { href: "/settings", label: "Settings", icon: Settings },
    ],
  },
];

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { brands, selectedBrand, setSelectedBrandId, modeStatus } = useBrand();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-5">
        {/* Brand Header */}
        <Link href="/dashboard" className="flex items-center gap-3 px-1">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1C1917] to-[#B45338] shadow-md">
            <Sparkles className="h-5 w-5 text-white" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#F4F1EA] bg-emerald-600" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight text-stone-900">
                CreativeFlow
              </span>
              <span className="rounded-md border border-[#B45338]/30 bg-[#B45338]/12 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#8F3D27]">
                AI
              </span>
            </div>
            <p className="text-[11px] text-stone-500">Agency Campaign OS</p>
          </div>
        </Link>

        {/* Active Client Brand Switcher */}
        <div className="glass-card rounded-xl p-3">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-widest text-stone-500">
              Active Client Brand
            </span>
            <Link
              href="/brands/new"
              className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#9A422B] hover:text-[#7C321F]"
            >
              <Plus className="h-3 w-3" /> New
            </Link>
          </div>
          <select
            value={selectedBrand?.id || ""}
            onChange={(e) => setSelectedBrandId(Number(e.target.value))}
            className="glass-input w-full rounded-lg px-2.5 py-2 text-xs font-semibold text-stone-900"
          >
            {brands.length === 0 ? (
              <option value="">Connecting workspace...</option>
            ) : (
              brands.map((b) => (
                <option key={b.id} value={b.id} className="bg-white text-stone-900">
                  {b.name} · {b.industry.split("&")[0].trim()}
                </option>
              ))
            )}
          </select>
          {selectedBrand && (
            <div className="mt-2 flex items-center gap-1.5">
              {(selectedBrand.brand_colors || []).slice(0, 4).map((hex, i) => (
                <span
                  key={i}
                  className="h-2.5 w-2.5 rounded-full border border-stone-900/20"
                  style={{ backgroundColor: hex }}
                />
              ))}
              <span className="ml-auto truncate text-[10px] font-medium text-stone-500">
                {(selectedBrand.platforms || []).join(" · ")}
              </span>
            </div>
          )}
        </div>

        {/* Navigation Groups */}
        <nav className="space-y-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-stone-400">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    pathname === item.href ||
                    (item.href !== "/dashboard" && pathname.startsWith(item.href));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`group flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-all ${
                        active
                          ? "bg-stone-900 text-white shadow-sm"
                          : "text-stone-600 hover:bg-white/75 hover:text-stone-900"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 transition-colors ${
                          active
                            ? "text-[#E69A83]"
                            : "text-stone-400 group-hover:text-stone-700"
                        }`}
                      />
                      <span>{item.label}</span>
                      {active && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#E69A83]" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Engine Status */}
      <div className="mt-6 space-y-2">
        <Link
          href="/settings"
          className="glass-card block rounded-xl p-3 transition hover:border-[#B45338]/35"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-800">
              AI Engine Mode
            </span>
            <span
              className={`h-2 w-2 rounded-full ${
                modeStatus.connected ? "bg-emerald-600" : "bg-amber-600"
              }`}
            />
          </div>
          <p className="mt-1 text-[11px] text-stone-500">
            {modeStatus.gemini
              ? "Live Gemini + Tavily Connected"
              : modeStatus.connected
              ? "Illustrative Demo Mode · Add Keys"
              : "Waiting for API on :8000"}
          </p>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="relative flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 p-3 lg:block">
        <div className="glass-panel h-full overflow-y-auto rounded-2xl">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-stone-950/35 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="glass-panel relative z-10 h-full w-72 overflow-y-auto">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-1.5 text-stone-500 hover:bg-stone-900/10 hover:text-stone-900"
            >
              <X className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col p-3 lg:py-3 lg:pl-0 lg:pr-4">
        <header className="glass-panel mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="glass-btn-secondary rounded-xl p-2 text-stone-700 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-bold tracking-tight text-stone-900 sm:text-xl">
                  {title}
                </h1>
                {selectedBrand && (
                  <span className="hidden rounded-full border border-stone-900/10 bg-white/75 px-2.5 py-0.5 text-[11px] font-semibold text-stone-700 sm:inline-flex items-center gap-1.5">
                    <FolderKanban className="h-3 w-3 text-[#B45338]" />
                    {selectedBrand.name}
                  </span>
                )}
              </div>
              {subtitle && (
                <p className="mt-0.5 text-xs text-stone-600 sm:text-[13px]">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {actions}
            <Link
              href="/campaigns"
              className="glass-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Run AI Workflow
            </Link>
          </div>
        </header>

        <main className="flex-1 space-y-5 pb-8">{children}</main>
      </div>
    </div>
  );
}
