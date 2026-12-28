import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { Bell, CircleAlert, CircleCheck, Clock, Eye, ListChecks, Phone, type LucideIcon } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Logo } from "@/components/cw/Logo";
import { DemoBadge, DemoBanner } from "@/components/cw/badges";
import { WeatherSummary } from "@/components/cw/WeatherCard";
import { formatDate } from "@/components/cw/NdviChart";
import { useCropStore } from "@/state/crop-store";
import { DEMO_AS_OF, type Field } from "@/lib/demo-data";
import { STATUS_META, type FieldStatus } from "@/lib/ndvi";

export const Route = createFileRoute("/farmer")({
  validateSearch: z.object({ member: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Farmer view | CropWatch from Orbit" },
      { name: "description", content: "Simple crop health status, field details, notifications, weather and next steps for farmers. Demo data." },
      { property: "og:title", content: "Farmer view | CropWatch from Orbit" },
      { property: "og:description", content: "Simple crop health updates for farmers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FarmerView,
});

const RANK: FieldStatus[] = ["attention", "watch", "pending", "healthy"];

const LOOK: Record<FieldStatus, { icon: LucideIcon; card: string; title: string; text: string; steps: string[] }> = {
  healthy: {
    icon: CircleCheck,
    card: "bg-success text-success-foreground",
    title: "Your crop looks healthy",
    text: "Growth is steady in all your fields.",
    steps: ["No action is needed now.", "Continue your usual watering and care.", "We will tell you if anything changes."],
  },
  watch: {
    icon: Eye,
    card: "bg-warning text-forest",
    title: "Keep an eye on your crop",
    text: "Growth has slowed a little in one of your fields.",
    steps: [
      "Walk through the field in the next 2 to 3 days.",
      "Check that the soil is not too dry or too wet.",
      "Tell your FPO officer if you see yellow or damaged plants.",
    ],
  },
  attention: {
    icon: CircleAlert,
    card: "bg-destructive text-destructive-foreground",
    title: "Please check your field",
    text: "One of your fields looks weaker than before.",
    steps: [
      "Visit the field today or tomorrow.",
      "Check the soil moisture and your last watering date.",
      "Look at the leaves for yellowing, spots or insects.",
      "Call your FPO officer and tell them what you see.",
    ],
  },
  pending: {
    icon: Clock,
    card: "bg-secondary text-secondary-foreground",
    title: "Your field is registered",
    text: "The first crop update will appear here soon.",
    steps: ["No action is needed now.", "Check that your field details below are correct."],
  },
};

function worst(fields: Field[]): FieldStatus {
  return RANK.find((s) => fields.some((f) => f.status === s)) ?? "pending";
}

function FarmerView() {
  const { fields, alerts } = useCropStore();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const members = [...new Map(fields.map((f) => [f.farmerId, f.farmerName])).entries()];
  const memberId = members.some(([id]) => id === search.member) ? (search.member ?? "F-002") : "F-002";
  const mine = fields.filter((f) => f.farmerId === memberId);
  const name = mine[0]?.farmerName ?? "Farmer";
  const status = worst(mine);
  const look = LOOK[status];
  const notices = alerts.filter((a) => mine.some((f) => f.id === a.fieldId));

  return (
    <div className="min-h-screen bg-secondary/40">
      <DemoBanner />
      <div className="mx-auto max-w-md px-4 pb-12 pt-4">
        <header className="flex items-center justify-between gap-3">
          <Link to="/" aria-label="CropWatch from Orbit home">
            <Logo />
          </Link>
          <Link to="/dashboard" className="text-xs font-medium text-primary underline-offset-4 hover:underline">
            Analyst view
          </Link>
        </header>

        <div className="mt-5 rounded-xl border bg-card p-3">
          <label htmlFor="member" className="text-xs text-muted-foreground">
            Preview as farmer
          </label>
          <Select
            value={memberId}
            onValueChange={(v) => void navigate({ to: ".", search: (prev) => ({ ...prev, member: v }), replace: true })}
          >
            <SelectTrigger id="member" className="mt-1 h-11 text-base">
              <SelectValue>{name}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {members.map(([id, label]) => (
                <SelectItem key={id} value={id}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <h1 className="mt-6 text-2xl font-semibold text-foreground">Namaste, {name.split(" ")[0]}</h1>
        <p className="text-sm text-muted-foreground">Update as of {formatDate(DEMO_AS_OF)}</p>

        <section className={`mt-4 rounded-2xl p-5 shadow-card ${look.card}`} aria-label="Crop health status">
          <look.icon className="size-10" aria-hidden="true" />
          <p className="mt-3 font-display text-2xl font-semibold leading-tight">{look.title}</p>
          <p className="mt-1.5 text-base opacity-90">{look.text}</p>
        </section>

        <section className="mt-6">
          <h2 className="flex items-center gap-2 font-sans text-base font-semibold text-foreground">
            <ListChecks className="size-5 text-primary" aria-hidden="true" />
            What to do next
          </h2>
          <ol className="mt-3 space-y-2">
            {look.steps.map((s, i) => (
              <li key={s} className="flex gap-3 rounded-xl border bg-card p-3.5 text-base text-foreground">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary font-mono text-sm text-primary-foreground">
                  {i + 1}
                </span>
                <span className="min-w-0">{s}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 flex items-center gap-2 rounded-xl bg-sand px-3.5 py-3 text-sm text-warning-foreground">
            <Phone className="size-4 shrink-0" aria-hidden="true" />
            <span>
              FPO field officer: <span className="font-mono">+91 90000 00000</span> (sample number)
            </span>
          </p>
        </section>

        <section className="mt-6">
          <h2 className="flex items-center gap-2 font-sans text-base font-semibold text-foreground">
            <Bell className="size-5 text-primary" aria-hidden="true" />
            Messages for you
          </h2>
          {notices.length === 0 ? (
            <p className="mt-3 rounded-xl border bg-card p-4 text-base text-muted-foreground">No new messages. All is well.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {notices.map((a) => {
                const f = mine.find((x) => x.id === a.fieldId);
                return (
                  <li key={a.id} className="rounded-xl border bg-card p-4">
                    <p className="text-xs text-muted-foreground">
                      {formatDate(a.observedOn)} · {f?.crop} field
                    </p>
                    <p className="mt-1 text-base text-foreground">{a.farmerMessage}</p>
                    {a.reviewedAt && <p className="mt-1.5 text-sm text-success">Your FPO has looked at this.</p>}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="mt-6">
          <h2 className="font-sans text-base font-semibold text-foreground">Your registered fields</h2>
          <ul className="mt-3 space-y-2">
            {mine.map((f) => (
              <li key={f.id} className="rounded-xl border bg-card p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="min-w-0 truncate text-lg font-semibold text-foreground">{f.crop}</p>
                  <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${STATUS_META[f.status].badge}`}>
                    {STATUS_META[f.status].farmerLabel}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {f.areaAcres} acres · {f.village}, {f.district}
                </p>
                <p className="mt-0.5 font-mono text-xs text-muted-foreground">Field number {f.id}</p>
              </li>
            ))}
          </ul>
          <Link
            to="/onboarding"
            className="mt-3 block rounded-xl border border-dashed bg-card p-3.5 text-center text-sm font-medium text-primary"
          >
            Register another field
          </Link>
        </section>

        <section className="mt-6">
          <h2 className="font-sans text-base font-semibold text-foreground">Weather</h2>
          <div className="mt-3 rounded-xl border bg-card p-4">
            <WeatherSummary simple />
          </div>
        </section>

        <p className="mt-8 flex justify-center">
          <DemoBadge />
        </p>
      </div>
    </div>
  );
}
