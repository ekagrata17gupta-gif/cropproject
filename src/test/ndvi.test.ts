import { describe, expect, it } from "vitest";
import { classifyTrend } from "@/lib/ndvi";
import { polygonAreaAcres, squareAround } from "@/lib/geo";
import { DEMO_ALERTS, DEMO_FIELDS } from "@/lib/demo-data";

describe("monitoring status", () => {
  it("is pending until there are two observations", () => {
    expect(classifyTrend([])).toBe("pending");
    expect(classifyTrend([0.4])).toBe("pending");
  });
  it("is normal while the index keeps rising", () => {
    expect(classifyTrend([0.3, 0.45, 0.6, 0.68])).toBe("healthy");
  });
  it("is watch after a moderate drop", () => {
    expect(classifyTrend([0.5, 0.6, 0.66, 0.58])).toBe("watch");
  });
  it("needs attention after a sharp drop", () => {
    expect(classifyTrend([0.5, 0.6, 0.66, 0.45])).toBe("attention");
  });
});

describe("field area", () => {
  it("measures a drawn boundary in acres", () => {
    expect(polygonAreaAcres(squareAround([23.1, 77.05], 4))).toBeCloseTo(4, 2);
  });
});

describe("demo data", () => {
  it("flags exactly the fields that have an alert", () => {
    const flagged = DEMO_FIELDS.filter((f) => f.status !== "healthy").map((f) => f.id).sort();
    expect(flagged).toEqual(DEMO_ALERTS.map((a) => a.fieldId).sort());
  });
  it("rates sharp drops as high severity", () => {
    DEMO_ALERTS.filter((a) => a.severity === "high").forEach((a) => {
      expect(DEMO_FIELDS.find((f) => f.id === a.fieldId)?.status).toBe("attention");
    });
  });
});
