import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { FilterSelect } from "@/components/cw/FilterSelect";
import { uniqueSorted } from "@/lib/filters";
import { AppShell } from "@/components/cw/AppShell";
import { AlertCard } from "@/components/cw/AlertCard";
import { useCropStore } from "@/state/crop-store";

export const Route = createFileRoute("/alerts")({
  validateSearch: z.object({
    show: z.string().optional(),
    severity: z.string().optional(),
    crop: z.string().optional(),
    village: z.string().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Alert management | CropWatch from Orbit" },
      { name: "description", content: "Review fields showing unusual vegetation changes, with severity, observation quality and possible reasons. Demo data." },
      { property: "og:title", content: "Alert management | CropWatch from Orbit" },
      { property: "og:description", content: "Review fields showing unusual vegetation changes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Alerts,
});

const TABS = [
  { value: "open", label: "Open" },
  { value: "reviewed", label: "Reviewed" },
  { value: "all", label: "All" },
] as const;

function Alerts() {
  const { alerts, fields } = useCropStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const show = TABS.some((t) => t.value === search.show) ? (search.show ?? "open") : "open";
  const severity = ["high", "medium", "low"].includes(search.severity ?? "") ? (search.severity ?? "any") : "any";

  const crop = search.crop ?? "any";
  const village = search.village ?? "any";
  const fieldOf = (id: string) => fields.find((f) => f.id === id);
  const set = (patch: { severity?: string; crop?: string; village?: string }) =>
    void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true });

  // Severity, crop and village narrow the list; the tabs then split it by alert status.
  const scoped = alerts.filter((a) => {
    const f = fieldOf(a.fieldId);
    return (
      (severity === "any" || a.severity === severity) &&
      (crop === "any" || f?.crop === crop) &&
      (village === "any" || f?.village === village)
    );
  });
  const counts = {
    open: scoped.filter((a) => !a.reviewedAt).length,
    reviewed: scoped.filter((a) => a.reviewedAt).length,
    all: scoped.length,
  };
  const visible = scoped.filter((a) => show === "all" || (show === "open" ? !a.reviewedAt : Boolean(a.reviewedAt)));

  return (
    <AppShell
      title="Alert management"
      description="Fields where the vegetation index changed unusually against their own recent trend. Reasons listed are possibilities to verify on the ground, not diagnoses."
    >
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex rounded-lg border bg-card p-1" role="tablist" aria-label="Alert status">
          {TABS.map((t) => (
            <button
              key={t.value}
              role="tab"
              aria-selected={show === t.value}
              onClick={() => void navigate({ to: ".", search: (prev) => ({ ...prev, show: t.value }), replace: true })}
              className={`flex-1 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors sm:flex-none ${
                show === t.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label} <span className="font-mono text-xs opacity-80">{counts[t.value]}</span>
            </button>
          ))}
        </div>
        <div className="grid gap-2 sm:grid-cols-3 lg:w-[34rem]">
          <FilterSelect
            label="Filter by severity"
            anyLabel="Any severity"
            value={severity}
            options={[
              { value: "high", label: "High severity" },
              { value: "medium", label: "Medium severity" },
              { value: "low", label: "Low severity" },
            ]}
            onChange={(v) => set({ severity: v })}
          />
          <FilterSelect
            label="Filter by crop type"
            anyLabel="All crops"
            value={crop}
            options={uniqueSorted(fields.map((f) => f.crop)).map((c) => ({ value: c, label: c }))}
            onChange={(v) => set({ crop: v })}
          />
          <FilterSelect
            label="Filter by location"
            anyLabel="All villages"
            value={village}
            options={uniqueSorted(fields.map((f) => f.village)).map((v) => ({ value: v, label: v }))}
            onChange={(v) => set({ village: v })}
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card px-6 py-14 text-center">
          <p className="font-medium text-foreground">No alerts match these filters</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {show === "open" ? "Every alert in this view has been reviewed." : "Try a different status or severity."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {visible.map((a) => (
            <AlertCard key={a.id} alert={a} field={fieldOf(a.fieldId)} />
          ))}
        </div>
      )}
    </AppShell>
  );
}
