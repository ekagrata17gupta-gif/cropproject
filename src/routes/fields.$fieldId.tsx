import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, MapPin, Phone, TrendingDown, TrendingUp, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppShell, Panel } from "@/components/cw/AppShell";
import { AlertCard } from "@/components/cw/AlertCard";
import { FieldMap } from "@/components/cw/FieldMap";
import { NdviChart, formatDate } from "@/components/cw/NdviChart";
import { DemoBadge, StatusBadge } from "@/components/cw/badges";
import { useCropStore } from "@/state/crop-store";
import { fieldCentroid, latestObservation, QUALITY_NOTE } from "@/lib/demo-data";

export const Route = createFileRoute("/fields/$fieldId")({
  head: ({ params }) => ({
    meta: [
      { title: `Field ${params.fieldId} | CropWatch from Orbit` },
      { name: "description", content: `Farmer, crop, area, vegetation history and alerts for field ${params.fieldId}. Demo data.` },
      { property: "og:title", content: `Field ${params.fieldId} | CropWatch from Orbit` },
      { property: "og:description", content: `Vegetation history and alerts for field ${params.fieldId}.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FieldDetails,
});

const STATUS_TEXT = {
  healthy: "The vegetation index is following the expected upward trend for this crop.",
  watch: "The vegetation index has dipped against the recent trend. Keep this field under watch.",
  attention: "The vegetation index has fallen sharply against the recent trend. A field visit is advised.",
  pending: "This field is registered and waiting for its first observation. No vegetation data is available yet.",
} as const;

function FieldDetails() {
  const { fieldId } = Route.useParams();
  const { fields, alerts } = useCropStore();
  const field = fields.find((f) => f.id === fieldId);

  if (!field) {
    return (
      <AppShell title="Field not found">
        <div className="rounded-xl border border-dashed bg-card px-6 py-14 text-center">
          <p className="font-medium text-foreground">
            There is no field with the ID <span className="font-mono">{fieldId}</span>
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            Fields registered during this preview are kept only until the page is reloaded.
          </p>
          <Button asChild className="mt-5">
            <Link to="/fields">See all fields</Link>
          </Button>
        </div>
      </AppShell>
    );
  }

  const latest = latestObservation(field);
  const previous = field.observations[field.observations.length - 2];
  const change = latest && previous ? latest.ndvi - previous.ndvi : null;
  const [lat, lng] = fieldCentroid(field);
  const fieldAlerts = alerts.filter((a) => a.fieldId === field.id);

  return (
    <AppShell
      title={`Field ${field.id}`}
      description={`${field.crop} · ${field.areaAcres} acres · ${field.village}, ${field.district}`}
      actions={
        <Button asChild variant="outline">
          <Link to="/fields">
            <ArrowLeft aria-hidden="true" />
            All fields
          </Link>
        </Button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Monitoring status" action={<DemoBadge />}>
          <StatusBadge status={field.status} className="text-sm" />
          <p className="mt-3 text-sm text-muted-foreground">{STATUS_TEXT[field.status]}</p>
          <div className="mt-5 border-t pt-4">
            <p className="text-xs text-muted-foreground">Current vegetation index (NDVI)</p>
            {latest ? (
              <>
                <p className="mt-1 flex items-baseline gap-3">
                  <span className="font-mono text-5xl font-medium text-foreground">{latest.ndvi.toFixed(2)}</span>
                  {change !== null && (
                    <span className={`inline-flex items-center gap-1 font-mono text-sm ${change < 0 ? "text-destructive" : "text-success"}`}>
                      {change < 0 ? <TrendingDown className="size-4" aria-hidden="true" /> : <TrendingUp className="size-4" aria-hidden="true" />}
                      {change >= 0 ? "+" : "−"}
                      {Math.abs(change).toFixed(2)}
                    </span>
                  )}
                </p>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Observed {formatDate(latest.date)} · {latest.quality}. {QUALITY_NOTE[latest.quality]}
                </p>
              </>
            ) : (
              <p className="mt-1 font-mono text-3xl text-muted-foreground">—</p>
            )}
          </div>
        </Panel>

        <Panel title="Farmer">
          <dl className="space-y-3.5 text-sm">
            <div className="flex gap-3">
              <User className="mt-0.5 size-4 shrink-0 text-sage" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Name</dt>
                <dd className="font-medium text-foreground">{field.farmerName}</dd>
                <dd className="font-mono text-xs text-muted-foreground">Member {field.farmerId}</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-sage" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Contact</dt>
                <dd className="font-mono text-foreground">{field.phone}</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-sage" aria-hidden="true" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">Village and district</dt>
                <dd className="text-foreground">
                  {field.village}, {field.district}
                </dd>
              </div>
            </div>
          </dl>
          <p className="mt-4 text-xs text-muted-foreground">
            Other fields of this farmer:{" "}
            {fields.filter((f) => f.farmerId === field.farmerId && f.id !== field.id).length === 0
              ? "none"
              : fields
                  .filter((f) => f.farmerId === field.farmerId && f.id !== field.id)
                  .map((f) => (
                    <Link key={f.id} to="/fields/$fieldId" params={{ fieldId: f.id }} className="mr-2 font-mono text-primary underline-offset-4 hover:underline">
                      {f.id}
                    </Link>
                  ))}
          </p>
        </Panel>

        <Panel title="Field">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3.5 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Field ID</dt>
              <dd className="font-mono font-medium text-foreground">{field.id}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Crop type</dt>
              <dd className="font-medium text-foreground">{field.crop}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Area</dt>
              <dd className="font-mono text-foreground">
                {field.areaAcres} acres
                <span className="text-muted-foreground"> ({(field.areaAcres * 0.4047).toFixed(2)} ha)</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Registered</dt>
              <dd className="text-foreground">{formatDate(field.registeredOn)}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs text-muted-foreground">Location (centre of field)</dt>
              <dd className="font-mono text-foreground">
                {lat.toFixed(5)}° N, {lng.toFixed(5)}° E
              </dd>
              {field.boundaryApproximate && (
                <dd className="mt-0.5 text-xs text-muted-foreground">Boundary is approximate, drawn from a single point and the stated area.</dd>
              )}
            </div>
          </dl>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel
          className="lg:col-span-2"
          title="Historical vegetation trend"
          description="Vegetation index (NDVI) per observation date for this field."
          action={<DemoBadge />}
        >
          {field.observations.length > 0 ? (
            <NdviChart
              data={field.observations.map((o) => ({ date: o.date, ndvi: o.ndvi }))}
              series={[{ key: "ndvi", label: "Vegetation index", color: "var(--chart-1)" }]}
              height={300}
            />
          ) : (
            <div className="grid h-60 place-items-center rounded-lg border border-dashed text-center">
              <div className="px-6">
                <p className="font-medium text-foreground">No observations yet</p>
                <p className="mt-1 text-sm text-muted-foreground">The trend will appear here after the first observation is recorded.</p>
              </div>
            </div>
          )}
        </Panel>
        <Panel title="Field boundary" description="Simulated position." action={<DemoBadge />}>
          <FieldMap fields={[field]} selectedId={field.id} className="h-[18.75rem]" />
        </Panel>
      </div>

      <section className="mt-6">
        <h2 className="text-xl font-semibold text-foreground">Recent alerts</h2>
        {fieldAlerts.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed bg-card px-5 py-8 text-center text-sm text-muted-foreground">
            No alerts have been raised for this field.
          </p>
        ) : (
          <div className="mt-3 grid gap-4 xl:grid-cols-2">
            {fieldAlerts.map((a) => (
              <AlertCard key={a.id} alert={a} field={field} showField={false} />
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}
