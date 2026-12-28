import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { ArrowRight, Check, FilterX, MapPinPlus, ScanSearch, Sprout, TriangleAlert, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppShell, Panel } from "@/components/cw/AppShell";
import { FieldMap } from "@/components/cw/FieldMap";
import { FilterSelect } from "@/components/cw/FilterSelect";
import { NdviChart, formatDate } from "@/components/cw/NdviChart";
import { WeatherSummary } from "@/components/cw/WeatherCard";
import { DemoBadge, SeverityBadge, StatusBadge } from "@/components/cw/badges";
import { useCropStore } from "@/state/crop-store";
import { averageTrend, DEMO_AS_OF, latestObservation } from "@/lib/demo-data";
import { ALERT_FILTER_LABEL, filterFields, parseAlertFilter, uniqueSorted, type AlertFilter } from "@/lib/filters";
import { STATUS_META, type FieldStatus } from "@/lib/ndvi";

export const Route = createFileRoute("/dashboard")({
  validateSearch: z.object({
    crop: z.string().optional(),
    village: z.string().optional(),
    alert: z.string().optional(),
  }),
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
const ALERT_OPTIONS = (["open", "reviewed", "none"] as const).map((value) => ({ value, label: ALERT_FILTER_LABEL[value] }));

function Dashboard() {
  const { fields: allFields, alerts: allAlerts, setReviewed } = useCropStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const crop = search.crop ?? "any";
  const village = search.village ?? "any";
  const alert: AlertFilter = parseAlertFilter(search.alert);
  const filtered = crop !== "any" || village !== "any" || alert !== "any";
  const setFilter = (patch: { crop?: string; village?: string; alert?: string }) =>
    void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true });

  const fields = useMemo(
    () => filterFields(allFields, allAlerts, { crop, village, alert }),
    [allFields, allAlerts, crop, village, alert],
  );
  const alerts = useMemo(() => {
    const ids = new Set(fields.map((f) => f.id));
    return allAlerts
      .filter((a) => ids.has(a.fieldId))
      .sort((a, b) => Number(Boolean(a.reviewedAt)) - Number(Boolean(b.reviewedAt)));
  }, [allAlerts, fields]);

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
      avgNdvi: ndviCount ? ndviSum / ndviCount : null,
    };
  }, [fields]);

  const trend = useMemo(() => averageTrend(fields), [fields]);
  const selected = fields.find((f) => f.id === selectedId);
  const selectedLatest = selected ? latestObservation(selected) : undefined;
  const selectedAlerts = selected ? allAlerts.filter((a) => a.fieldId === selected.id) : [];
  const openCount = alerts.filter((a) => !a.reviewedAt).length;
  const share = (n: number) => (fields.length ? Math.round((n / fields.length) * 100) : 0);

  const cards = [
    { label: "Registered farmers", value: stats.farmers, note: "Members with at least one field", icon: Users },
    { label: "Monitored parcels", value: fields.length, note: `${stats.acres.toFixed(1)} acres in total`, icon: Sprout },
    {
      label: "Fields requiring attention",
      value: stats.counts.attention,
      note: `${stats.counts.watch} more on watch`,
      icon: TriangleAlert,
      alert: stats.counts.attention > 0,
    },
    {
      label: "Average vegetation index",
      value: stats.avgNdvi === null ? "—" : stats.avgNdvi.toFixed(2),
      note: `Latest reading, ${formatDate(DEMO_AS_OF, "d MMM")}`,
      icon: ScanSearch,
    },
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
      <section aria-label="Filters" className="mb-4 rounded-xl border bg-card p-3 shadow-card">
        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_auto]">
          <FilterSelect
            label="Filter by crop type"
            anyLabel="All crops"
            value={crop}
            options={uniqueSorted(allFields.map((f) => f.crop)).map((c) => ({ value: c, label: c }))}
            onChange={(v) => setFilter({ crop: v })}
          />
          <FilterSelect
            label="Filter by location"
            anyLabel="All villages"
            value={village}
            options={uniqueSorted(allFields.map((f) => f.village)).map((v) => ({ value: v, label: v }))}
            onChange={(v) => setFilter({ village: v })}
          />
          <FilterSelect
            label="Filter by alert status"
            anyLabel={ALERT_FILTER_LABEL.any}
            value={alert}
            options={ALERT_OPTIONS}
            onChange={(v) => setFilter({ alert: v })}
          />
          <Button
            variant="outline"
            className="h-10 sm:col-span-3 lg:col-span-1"
            disabled={!filtered}
            onClick={() => setFilter({ crop: "any", village: "any", alert: "any" })}
          >
            <FilterX aria-hidden="true" />
            Clear filters
          </Button>
        </div>
        <p className="mt-2 px-1 text-xs text-muted-foreground" aria-live="polite">
          Showing <span className="font-mono text-foreground">{fields.length}</span> of{" "}
          <span className="font-mono text-foreground">{allFields.length}</span> parcels. Filters apply to the numbers,
          map, chart and alerts below.
        </p>
      </section>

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
          description="Tap a parcel to see its details. Drag to move, use + and − to zoom. Parcel shapes and positions are simulated."
          action={<DemoBadge />}
        >
          <div className="relative">
            <FieldMap fields={fields} selectedId={selected?.id ?? null} onSelect={setSelectedId} className="h-[22rem] lg:h-[28rem]" />
            {fields.length === 0 && (
              <p className="absolute inset-x-6 top-1/2 z-10 -translate-y-1/2 rounded-lg border bg-card p-4 text-center text-sm text-muted-foreground shadow-card">
                No parcels match these filters.
              </p>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
            {ORDER.map((s) => (
              <span key={s} className="flex items-center gap-1.5">
                <span className={`size-2.5 rounded-sm ${STATUS_META[s].dot}`} aria-hidden="true" />
                {STATUS_META[s].label} ({stats.counts[s]})
              </span>
            ))}
          </div>

          <div className="mt-3 rounded-lg border bg-muted/50 p-3.5 sm:p-4" aria-live="polite" aria-label="Selected parcel">
            {selected ? (
              <div>
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-base font-medium text-foreground">{selected.id}</span>
                      <StatusBadge status={selected.status} />
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {selected.farmerName} · {selected.village}, {selected.district}
                    </p>
                  </div>
                  <Button variant="ghost" size="icon" className="size-8 shrink-0" aria-label="Close parcel details" onClick={() => setSelectedId(null)}>
                    <X aria-hidden="true" />
                  </Button>
                </div>
                <div className="mt-3 grid gap-4 md:grid-cols-2">
                  <dl className="grid grid-cols-2 content-start gap-x-4 gap-y-3 text-sm">
                    <div>
                      <dt className="text-xs text-muted-foreground">Crop</dt>
                      <dd className="font-medium text-foreground">{selected.crop}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Area</dt>
                      <dd className="font-mono text-foreground">{selected.areaAcres} acres</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Vegetation index</dt>
                      <dd className="font-mono text-foreground">{selectedLatest ? selectedLatest.ndvi.toFixed(2) : "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Last observed</dt>
                      <dd className="text-foreground">{selectedLatest ? formatDate(selectedLatest.date, "d MMM") : "Not yet"}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Contact</dt>
                      <dd className="font-mono text-foreground">{selected.phone}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Alerts</dt>
                      <dd className="text-foreground">
                        {selectedAlerts.length === 0
                          ? "None"
                          : `${selectedAlerts.filter((a) => !a.reviewedAt).length} open, ${selectedAlerts.filter((a) => a.reviewedAt).length} reviewed`}
                      </dd>
                    </div>
                  </dl>
                  <div className="rounded-md border bg-card p-2">
                    {selected.observations.length > 0 ? (
                      <NdviChart
                        data={selected.observations.map((o) => ({ date: o.date, ndvi: o.ndvi }))}
                        series={[{ key: "ndvi", label: "Vegetation index", color: "var(--chart-1)" }]}
                        height={150}
                      />
                    ) : (
                      <p className="grid h-[150px] place-items-center px-4 text-center text-sm text-muted-foreground">
                        No observations yet. The trend appears after the first observation.
                      </p>
                    )}
                  </div>
                </div>
                <Button asChild size="sm" className="mt-3">
                  <Link to="/fields/$fieldId" params={{ fieldId: selected.id }}>
                    Open full field details
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No parcel selected. Tap a parcel on the map to see its details here.</p>
            )}
          </div>
        </Panel>

        <div className="grid content-start gap-4">
          <Panel title="Crop monitoring statistics" action={<DemoBadge />}>
            <div className="flex h-3 overflow-hidden rounded-full bg-muted" role="img" aria-label="Share of fields by monitoring status">
              {ORDER.map((s) =>
                stats.counts[s] ? <span key={s} className={STATUS_META[s].dot} style={{ width: `${share(stats.counts[s])}%` }} /> : null,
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
                    {stats.counts[s]} <span className="text-muted-foreground">({share(stats.counts[s])}%)</span>
                  </dd>
                </div>
              ))}
              <div className="flex items-center justify-between gap-3 border-t pt-2.5">
                <dt className="text-muted-foreground">Observations recorded</dt>
                <dd className="font-mono text-foreground">{stats.observations}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Open alerts</dt>
                <dd className="font-mono text-foreground">{openCount}</dd>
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
          description="Average vegetation index per observation date for the parcels shown. Higher means denser, greener crop cover."
          action={<DemoBadge />}
        >
          {stats.observations > 0 ? (
            <NdviChart
              data={trend}
              series={[
                { key: "all", label: "All parcels shown", color: "var(--chart-1)" },
                { key: "flagged", label: "On watch or needing attention", color: "var(--chart-2)", dashed: true },
              ]}
              height={300}
            />
          ) : (
            <p className="grid h-[300px] place-items-center rounded-lg border border-dashed px-6 text-center text-sm text-muted-foreground">
              No observations for the parcels shown.
            </p>
          )}
        </Panel>

        <Panel
          title="Recent alerts"
          description={`${openCount} open, ${alerts.length - openCount} reviewed`}
          action={
            <Link to="/alerts" className="text-xs font-medium text-primary underline-offset-4 hover:underline">
              Manage all
            </Link>
          }
        >
          {alerts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No alerts for the parcels shown.</p>
          ) : (
            <ul className="-my-1 divide-y">
              {alerts.slice(0, 6).map((a) => {
                const f = allFields.find((x) => x.id === a.fieldId);
                return (
                  <li key={a.id} className="py-3">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedId(a.fieldId)}
                        className="font-mono text-sm font-medium text-primary underline-offset-4 hover:underline"
                        aria-label={`Show ${a.fieldId} on the map`}
                      >
                        {a.fieldId}
                      </button>
                      <SeverityBadge severity={a.severity} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {f ? `${f.crop} · ${f.village} · ` : ""}
                      {formatDate(a.observedOn, "d MMM")} · index {a.ndviBefore.toFixed(2)} → {a.ndviAfter.toFixed(2)}
                    </p>
                    {a.reviewedAt ? (
                      <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-success">
                        <Check className="size-3.5" aria-hidden="true" />
                        Reviewed {formatDate(a.reviewedAt, "d MMM")}
                      </p>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-2 h-7"
                        onClick={() => {
                          setReviewed(a.id, true);
                          toast.success(`Alert ${a.id} marked as reviewed`);
                        }}
                      >
                        <Check aria-hidden="true" />
                        Mark as reviewed
                      </Button>
                    )}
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
