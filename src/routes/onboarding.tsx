import { useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { Eraser, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AppShell, Panel } from "@/components/cw/AppShell";
import { BoundaryMap } from "@/components/cw/FieldMap";
import { useCropStore } from "@/state/crop-store";
import { CROPS, DISTRICT } from "@/lib/demo-data";
import { polygonAreaAcres, squareAround, type LatLng } from "@/lib/geo";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Register a field | CropWatch from Orbit" },
      { name: "description", content: "Register a farmer's field with contact details, crop, area and map boundary." },
      { property: "og:title", content: "Register a field | CropWatch from Orbit" },
      { property: "og:description", content: "Register a farmer's field with contact details, crop, area and map boundary." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Onboarding,
});

const schema = z.object({
  farmerName: z.string().trim().min(2, "Enter the farmer's full name").max(80, "Name is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/, "Enter a 10-digit mobile number"),
  village: z.string().trim().min(2, "Enter the village").max(60, "Village name is too long"),
  district: z.string().trim().min(2, "Enter the district").max(60, "District name is too long"),
  crop: z.string().min(1, "Choose a crop"),
  area: z
    .string()
    .trim()
    .min(1, "Enter the area in acres")
    .transform(Number)
    .pipe(z.number("Enter the area as a number").gt(0, "Area must be more than 0").max(500, "Area must be 500 acres or less")),
});

type Values = Record<"farmerName" | "phone" | "village" | "district" | "crop" | "area" | "lat" | "lng", string>;
type Errors = Partial<Record<keyof Values | "location", string>>;

const EMPTY: Values = { farmerName: "", phone: "", village: "", district: DISTRICT, crop: "", area: "", lat: "", lng: "" };

function Onboarding() {
  const { fields, addField } = useCropStore();
  const navigate = useNavigate();
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [mode, setMode] = useState<"draw" | "point">("draw");
  const [points, setPoints] = useState<LatLng[]>([]);

  const drawnAcres = points.length >= 3 ? polygonAreaAcres(points) : 0;

  const set = (key: keyof Values, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => {
      const { [key]: _cleared, ...rest } = e;
      return rest;
    });
  };

  const updatePoints = (next: LatLng[]) => {
    setPoints(next);
    setErrors((e) => {
      const { location: _cleared, ...rest } = e;
      return rest;
    });
    if (next.length >= 3) set("area", polygonAreaAcres(next).toFixed(1));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = schema.safeParse(values);
    const next: Errors = {};
    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const key = issue.path[0] as keyof Values;
        if (!next[key]) next[key] = issue.message;
      });
    }

    let boundary: LatLng[] | null = null;
    if (mode === "draw") {
      if (points.length >= 3) boundary = points;
      else next.location = "Tap at least 3 corners of the field on the map";
    } else {
      const lat = Number(values.lat);
      const lng = Number(values.lng);
      const valid = values.lat.trim() !== "" && values.lng.trim() !== "" && lat >= 6 && lat <= 38 && lng >= 68 && lng <= 98;
      if (!valid) next.location = "Enter a latitude between 6 and 38 and a longitude between 68 and 98";
      else if (parsed.success) boundary = squareAround([lat, lng], parsed.data.area);
    }

    setErrors(next);
    if (!parsed.success || !boundary || Object.keys(next).length > 0) {
      toast.error("Please fix the highlighted details");
      return;
    }

    const field = addField({
      farmerName: parsed.data.farmerName,
      phone: parsed.data.phone,
      village: parsed.data.village,
      district: parsed.data.district,
      crop: parsed.data.crop,
      areaAcres: Number(parsed.data.area.toFixed(1)),
      boundary,
      boundaryApproximate: mode === "point",
    });
    toast.dismiss();
    toast.success(`Field ${field.id} registered`);
    void navigate({ to: "/fields/$fieldId", params: { fieldId: field.id } });
  };

  const text = (key: keyof Values, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div>
      <Label htmlFor={key}>{label}</Label>
      <Input
        id={key}
        value={values[key]}
        onChange={(e) => set(key, e.target.value)}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `${key}-error` : undefined}
        className="mt-1.5 h-11 bg-card text-base aria-invalid:border-destructive"
        {...props}
      />
      {errors[key] && (
        <p id={`${key}-error`} className="mt-1 text-sm text-destructive">
          {errors[key]}
        </p>
      )}
    </div>
  );

  return (
    <AppShell
      title="Register a field"
      description="Add a farmer's field so it can be monitored. Fields added in this preview are kept until the page is reloaded."
    >
      <form onSubmit={submit} noValidate className="grid gap-4 lg:grid-cols-2">
        <div className="grid content-start gap-4">
          <Panel title="Farmer">
            <div className="grid gap-4">
              {text("farmerName", "Farmer name", { autoComplete: "name", placeholder: "e.g. Sunita Verma" })}
              {text("phone", "Mobile number", { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "e.g. 98765 43210" })}
              <div className="grid gap-4 sm:grid-cols-2">
                {text("village", "Village", { placeholder: "e.g. Khajuri" })}
                {text("district", "District")}
              </div>
            </div>
          </Panel>
          <Panel title="Crop">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="crop">Crop type</Label>
                <Select value={values.crop} onValueChange={(v) => set("crop", v)}>
                  <SelectTrigger id="crop" aria-invalid={Boolean(errors.crop)} className="mt-1.5 h-11 bg-card text-base aria-invalid:border-destructive">
                    <SelectValue placeholder="Choose a crop" />
                  </SelectTrigger>
                  <SelectContent>
                    {CROPS.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.crop && <p className="mt-1 text-sm text-destructive">{errors.crop}</p>}
              </div>
              <div>
                {text("area", "Field area (acres)", { type: "number", inputMode: "decimal", step: "0.1", min: "0", placeholder: "e.g. 3.5" })}
                {drawnAcres > 0 && mode === "draw" && (
                  <p className="mt-1 text-xs text-muted-foreground">Drawn boundary measures {drawnAcres.toFixed(1)} acres.</p>
                )}
              </div>
            </div>
          </Panel>
        </div>

        <Panel title="Field location" description="Trace the boundary on the map, or enter the coordinates of the field's centre.">
          <div className="inline-flex w-full rounded-lg border bg-muted p-1 sm:w-auto" role="tablist" aria-label="Location method">
            {(
              [
                ["draw", "Draw boundary"],
                ["point", "Enter coordinates"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={mode === value}
                onClick={() => {
                  setMode(value);
                  setErrors((e) => {
                    const { location: _cleared, ...rest } = e;
                    return rest;
                  });
                }}
                className={`flex-1 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  mode === value ? "bg-card text-foreground shadow-xs" : "text-muted-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {mode === "draw" ? (
            <div className="mt-4">
              <BoundaryMap points={points} onChange={updatePoints} context={fields} className="h-80 lg:h-[24rem]" />
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Button type="button" variant="outline" size="sm" disabled={points.length === 0} onClick={() => updatePoints(points.slice(0, -1))}>
                  <Undo2 aria-hidden="true" />
                  Undo last corner
                </Button>
                <Button type="button" variant="ghost" size="sm" disabled={points.length === 0} onClick={() => updatePoints([])}>
                  <Eraser aria-hidden="true" />
                  Clear
                </Button>
                <span className="ml-auto font-mono text-xs text-muted-foreground" aria-live="polite">
                  {points.length} corner{points.length === 1 ? "" : "s"}
                  {drawnAcres > 0 ? ` · ${drawnAcres.toFixed(1)} acres` : ""}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Tap each corner of the field in order. Pale shapes are fields already registered. The area fills in from your drawing and can be edited.
              </p>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {text("lat", "Latitude", { inputMode: "decimal", placeholder: "e.g. 23.1185" })}
              {text("lng", "Longitude", { inputMode: "decimal", placeholder: "e.g. 77.0520" })}
              <p className="text-xs text-muted-foreground sm:col-span-2">
                A square boundary matching the field area will be placed around this point and marked as approximate.
              </p>
            </div>
          )}
          {errors.location && (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {errors.location}
            </p>
          )}
        </Panel>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end lg:col-span-2">
          <Button
            type="button"
            variant="outline"
            className="h-11"
            onClick={() => {
              setValues(EMPTY);
              setPoints([]);
              setErrors({});
            }}
          >
            Reset form
          </Button>
          <Button type="submit" className="h-11 px-6">
            Register field
          </Button>
        </div>
      </form>
    </AppShell>
  );
}
