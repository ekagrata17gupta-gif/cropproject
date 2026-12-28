import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { BellRing, LayoutDashboard, MapPinPlus, Smartphone, Sprout, type LucideIcon } from "lucide-react";
import { Logo } from "./Logo";
import { DemoBanner } from "./badges";
import { useCropStore } from "@/state/crop-store";
import { ORGANISATION } from "@/lib/demo-data";

type NavTo = "/dashboard" | "/fields" | "/alerts" | "/onboarding" | "/farmer";
const NAV: { to: NavTo; label: string; short: string; icon: LucideIcon }[] = [
  { to: "/dashboard", label: "Dashboard", short: "Dashboard", icon: LayoutDashboard },
  { to: "/fields", label: "Fields", short: "Fields", icon: Sprout },
  { to: "/alerts", label: "Alerts", short: "Alerts", icon: BellRing },
  { to: "/onboarding", label: "Register a field", short: "Register", icon: MapPinPlus },
  { to: "/farmer", label: "Farmer view", short: "Farmer", icon: Smartphone },
];

export function AppShell({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { alerts } = useCropStore();
  const open = alerts.filter((a) => !a.reviewedAt).length;

  return (
    <div className="min-h-screen bg-background lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-sidebar text-sidebar-foreground lg:flex">
        <Link to="/" className="px-5 py-5" aria-label="CropWatch from Orbit home">
          <Logo tone="light" />
        </Link>
        <nav className="flex-1 space-y-1 px-3 py-2" aria-label="Main">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-sidebar-foreground/85 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground" }}
            >
              <item.icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {item.to === "/alerts" && open > 0 && (
                <span className="rounded-full bg-sidebar-primary px-2 py-0.5 font-mono text-[0.7rem] font-medium text-sidebar-primary-foreground">
                  {open}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="border-t border-sidebar-border px-5 py-4 text-xs">
          <p className="text-sidebar-foreground/60">Organisation</p>
          <p className="mt-0.5 font-medium text-sidebar-accent-foreground">{ORGANISATION}</p>
        </div>
      </aside>

      <header className="flex items-center justify-between border-b bg-card px-4 py-3 lg:hidden">
        <Link to="/" aria-label="CropWatch from Orbit home">
          <Logo />
        </Link>
      </header>

      <DemoBanner />

      <main className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:px-8 lg:pb-12">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">{title}</h1>
            {description && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
        </div>
        {children}
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
        aria-label="Main"
      >
        {NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="relative flex flex-col items-center gap-1 px-1 py-2.5 text-[0.68rem] font-medium text-muted-foreground"
            activeProps={{ className: "text-primary" }}
          >
            <item.icon className="size-5" aria-hidden="true" />
            {item.short}
            {item.to === "/alerts" && open > 0 && (
              <span className="absolute right-[22%] top-1.5 rounded-full bg-destructive px-1.5 font-mono text-[0.6rem] leading-4 text-destructive-foreground">
                {open}
              </span>
            )}
          </Link>
        ))}
      </nav>
    </div>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  className = "",
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border bg-card shadow-card ${className}`}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-3 border-b px-4 py-3 sm:px-5">
          <div className="min-w-0">
            {title && <h2 className="font-sans text-sm font-semibold text-foreground">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}
