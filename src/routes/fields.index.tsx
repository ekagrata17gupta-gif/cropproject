import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { MapPinPlus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AppShell } from "@/components/cw/AppShell";
import { StatusBadge } from "@/components/cw/badges";
import { useCropStore } from "@/state/crop-store";
import { latestObservation } from "@/lib/demo-data";
import { STATUS_META, type FieldStatus } from "@/lib/ndvi";

export const Route = createFileRoute("/fields/")({
  validateSearch: z.object({ q: z.string().optional(), status: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Registered fields | CropWatch from Orbit" },
      { name: "description", content: "All registered field parcels with farmer, crop, area and monitoring status. Demo data." },
      { property: "og:title", content: "Registered fields | CropWatch from Orbit" },
      { property: "og:description", content: "All registered field parcels with farmer, crop, area and monitoring status." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Fields,
});

const STATUSES: FieldStatus[] = ["attention", "watch", "healthy", "pending"];

function Fields() {
  const { fields } = useCropStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const q = search.q ?? "";
  const status = STATUSES.find((s) => s === search.status) ?? "any";

  const needle = q.trim().toLowerCase();
  const visible = fields
    .filter((f) => status === "any" || f.status === status)
    .filter(
      (f) =>
        !needle ||
        [f.id, f.farmerName, f.village, f.crop].some((v) => v.toLowerCase().includes(needle)),
    )
    .sort((a, b) => STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status) || a.id.localeCompare(b.id));

  return (
    <AppShell
      title="Registered fields"
      description={`${fields.length} parcels registered. Open a field to see its vegetation history and alerts.`}
      actions={
        <Button asChild>
          <Link to="/onboarding">
            <MapPinPlus aria-hidden="true" />
            Register a field
          </Link>
        </Button>
      }
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={q}
            onChange={(e) => {
              const value = e.target.value;
              void navigate({ to: ".", search: (prev) => ({ ...prev, q: value }), replace: true });
            }}
            placeholder="Search by field ID, farmer, village or crop"
            aria-label="Search fields"
            className="bg-card pl-9"
          />
        </div>
        <Select
          value={status}
          onValueChange={(v) => void navigate({ to: ".", search: (prev) => ({ ...prev, status: v }), replace: true })}
        >
          <SelectTrigger className="w-full bg-card sm:w-60" aria-label="Filter by monitoring status">
            <SelectValue>{status === "any" ? "Any status" : STATUS_META[status].label}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any status</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {STATUS_META[s].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card px-6 py-14 text-center">
          <p className="font-medium text-foreground">No fields match your search</p>
          <p className="mt-1 text-sm text-muted-foreground">Check the spelling or clear the filters.</p>
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((f) => {
            const latest = latestObservation(f);
            return (
              <li key={f.id}>
                <Link
                  to="/fields/$fieldId"
                  params={{ fieldId: f.id }}
                  className="block rounded-xl border bg-card p-4 shadow-card transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-medium text-foreground">{f.id}</span>
                    <StatusBadge status={f.status} />
                  </div>
                  <p className="mt-2 truncate font-medium text-foreground">{f.farmerName}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {f.village}, {f.district}
                  </p>
                  <dl className="mt-3 grid grid-cols-3 gap-2 border-t pt-3 text-xs">
                    <div>
                      <dt className="text-muted-foreground">Crop</dt>
                      <dd className="mt-0.5 font-medium text-foreground">{f.crop}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Area</dt>
                      <dd className="mt-0.5 font-mono text-foreground">{f.areaAcres} ac</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Index</dt>
                      <dd className="mt-0.5 font-mono text-foreground">{latest ? latest.ndvi.toFixed(2) : "—"}</dd>
                    </div>
                  </dl>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </AppShell>
  );
}
