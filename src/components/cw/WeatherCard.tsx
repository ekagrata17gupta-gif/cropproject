import { Cloud, CloudSun, Droplets, Sun, Wind } from "lucide-react";
import { DEMO_WEATHER } from "@/lib/demo-data";
import { DemoBadge } from "./badges";
import { formatDate } from "./NdviChart";

const ICONS = { sun: Sun, cloud: Cloud, "cloud-sun": CloudSun } as const;

export function WeatherSummary({ simple = false }: { simple?: boolean }) {
  const w = DEMO_WEATHER;
  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">
            {w.location} · {formatDate(w.asOf)}
          </p>
          <p className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-4xl font-medium text-foreground">{w.tempC}°C</span>
            <span className="text-sm text-muted-foreground">{w.condition}</span>
          </p>
        </div>
        <DemoBadge />
      </div>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-xs">
        <div className="rounded-md bg-muted px-2.5 py-2">
          <dt className="flex items-center gap-1 text-muted-foreground">
            <Droplets className="size-3.5" aria-hidden="true" />
            {simple ? "Rain, 7 days" : "Rain (7 d)"}
          </dt>
          <dd className="mt-0.5 font-mono text-sm text-foreground">{w.rain7dMm} mm</dd>
        </div>
        <div className="rounded-md bg-muted px-2.5 py-2">
          <dt className="text-muted-foreground">Humidity</dt>
          <dd className="mt-0.5 font-mono text-sm text-foreground">{w.humidity}%</dd>
        </div>
        <div className="rounded-md bg-muted px-2.5 py-2">
          <dt className="flex items-center gap-1 text-muted-foreground">
            <Wind className="size-3.5" aria-hidden="true" />
            Wind
          </dt>
          <dd className="mt-0.5 font-mono text-sm text-foreground">
            {w.windKmh} km/h {w.windDir}
          </dd>
        </div>
      </dl>
      <ul className="mt-4 grid grid-cols-5 gap-1 text-center text-xs">
        {w.forecast.map((d) => {
          const Icon = ICONS[d.icon];
          return (
            <li key={d.day} className="rounded-md border px-1 py-2">
              <p className="truncate text-muted-foreground">{d.day}</p>
              <Icon className="mx-auto my-1.5 size-5 text-earth" aria-hidden="true" />
              <p className="font-mono text-foreground">{d.maxC}°</p>
              <p className="font-mono text-muted-foreground">{d.minC}°</p>
              <p className="mt-0.5 font-mono text-[0.65rem] text-muted-foreground">{d.rainMm} mm</p>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">
        {w.dryDays} dry days in a row. {w.advisory}
      </p>
    </div>
  );
}
