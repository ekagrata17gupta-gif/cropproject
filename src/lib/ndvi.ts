export type FieldStatus = "healthy" | "watch" | "attention" | "pending";

export const WATCH_DROP = 0.06;
export const ATTENTION_DROP = 0.15;

/**
 * Monitoring status from a field's vegetation index history (oldest first).
 * Compares the latest value with the best of the three observations before it.
 */
export function classifyTrend(values: number[]): FieldStatus {
  const latest = values[values.length - 1];
  if (latest === undefined || values.length < 2) return "pending";
  const reference = Math.max(...values.slice(-4, -1));
  const drop = reference - latest;
  if (drop >= ATTENTION_DROP) return "attention";
  if (drop >= WATCH_DROP) return "watch";
  return "healthy";
}

export const STATUS_META: Record<
  FieldStatus,
  { label: string; farmerLabel: string; badge: string; dot: string; parcel: string }
> = {
  healthy: {
    label: "Normal",
    farmerLabel: "Crop looks healthy",
    badge: "bg-success/12 text-success border-success/25",
    dot: "bg-success",
    parcel: "parcel-healthy",
  },
  watch: {
    label: "Watch",
    farmerLabel: "Keep an eye on this field",
    badge: "bg-warning/18 text-warning-foreground border-warning/40",
    dot: "bg-warning",
    parcel: "parcel-watch",
  },
  attention: {
    label: "Needs attention",
    farmerLabel: "Please check this field",
    badge: "bg-destructive/10 text-destructive border-destructive/25",
    dot: "bg-destructive",
    parcel: "parcel-attention",
  },
  pending: {
    label: "Awaiting first observation",
    farmerLabel: "Waiting for first update",
    badge: "bg-muted text-muted-foreground border-border",
    dot: "bg-muted-foreground",
    parcel: "parcel-pending",
  },
};
