import type { Alert, Field } from "./demo-data";

export type AlertFilter = "any" | "open" | "reviewed" | "none";
export interface FieldFilters {
  crop: string;
  village: string;
  alert: AlertFilter;
}

export const ALERT_FILTER_LABEL: Record<AlertFilter, string> = {
  any: "Any alert status",
  open: "Has an open alert",
  reviewed: "Alerts all reviewed",
  none: "No alerts",
};

export function parseAlertFilter(value: string | undefined): AlertFilter {
  return value === "open" || value === "reviewed" || value === "none" ? value : "any";
}

/** Alert state of one field: open if any alert is unreviewed, reviewed if all are, none if it has no alerts. */
export function fieldAlertState(fieldId: string, alerts: Alert[]): Exclude<AlertFilter, "any"> {
  const own = alerts.filter((a) => a.fieldId === fieldId);
  if (own.length === 0) return "none";
  return own.some((a) => !a.reviewedAt) ? "open" : "reviewed";
}

/** Fields matching crop, village and alert status. "any" (or an empty value) matches everything. */
export function filterFields(fields: Field[], alerts: Alert[], filters: FieldFilters): Field[] {
  const match = (wanted: string, actual: string) => !wanted || wanted === "any" || wanted === actual;
  return fields.filter(
    (f) =>
      match(filters.crop, f.crop) &&
      match(filters.village, f.village) &&
      (filters.alert === "any" || fieldAlertState(f.id, alerts) === filters.alert),
  );
}

export function uniqueSorted(values: string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}
