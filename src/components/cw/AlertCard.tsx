import { Link } from "@tanstack/react-router";
import { ArrowDownRight, Check, CloudSun, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { QUALITY_NOTE, type Alert, type Field } from "@/lib/demo-data";
import { useCropStore } from "@/state/crop-store";
import { SeverityBadge } from "./badges";
import { formatDate } from "./NdviChart";

export function AlertCard({ alert, field, showField = true }: { alert: Alert; field: Field | undefined; showField?: boolean }) {
  const { setReviewed } = useCropStore();
  const reviewed = Boolean(alert.reviewedAt);
  const change = alert.ndviAfter - alert.ndviBefore;

  return (
    <article
      className={`rounded-xl border bg-card p-4 shadow-card sm:p-5 ${reviewed ? "opacity-80" : ""}`}
      aria-label={`Alert ${alert.id} for field ${alert.fieldId}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <SeverityBadge severity={alert.severity} />
        {reviewed ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-success/25 bg-success/12 px-2.5 py-0.5 text-xs font-medium text-success">
            <Check className="size-3" aria-hidden="true" />
            Reviewed {alert.reviewedAt ? formatDate(alert.reviewedAt, "d MMM") : ""}
          </span>
        ) : (
          <span className="rounded-full border px-2.5 py-0.5 text-xs font-medium text-muted-foreground">Open</span>
        )}
        <span className="ml-auto font-mono text-xs text-muted-foreground">{alert.id}</span>
      </div>

      {showField && (
        <p className="mt-3 text-sm">
          <Link
            to="/fields/$fieldId"
            params={{ fieldId: alert.fieldId }}
            className="font-mono font-medium text-primary underline-offset-4 hover:underline"
          >
            {alert.fieldId}
          </Link>
          {field && (
            <span className="text-muted-foreground">
              {" "}
              · {field.crop} · {field.farmerName} · {field.village}
            </span>
          )}
        </p>
      )}

      <p className="mt-2 text-sm text-foreground">{alert.summary}</p>

      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs text-muted-foreground">Date of observation</dt>
          <dd className="mt-0.5 font-medium text-foreground">{formatDate(alert.observedOn)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Vegetation index change</dt>
          <dd className="mt-0.5 flex flex-wrap items-center gap-x-2 font-mono font-medium text-foreground">
            <span className="whitespace-nowrap">
              {alert.ndviBefore.toFixed(2)} → {alert.ndviAfter.toFixed(2)}
            </span>
            <span className="inline-flex items-center text-destructive">
              <ArrowDownRight className="size-3.5" aria-hidden="true" />
              {Math.abs(change).toFixed(2)}
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Observation quality</dt>
          <dd className="mt-0.5 flex items-center gap-1.5 font-medium text-foreground">
            <CloudSun className="size-4 text-earth" aria-hidden="true" />
            {alert.quality}
          </dd>
          <dd className="text-xs text-muted-foreground">{QUALITY_NOTE[alert.quality]}</dd>
        </div>
      </dl>

      <div className="mt-4 rounded-lg bg-muted px-3.5 py-3">
        <p className="text-xs font-semibold text-foreground">Possible reasons (not confirmed)</p>
        <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-muted-foreground">
          {alert.reasons.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {reviewed ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setReviewed(alert.id, false);
              toast(`Alert ${alert.id} reopened`);
            }}
          >
            <RotateCcw aria-hidden="true" />
            Reopen alert
          </Button>
        ) : (
          <Button
            size="sm"
            onClick={() => {
              setReviewed(alert.id, true);
              toast.success(`Alert ${alert.id} marked as reviewed`);
            }}
          >
            <Check aria-hidden="true" />
            Mark as reviewed
          </Button>
        )}
        {showField && (
          <Button variant="ghost" size="sm" asChild>
            <Link to="/fields/$fieldId" params={{ fieldId: alert.fieldId }}>
              View field
            </Link>
          </Button>
        )}
      </div>
    </article>
  );
}
