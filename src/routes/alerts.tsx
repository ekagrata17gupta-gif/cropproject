import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AppShell } from "@/components/cw/AppShell";
import { AlertCard } from "@/components/cw/AlertCard";
import { useCropStore } from "@/state/crop-store";

export const Route = createFileRoute("/alerts")({
  validateSearch: z.object({ show: z.string().optional(), severity: z.string().optional() }),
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

  const counts = {
    open: alerts.filter((a) => !a.reviewedAt).length,
    reviewed: alerts.filter((a) => a.reviewedAt).length,
    all: alerts.length,
  };
  const visible = alerts.filter(
    (a) =>
      (show === "all" || (show === "open" ? !a.reviewedAt : Boolean(a.reviewedAt))) &&
      (severity === "any" || a.severity === severity),
  );

  return (
    <AppShell
      title="Alert management"
      description="Fields where the vegetation index changed unusually against their own recent trend. Reasons listed are possibilities to verify on the ground, not diagnoses."
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
        <Select
          value={severity}
          onValueChange={(v) => void navigate({ to: ".", search: (prev) => ({ ...prev, severity: v }), replace: true })}
        >
          <SelectTrigger className="w-full bg-card sm:w-52" aria-label="Filter by severity">
            <SelectValue>{severity === "any" ? "Any severity" : `${severity[0]?.toUpperCase()}${severity.slice(1)} severity`}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any severity</SelectItem>
            <SelectItem value="high">High severity</SelectItem>
            <SelectItem value="medium">Medium severity</SelectItem>
            <SelectItem value="low">Low severity</SelectItem>
          </SelectContent>
        </Select>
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
            <AlertCard key={a.id} alert={a} field={fields.find((f) => f.id === a.fieldId)} />
          ))}
        </div>
      )}
    </AppShell>
  );
}
