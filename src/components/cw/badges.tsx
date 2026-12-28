import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS_META, type FieldStatus } from "@/lib/ndvi";
import { SEVERITY_META, type Severity } from "@/lib/demo-data";

const pill = "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap";

export function DemoBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm border border-warning/60 bg-sand px-1.5 whitespace-nowrap py-0.5 font-mono text-[0.65rem] font-medium uppercase tracking-wider text-warning-foreground",
        className,
      )}
    >
      <FlaskConical className="size-3" aria-hidden="true" />
      Demo data
    </span>
  );
}

export function DemoBanner() {
  return (
    <div className="border-b border-warning/40 bg-sand px-4 py-2 text-xs text-warning-foreground">
      <p className="mx-auto flex max-w-7xl items-start gap-2">
        <DemoBadge className="shrink-0" />
        <span className="min-w-0">
          Farmers, fields, vegetation values, alerts and weather shown here are simulated. No satellite imagery or
          live analysis is connected yet.
        </span>
      </p>
    </div>
  );
}

export function StatusBadge({ status, className }: { status: FieldStatus; className?: string }) {
  const meta = STATUS_META[status];
  return (
    <span className={cn(pill, meta.badge, className)}>
      <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  const meta = SEVERITY_META[severity];
  return <span className={cn(pill, meta.badge, className)}>{meta.label} severity</span>;
}
