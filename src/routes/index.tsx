import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BellRing,
  Building2,
  ChartLine,
  ClipboardCheck,
  CloudSun,
  Map as MapIcon,
  MapPinPlus,
  Orbit,
  Smartphone,
  Sprout,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/cw/Logo";
import { DemoBadge } from "@/components/cw/badges";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CropWatch from Orbit | Crop monitoring for Farmer Producer Organisations" },
      {
        name: "description",
        content:
          "A crop monitoring platform that helps Farmer Producer Organisations watch registered fields and spot possible crop stress early. Preview running on demo data.",
      },
      { property: "og:title", content: "CropWatch from Orbit" },
      {
        property: "og:description",
        content: "Field-by-field crop monitoring for Farmer Producer Organisations and their farmers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Landing,
});

const PARCELS: { d: string; tone: string }[] = [
  { d: "M14 18 L118 12 L124 86 L20 94 Z", tone: "fill-success/70" },
  { d: "M128 12 L214 16 L210 92 L134 86 Z", tone: "fill-success/50" },
  { d: "M224 18 L330 10 L336 70 L222 82 Z", tone: "fill-warning/80" },
  { d: "M342 12 L426 20 L420 96 L346 76 Z", tone: "fill-success/60" },
  { d: "M20 104 L96 98 L102 190 L26 196 Z", tone: "fill-success/55" },
  { d: "M108 98 L208 102 L200 176 L112 186 Z", tone: "fill-destructive/75" },
  { d: "M220 94 L334 82 L340 168 L212 178 Z", tone: "fill-success/65" },
  { d: "M346 88 L420 106 L424 182 L350 172 Z", tone: "fill-success/45" },
  { d: "M26 206 L140 198 L144 268 L30 274 Z", tone: "fill-success/60" },
  { d: "M152 196 L250 188 L256 266 L156 270 Z", tone: "fill-success/50" },
  { d: "M262 188 L340 180 L346 262 L268 266 Z", tone: "fill-warning/70" },
  { d: "M352 184 L424 192 L422 268 L356 262 Z", tone: "fill-success/70" },
];

const STEPS = [
  {
    icon: MapPinPlus,
    title: "Register each field",
    text: "Record the farmer, crop and area, then trace the field boundary on a map.",
  },
  {
    icon: Orbit,
    title: "Track vegetation over time",
    text: "Each field gets a vegetation index (NDVI) history, one reading per observation date.",
  },
  {
    icon: BellRing,
    title: "Flag unusual changes",
    text: "A sudden fall against the field's own recent trend raises an alert with a severity level.",
  },
  {
    icon: ClipboardCheck,
    title: "Review and inform",
    text: "Analysts review each alert. Farmers see a plain status and a suggested next step.",
  },
];

const FEATURES = [
  { icon: MapIcon, title: "Parcel map", text: "Every registered field on one map, coloured by monitoring status." },
  { icon: ChartLine, title: "NDVI trends", text: "Season-long vegetation curves per field and across the organisation." },
  { icon: BellRing, title: "Alert queue", text: "Severity, observation date, observation quality and possible reasons in one list." },
  { icon: CloudSun, title: "Weather context", text: "Local conditions beside the vegetation data to help interpret a change." },
  { icon: Sprout, title: "Field records", text: "Farmer details, crop, area and location kept together for each parcel." },
  { icon: Smartphone, title: "Farmer view", text: "A phone-first screen with simple words, large status and clear next steps." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Logo />
        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Site">
          <a href="#how-it-works" className="hidden px-3 py-2 text-sm text-muted-foreground hover:text-foreground sm:block">
            How it works
          </a>
          <a href="#features" className="hidden px-3 py-2 text-sm text-muted-foreground hover:text-foreground sm:block">
            Features
          </a>
          <Button asChild size="sm">
            <Link to="/dashboard">Open dashboard</Link>
          </Button>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:pb-24 lg:pt-14">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
              For Farmer Producer Organisations
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.08] text-foreground sm:text-5xl lg:text-[3.4rem]">
              See every member's field. Catch crop stress before it spreads.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              CropWatch from Orbit is a crop monitoring platform built around satellite vegetation data. It helps FPO
              teams watch registered fields, notice unusual changes and tell farmers what to check.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="h-12 px-6 text-base">
                <Link to="/dashboard">
                  <Building2 aria-hidden="true" />
                  For organisations
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 px-6 text-base">
                <Link to="/farmer">
                  <Users aria-hidden="true" />
                  For farmers
                </Link>
              </Button>
            </div>
            <p className="mt-6 flex items-start gap-2 text-xs text-muted-foreground">
              <DemoBadge className="shrink-0" />
              <span>
                This is a product preview. All data inside is simulated, and satellite imagery is not connected yet.
              </span>
            </p>
          </div>

          <div className="relative rounded-2xl bg-forest p-4 shadow-card sm:p-6">
            <div className="flex items-center justify-between text-xs text-sidebar-foreground/80">
              <span className="font-mono uppercase tracking-wider">Parcel status · illustration</span>
              <DemoBadge />
            </div>
            <svg viewBox="0 0 440 286" className="mt-4 w-full rounded-lg bg-sidebar-accent" role="img" aria-label="Illustration of field parcels coloured by crop status">
              {PARCELS.map((p) => (
                <path key={p.d} d={p.d} className={`${p.tone} stroke-forest`} strokeWidth="2" />
              ))}
            </svg>
            <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
              {[
                ["bg-success", "Normal"],
                ["bg-warning", "Watch"],
                ["bg-destructive", "Needs attention"],
              ].map(([dot, label]) => (
                <span key={label} className="flex items-center gap-1.5 rounded-md bg-sidebar-accent px-2 py-1.5 text-sidebar-accent-foreground">
                  <span className={`size-2 shrink-0 rounded-full ${dot}`} aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </span>
              ))}
            </div>
            <div className="mt-3 rounded-lg bg-card p-3.5">
              <p className="font-mono text-xs text-muted-foreground">CW-SEH-0002 · Chickpea · 2.9 acres</p>
              <p className="mt-1 text-sm font-medium text-foreground">Vegetation index fell from 0.65 to 0.47</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Sample alert. Possible water stress, needs a field visit.</p>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="border-y bg-secondary/50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="text-3xl font-semibold text-foreground">How it works</h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">Four steps from a registered field to a farmer who knows what to check.</p>
            <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s.title} className="rounded-xl border bg-card p-5 shadow-card">
                  <div className="flex items-center justify-between">
                    <span className="grid size-10 place-items-center rounded-lg bg-primary text-primary-foreground">
                      <s.icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-sm text-muted-foreground">0{i + 1}</span>
                  </div>
                  <h3 className="mt-4 font-semibold text-foreground">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-semibold text-foreground">Features and benefits</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            One place for the analyst's detail and the farmer's simple answer.
          </p>
          <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <li key={f.title} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-secondary-foreground">
                  <f.icon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-semibold text-foreground">{f.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl bg-forest p-7 text-sidebar-foreground sm:p-9">
              <Building2 className="size-7 text-sidebar-primary" aria-hidden="true" />
              <h2 className="mt-4 text-2xl font-semibold text-sidebar-accent-foreground">For organisations</h2>
              <p className="mt-2 text-sm leading-relaxed text-sidebar-foreground/85">
                Analysts and administrators get the full picture: parcel map, vegetation trends, alert queue and field
                registration.
              </p>
              <Button asChild variant="secondary" className="mt-6 h-11 px-5">
                <Link to="/dashboard">
                  Open analyst dashboard
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
            <div className="rounded-2xl border bg-sand p-7 sm:p-9">
              <Smartphone className="size-7 text-earth" aria-hidden="true" />
              <h2 className="mt-4 text-2xl font-semibold text-foreground">For farmers</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                A simple phone screen: how the crop looks, what changed, the weather, and what to do next.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button asChild className="h-11 px-5">
                  <Link to="/farmer">
                    Open farmer view
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="h-11 px-5">
                  <Link to="/onboarding">Register a field</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Logo />
          <nav className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Footer">
            <Link to="/dashboard" className="hover:text-foreground">Dashboard</Link>
            <Link to="/fields" className="hover:text-foreground">Fields</Link>
            <Link to="/alerts" className="hover:text-foreground">Alerts</Link>
            <Link to="/onboarding" className="hover:text-foreground">Register a field</Link>
            <Link to="/farmer" className="hover:text-foreground">Farmer view</Link>
          </nav>
          <p className="text-xs">Preview with demo data only.</p>
        </div>
      </footer>
    </div>
  );
}
