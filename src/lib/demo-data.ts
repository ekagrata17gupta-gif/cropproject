/*
 * DEMO DATA. Everything in this file is simulated for demonstration:
 * farmers, parcels, vegetation index values, alerts and weather.
 * No satellite feed or live analysis is connected.
 */
import { centroid, offsetMetres, polygonAreaAcres, type LatLng } from "./geo";
import { classifyTrend, type FieldStatus } from "./ndvi";

export type ObservationQuality = "Clear" | "Partly cloudy" | "Hazy";
export type Severity = "high" | "medium" | "low";

export interface Observation {
  date: string;
  ndvi: number;
  quality: ObservationQuality;
}

export interface Field {
  id: string;
  farmerId: string;
  farmerName: string;
  phone: string;
  village: string;
  district: string;
  crop: string;
  areaAcres: number;
  boundary: LatLng[];
  boundaryApproximate: boolean;
  registeredOn: string;
  observations: Observation[];
  status: FieldStatus;
}

export interface Alert {
  id: string;
  fieldId: string;
  severity: Severity;
  observedOn: string;
  quality: ObservationQuality;
  ndviBefore: number;
  ndviAfter: number;
  summary: string;
  farmerMessage: string;
  reasons: string[];
  reviewedAt?: string;
}

export const ORGANISATION = "Sehore Kisan Producer Company (demo)";
export const DISTRICT = "Sehore";
export const STATE = "Madhya Pradesh";
export const DEMO_AS_OF = "2026-12-24";
export const MAP_CENTER: LatLng = [23.118, 77.052];

export const VILLAGES = ["Khajuri", "Bijora", "Lasudia", "Pipaliya"] as const;
const VILLAGE_CENTERS: LatLng[] = [
  offsetMetres(MAP_CENTER, -900, 650),
  offsetMetres(MAP_CENTER, 850, 700),
  offsetMetres(MAP_CENTER, -800, -700),
  offsetMetres(MAP_CENTER, 900, -650),
];

export const CROPS = ["Wheat", "Chickpea", "Mustard", "Onion", "Garlic", "Lentil"] as const;
const CROP_PEAK: Record<string, number> = {
  Wheat: 0.78,
  Chickpea: 0.68,
  Mustard: 0.72,
  Onion: 0.6,
  Garlic: 0.58,
  Lentil: 0.64,
};

export const OBSERVATION_DATES = [
  "2026-09-25",
  "2026-10-05",
  "2026-10-15",
  "2026-10-25",
  "2026-11-04",
  "2026-11-14",
  "2026-11-24",
  "2026-12-04",
  "2026-12-14",
  "2026-12-24",
];

type Cause = "water" | "pest" | "waterlog" | "haze" | "cut" | "uneven";
interface Issue {
  drop: number;
  at: number; // index of the observation where the change appears
  cause: Cause;
  quality: ObservationQuality;
  reviewed?: string;
}

const CAUSE_TEXT: Record<Cause, { summary: string; reasons: string[] }> = {
  water: {
    summary: "Vegetation index fell sharply across most of the parcel.",
    reasons: [
      "Possible water stress: the demo weather record shows no rain for 19 days",
      "A missed or delayed irrigation turn",
      "Needs a field visit to confirm soil moisture",
    ],
  },
  pest: {
    summary: "Vegetation index fell in patches rather than evenly.",
    reasons: [
      "Possible pest or disease pressure in part of the field",
      "Nutrient deficiency showing as yellowing",
      "Needs a field visit to inspect leaves and stems",
    ],
  },
  waterlog: {
    summary: "Vegetation index dropped along the lower edge of the parcel.",
    reasons: [
      "Possible waterlogging after heavy irrigation",
      "Poor drainage in a low-lying corner",
      "Needs a field visit to check standing water",
    ],
  },
  haze: {
    summary: "A moderate drop was recorded, but the observation was hazy.",
    reasons: [
      "Haze or thin cloud may have lowered the reading",
      "Could be a real but mild change in crop vigour",
      "Wait for the next clear observation before acting",
    ],
  },
  cut: {
    summary: "Vegetation index dropped suddenly over a clearly bounded area.",
    reasons: [
      "Possible cutting, grazing or early harvest of part of the crop",
      "Possible lodging after strong wind",
      "Needs a call to the farmer to confirm",
    ],
  },
  uneven: {
    summary: "Growth has slowed compared with the previous observations.",
    reasons: [
      "Possible uneven germination or late sowing in part of the field",
      "Possible mild moisture stress",
      "Compare with neighbouring parcels of the same crop",
    ],
  },
};

const FARMER_MESSAGE: Record<Severity, string> = {
  high: "Your crop looks weaker than before. Please visit this field soon and check water and leaves.",
  medium: "Your crop growth has slowed a little. Please look at this field in the next few days.",
  low: "A small change was seen in this field. It may be nothing. We will check again soon.",
};

// [farmer, village index, crop, target acres, issue]
type Seed = [string, number, string, number, Issue?];
const SEEDS: Seed[] = [
  ["Ramesh Patidar", 0, "Wheat", 5.2],
  ["Sunita Verma", 0, "Chickpea", 3.1, { drop: 0.21, at: 9, cause: "water", quality: "Clear" }],
  ["Mohan Lal Meena", 0, "Wheat", 6.4],
  ["Kamla Bai Parmar", 0, "Mustard", 2.6, { drop: 0.08, at: 9, cause: "haze", quality: "Hazy" }],
  ["Ramesh Patidar", 0, "Garlic", 2.2],
  ["Devendra Rajput", 0, "Wheat", 7.1],
  ["Anita Malviya", 1, "Onion", 2.9, { drop: 0.18, at: 8, cause: "pest", quality: "Clear" }],
  ["Bhagwan Singh Thakur", 1, "Wheat", 6.8],
  ["Rekha Kushwaha", 1, "Chickpea", 3.6],
  ["Santosh Dangi", 1, "Wheat", 4.9, { drop: 0.1, at: 9, cause: "uneven", quality: "Partly cloudy" }],
  ["Laxmi Narayan Gour", 1, "Lentil", 2.4],
  ["Bhagwan Singh Thakur", 1, "Mustard", 3.3],
  ["Pooja Vishwakarma", 2, "Wheat", 5.6],
  ["Hari Prasad Yadav", 2, "Chickpea", 4.2, { drop: 0.07, at: 9, cause: "uneven", quality: "Clear" }],
  ["Geeta Bai Solanki", 2, "Garlic", 1.9],
  ["Mukesh Jat", 2, "Wheat", 7.4, { drop: 0.23, at: 9, cause: "cut", quality: "Clear" }],
  ["Savitri Ahirwar", 2, "Lentil", 2.8],
  ["Hari Prasad Yadav", 2, "Wheat", 3.9],
  ["Narendra Chouhan", 3, "Mustard", 4.4],
  ["Usha Tiwari", 3, "Wheat", 5.9],
  [
    "Jagdish Prajapati",
    3,
    "Onion",
    2.3,
    { drop: 0.09, at: 8, cause: "waterlog", quality: "Partly cloudy", reviewed: "2026-12-16" },
  ],
  ["Meena Kumari Lodhi", 3, "Chickpea", 3.4],
  ["Narendra Chouhan", 3, "Wheat", 6.2, { drop: 0.11, at: 9, cause: "pest", quality: "Clear" }],
  ["Arjun Singh Sisodiya", 3, "Wheat", 4.7],
];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (n: number, places: number) => Number(n.toFixed(places));

export function fieldCode(n: number): string {
  return `CW-SEH-${String(n).padStart(4, "0")}`;
}

function build(): { fields: Field[]; alerts: Alert[] } {
  const rand = mulberry32(20261224);
  const farmerIds = new Map<string, string>();
  const slotInVillage = [0, 0, 0, 0];
  const fields: Field[] = [];
  const alerts: Alert[] = [];

  SEEDS.forEach(([farmerName, village, crop, acres, issue], index) => {
    if (!farmerIds.has(farmerName)) {
      farmerIds.set(farmerName, `F-${String(farmerIds.size + 1).padStart(3, "0")}`);
    }
    const farmerId = farmerIds.get(farmerName) ?? "F-000";
    const farmerNumber = Number(farmerId.slice(2));

    // Parcel geometry: a 3x2 grid of plots around each village centre.
    const slot = slotInVillage[village] ?? 0;
    slotInVillage[village] = slot + 1;
    const origin = offsetMetres(
      VILLAGE_CENTERS[village] ?? MAP_CENTER,
      ((slot % 3) - 1) * 250,
      (Math.floor(slot / 3) - 0.5) * 240,
    );
    const aspect = 0.8 + rand() * 0.5;
    const sqm = acres * 4046.8564;
    const w = Math.sqrt(sqm * aspect) / 2;
    const h = Math.sqrt(sqm / aspect) / 2;
    const j = () => (rand() - 0.5) * 22;
    const boundary: LatLng[] = [
      offsetMetres(origin, -w + j(), -h + j()),
      offsetMetres(origin, w + j(), -h + j()),
      offsetMetres(origin, w + j(), h + j()),
      offsetMetres(origin, -w + j(), h + j()),
    ].map((p) => [round(p[0], 6), round(p[1], 6)] as LatLng);

    // Vegetation history: a smooth rise towards the crop's peak, with small noise.
    const peak = CROP_PEAK[crop] ?? 0.7;
    const shift = (rand() - 0.5) * 0.8;
    const observations: Observation[] = OBSERVATION_DATES.map((date, i) => {
      const growth = 1 / (1 + Math.exp(-(i - 4.3 + shift) * 0.95));
      let ndvi = 0.17 + (peak - 0.17) * growth + (rand() - 0.5) * 0.024;
      if (issue && i >= issue.at) ndvi -= issue.drop + (i - issue.at) * 0.01;
      const quality: ObservationQuality =
        issue && i === issue.at ? issue.quality : rand() < 0.2 ? "Partly cloudy" : "Clear";
      return { date, ndvi: round(Math.max(0.08, ndvi), 2), quality };
    });

    const id = fieldCode(index + 1);
    const field: Field = {
      id,
      farmerId,
      farmerName,
      phone: `+91 90000 0${String(100 + farmerNumber).slice(-3)}${String(farmerNumber % 10)}`,
      village: VILLAGES[village] ?? "Khajuri",
      district: DISTRICT,
      crop,
      areaAcres: round(polygonAreaAcres(boundary), 1),
      boundary,
      boundaryApproximate: false,
      registeredOn: `2026-09-${String(8 + (index % 12)).padStart(2, "0")}`,
      observations,
      status: classifyTrend(observations.map((o) => o.ndvi)),
    };
    fields.push(field);

    if (issue) {
      const before = observations[issue.at - 1];
      const after = observations[issue.at];
      if (before && after) {
        const severity: Severity = issue.drop >= 0.15 ? "high" : issue.drop >= 0.09 ? "medium" : "low";
        const text = CAUSE_TEXT[issue.cause];
        alerts.push({
          id: `AL-${String(alerts.length + 1).padStart(3, "0")}`,
          fieldId: id,
          severity,
          observedOn: after.date,
          quality: issue.quality,
          ndviBefore: before.ndvi,
          ndviAfter: after.ndvi,
          summary: text.summary,
          farmerMessage: FARMER_MESSAGE[severity],
          reasons: text.reasons,
          ...(issue.reviewed ? { reviewedAt: issue.reviewed } : {}),
        });
      }
    }
  });

  const order: Record<Severity, number> = { high: 0, medium: 1, low: 2 };
  alerts.sort((a, b) => order[a.severity] - order[b.severity] || b.observedOn.localeCompare(a.observedOn));
  return { fields, alerts };
}

const built = build();
export const DEMO_FIELDS: Field[] = built.fields;
export const DEMO_ALERTS: Alert[] = built.alerts;

export const DEMO_WEATHER = {
  location: `${DISTRICT}, ${STATE}`,
  asOf: DEMO_AS_OF,
  condition: "Clear and dry",
  tempC: 23,
  minC: 9,
  maxC: 25,
  humidity: 46,
  windKmh: 9,
  windDir: "NW",
  rain7dMm: 0,
  dryDays: 19,
  advisory: "Cool, dry nights expected. Light morning fog is possible in low-lying fields.",
  forecast: [
    { day: "Fri 25", icon: "sun", maxC: 25, minC: 9, rainMm: 0 },
    { day: "Sat 26", icon: "sun", maxC: 26, minC: 10, rainMm: 0 },
    { day: "Sun 27", icon: "cloud-sun", maxC: 24, minC: 11, rainMm: 0 },
    { day: "Mon 28", icon: "cloud", maxC: 22, minC: 12, rainMm: 2 },
    { day: "Tue 29", icon: "cloud-sun", maxC: 23, minC: 10, rainMm: 0 },
  ],
} as const;

export const SEVERITY_META: Record<Severity, { label: string; badge: string }> = {
  high: { label: "High", badge: "bg-destructive/10 text-destructive border-destructive/25" },
  medium: { label: "Medium", badge: "bg-warning/18 text-warning-foreground border-warning/40" },
  low: { label: "Low", badge: "bg-secondary text-secondary-foreground border-border" },
};

export const QUALITY_NOTE: Record<ObservationQuality, string> = {
  Clear: "Clear view. Reading is reliable.",
  "Partly cloudy": "Some cloud nearby. Reading is usable with care.",
  Hazy: "Haze over the field. Treat this reading as low confidence.",
};

export function fieldCentroid(field: Field): LatLng {
  return centroid(field.boundary);
}

export function latestObservation(field: Field): Observation | undefined {
  return field.observations[field.observations.length - 1];
}

/** Average vegetation index per observation date across the given fields. */
export function averageTrend(fields: Field[]) {
  return OBSERVATION_DATES.map((date) => {
    const all: number[] = [];
    const flagged: number[] = [];
    fields.forEach((f) => {
      const o = f.observations.find((x) => x.date === date);
      if (!o) return;
      all.push(o.ndvi);
      if (f.status === "attention" || f.status === "watch") flagged.push(o.ndvi);
    });
    const avg = (v: number[]) => (v.length ? round(v.reduce((a, b) => a + b, 0) / v.length, 3) : null);
    return { date, all: avg(all), flagged: avg(flagged) };
  });
}
