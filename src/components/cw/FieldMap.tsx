import { useEffect, useRef, useState } from "react";
import type { FeatureGroup, Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import { MAP_CENTER, type Field } from "@/lib/demo-data";
import { STATUS_META } from "@/lib/ndvi";
import type { LatLng } from "@/lib/geo";
import { cn } from "@/lib/utils";

type Leaflet = typeof import("leaflet");

const TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

function useLeafletMap(zoom: number) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState<{ L: Leaflet; map: LeafletMap } | null>(null);

  useEffect(() => {
    let cancelled = false;
    let map: LeafletMap | undefined;
    void import("leaflet").then((mod) => {
      const L = mod.default;
      if (cancelled || !container.current) return;
      map = L.map(container.current, { scrollWheelZoom: false }).setView(MAP_CENTER, zoom);
      L.tileLayer(TILES, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(map);
      setReady({ L, map });
    });
    return () => {
      cancelled = true;
      map?.off();
      map?.stop();
      map?.remove();
      setReady(null);
    };
  }, [zoom]);

  return { container, ready };
}

/** Map of registered field parcels, coloured by monitoring status. */
export function FieldMap({
  fields,
  selectedId,
  onSelect,
  className,
}: {
  fields: Field[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  className?: string;
}) {
  const { container, ready } = useLeafletMap(14);
  const group = useRef<FeatureGroup | null>(null);
  const fitted = useRef("");
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    if (!ready) return;
    const { L, map } = ready;
    group.current?.remove();
    const layer = L.featureGroup().addTo(map);
    group.current = layer;
    fields.forEach((f) => {
      const polygon = L.polygon(f.boundary, {
        className: cn("parcel", STATUS_META[f.status].parcel, f.id === selectedId && "parcel-selected"),
      }).addTo(layer);
      polygon.bindTooltip(`${f.id} · ${f.crop} · ${STATUS_META[f.status].label}`, { sticky: true });
      polygon.on("click", () => onSelectRef.current?.(f.id));
    });
    const key = fields.map((f) => f.id).join(",");
    if (fields.length && fitted.current !== key) {
      fitted.current = key;
      map.fitBounds(layer.getBounds().pad(fields.length === 1 ? 1.2 : 0.08), { animate: false });
    }
    return () => {
      layer.remove();
    };
  }, [ready, fields, selectedId]);

  useEffect(() => {
    fitted.current = "";
  }, [ready]);

  return (
    <div
      ref={container}
      className={cn("h-80 w-full overflow-hidden rounded-lg border", className)}
      role="application"
      aria-label="Map of registered field parcels (demo data)"
    />
  );
}

/** Click on the map to trace a field boundary, corner by corner. */
export function BoundaryMap({
  points,
  onChange,
  context,
  className,
}: {
  points: LatLng[];
  onChange: (points: LatLng[]) => void;
  context: Field[];
  className?: string;
}) {
  const { container, ready } = useLeafletMap(15);
  const pointsRef = useRef(points);
  pointsRef.current = points;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!ready) return;
    const { L, map } = ready;
    const layer = L.featureGroup().addTo(map);
    context.forEach((f) => L.polygon(f.boundary, { className: "parcel-context", interactive: false }).addTo(layer));
    const handler = (e: { latlng: { lat: number; lng: number } }) => {
      onChangeRef.current([
        ...pointsRef.current,
        [Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6))],
      ]);
    };
    map.on("click", handler);
    return () => {
      map.off("click", handler);
      layer.remove();
    };
  }, [ready, context]);

  useEffect(() => {
    if (!ready) return;
    const { L, map } = ready;
    const layer = L.featureGroup().addTo(map);
    if (points.length >= 3) L.polygon(points, { className: "parcel-draft", interactive: false }).addTo(layer);
    else if (points.length === 2) L.polyline(points, { className: "parcel-draft", interactive: false }).addTo(layer);
    points.forEach((p) =>
      L.circleMarker(p, { radius: 5, className: "parcel-draft", fillOpacity: 1, interactive: false }).addTo(layer),
    );
    return () => {
      layer.remove();
    };
  }, [ready, points]);

  return (
    <div
      ref={container}
      className={cn("h-80 w-full cursor-crosshair overflow-hidden rounded-lg border", className)}
      role="application"
      aria-label="Map for drawing the field boundary. Click to add each corner."
    />
  );
}
