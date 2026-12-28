import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPinPlus, ScanSearch, Sprout, TriangleAlert, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppShell, Panel } from "@/components/cw/AppShell";
import { FieldMap } from "@/components/cw/FieldMap";
import { NdviChart, formatDate } from "@/components/cw/NdviChart";
import { WeatherSummary } from "@/components/cw/WeatherCard";
import { DemoBadge, SeverityBadge, StatusBadge } from "@/components/cw/badges";
import { useCropStore } from "@/state/crop-store";
import { averageTrend, DEMO_AS_OF, latestObservation } from "@/lib/demo-data";
import { STATUS_META, type FieldStatus } from "@/lib/ndvi";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Analyst dashboard | CropWatch from Orbit" },
      { name: "description", content: "Overview of registered farmers, monitored parcels, vegetation trends, alerts and weather. Demo data." },
      { property: "og:title", content: "Analyst dashboard | CropWatch from Orbit" },
      { property: "og:description", content: "Overview of registered farmers, monitored parcels, vegetation trends and alerts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

const ORDER: FieldStatus[] = ["healthy", "watch", "attention", "pending"];

function Dashboard() {
  const { fields, alerts } = useCropStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const counts: Record<FieldStatus, number> = { healthy: 0, watch: 0, attention: 0, pending: 0 };
    let ndviSum = 0;
    let ndviCount = 0;
    let observations = 0;
    fields.forEach((f) => {
      counts[f.status] += 1;
      observations += f.observations.length;
      const latest = latestObservation(f);
      if (latest) {
        ndviSum += latest.ndvi;
        ndviCount += 1;
      }
    });
    return {
      counts,
      observations,
      farmers: new Set(fields.map((f) => f.farmerId)).size,
      acres: fields.reduce((a, f) => a + f.areaAcres, 0),
      avgNdvi: ndviCount ? ndviSum / ndviCount : 0,
    };
  }, [fields]);

  const trend = useMemo(() => averageTrend(fields), [fields]);
  const selected = fields.find((f) => f.id === selectedId);
  const openAlerts = alerts.filter((a) => !a.reviewedAt);

  const cards = [
    { label: "Registered farmers", value: stats.farmers, note: "Members with at least one field", icon: Users },
    { label: "Monitored parcels", value: fields.length, note: `${stats.acres.toFixed(1)} acres in total`, icon: Sprout },
    {
      label: "Fields requiring attention",
      value: stats.counts.attention,
      note: `${stats.counts.watch} more on watch`,
      icon: TriangleAlert,
      alert: true,
    },
    { label: "Average vegetation index", value: stats.avgNdvi.toFixed(2), note: `Latest reading, ${formatDate(DEMO_AS_OF, "d MMM")}`, icon: ScanSearch },
  ];

  return (
    <AppShell
      title="Analyst dashboard"
      description={`Monitoring overview for the rabi season. Last simulated observation: ${formatDate(DEMO_AS_OF)}.`}
      actions={
        <Button asChild>
          <Link to="/onboarding">
            <MapPinPlus aria-hidden="true" />
            Register a field
          </Link>
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border bg-card p-4 shadow-card">
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 text-xs font-medium text-muted-foreground">{c.label}</p>
              <c.icon className={`size-4 shrink-0 ${c.alert ? "text-destructive" : "text-sage"}`} aria-hidden="true" />
            </div>
            <p className={`mt-2 font-mono text-3xl font-medium ${c.alert ? "text-destructive" : "text-foreground"}`}>{c.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{c.note}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel
          className="lg:col-span-2"
          title="Registered field parcels"
          description="Select a parcel to see its summary. Parcel shapes and positions are simulated."
          action={<DemoBadge />}
        >
          <FieldMap fields={fields} selectedId={selectedId} onSelect={setSelectedId} className="h-[22rem] lg:h-[33rem]" />
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
            {ORDER.map((s) => (
              <span key={s} className="flex items-center gap-1.5">
                <span className={`size-2.5 rounded-sm ${STATUS_META[s].dot}`} aria-hidden="true" />
                {STATUS_META[s].label} ({stats.counts[s]})
              </span>
            ))}
          </div>
          <div className="mt-3 rounded-lg border bg-muted/50 p-3.5" aria-live="polite">
            {selected ? (
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-medium text-foreground">{selected.id}</span>
                    <StatusBadge status={selected.status} />
                  </p>
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {selected.crop} · {selected.areaAcres} acres · {selected.farmerName} · {selected.village}
                  </p>
                </div>
                <Button asChild size="sm" variant="outline" className="shrink-0">
                  <Link to="/fields/$fieldId" params={{ fieldId: selected.id }}>
                    Details
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No parcel selected. Tap a parcel on the map.</p>
            )}
          </div>
        </Panel>

        <div className="grid gap-4">
          <Panel title="Crop monitoring statistics" action={<DemoBadge />}>
            <div className="flex h-3 overflow-hidden rounded-full bg-muted" role="img" aria-label="Share of fields by monitoring status">
              {ORDER.map((s) =>
                stats.counts[s] ? (
                  <span key={s} className={STATUS_META[s].dot} style={{ width: `${(stats.counts[s] / fields.length) * 100}%` }} />
                ) : null,
              )}
            </div>
            <dl className="mt-4 space-y-2.5 text-sm">
              {ORDER.map((s) => (
                <div key={s} className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 text-muted-foreground">
                    <span className={`size-2 rounded-full ${STATUS_META[s].dot}`} aria-hidden="true" />
                    {STATUS_META[s].label}
                  </dt>
                  <dd className="font-mono text-foreground">
                    {stats.counts[s]}{" "}
                    <span className="text-muted-foreground">({Math.round((stats.counts[s] / fields.length) * 100)}%)</span>
                  </dd>
                </div>
              ))}
              <div className="flex items-center justify-between gap-3 border-t pt-2.5">
                <dt className="text-muted-foreground">Observations recorded</dt>
                <dd className="font-mono text-foreground">{stats.observations}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Open alerts</dt>
                <dd className="font-mono text-foreground">{openAlerts.length}</dd>
              </div>
            </dl>
          </Panel>
          <Panel title="Weather">
            <WeatherSummary />
          </Panel>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel
          className="lg:col-span-2"
          title="NDVI trend"
          description="Average vegetation index per observation date. Higher means denser, greener crop cover."
          action={<DemoBadge />}
        >
          <NdviChart
            data={trend}
            series={[
              { key: "all", label: "All fields", color: "var(--chart-1)" },
              { key: "flagged", label: "Fields on watch or needing attention", color: "var(--chart-2)", dashed: true },
            ]}
            height={300}
          />
        </Panel>

        <Panel
          title="Recent alerts"
          action={
            <Link to="/alerts" className="text-xs font-medium text-primary underline-offset-4 hover:underline">
              View all
            </Link>
          }
        >
          {openAlerts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No open alerts. Every alert has been reviewed.</p>
          ) : (
            <ul className="-my-1 divide-y">
              {openAlerts.slice(0, 5).map((a) => {
                const f = fields.find((x) => x.id === a.fieldId);
                return (
                  <li key={a.id} className="py-3">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        to="/fields/$fieldId"
                        params={{ fieldId: a.fieldId }}
                        className="font-mono text-sm font-medium text-primary underline-offset-4 hover:underline"
                      >
                        {a.fieldId}
                      </Link>
                      <SeverityBadge severity={a.severity} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {f ? `${f.crop} · ${f.village} · ` : ""}
                      {formatDate(a.observedOn, "d MMM")} · index {a.ndviBefore.toFixed(2)} → {a.ndviAfter.toFixed(2)}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>
    </AppShell>
  );
}
