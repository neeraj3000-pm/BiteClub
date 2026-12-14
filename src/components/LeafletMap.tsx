"use client";
// Loaded only in the browser (Leaflet touches `window` on import).
import { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { thumb } from "@/lib/photo";
import { MapContainer, Marker, Polyline, TileLayer, useMap, useMapEvents } from "react-leaflet";

export interface Pin {
  id: string;
  lat: number;
  lng: number;
  photo: string;
  tone: "spotted" | "usual" | "closed";
  label?: string;
}

const RING = { spotted: "#22c55e", usual: "#ffb400", closed: "#b9ab9a" };

// Speed: build each pin icon once and reuse it, instead of on every re-render.
const icons = new Map<string, L.DivIcon>();
function pinIcon(p: Pin, selected: boolean) {
  const key = `${p.photo}|${p.tone}|${p.label ?? ""}|${selected}`;
  let icon = icons.get(key);
  if (!icon) {
    icon = makeIcon(p, selected);
    icons.set(key, icon);
  }
  return icon;
}

function makeIcon(p: Pin, selected: boolean) {
  const size = selected ? 58 : 44;
  return L.divIcon({
    className: "bc-pin",
    iconSize: [size, size + 10],
    iconAnchor: [size / 2, size + 8],
    html: `<div style="display:flex;flex-direction:column;align-items:center;${p.tone === "closed" ? "filter:grayscale(.7);opacity:.85" : ""}">
      <div style="position:relative;width:${size}px;height:${size}px;border-radius:999px;border:4px solid ${RING[p.tone]};background:#fff url(${thumb(p.photo)}) center/cover;box-shadow:0 4px 12px rgba(0,0,0,.3)">${
        p.label ? `<span style="position:absolute;top:-10px;right:-10px;width:26px;height:26px;border-radius:999px;background:#1b1410;color:#d7f25a;font:700 14px/26px sans-serif;text-align:center;border:2px solid #fff">${p.label}</span>` : ""
      }</div>
      <div style="width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:9px solid ${RING[p.tone]};margin-top:-2px"></div>
    </div>`,
  });
}

const youIcon = L.divIcon({
  className: "bc-pin",
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  html: `<div style="width:22px;height:22px;border-radius:999px;background:#3b82f6;border:4px solid #fff;box-shadow:0 0 0 6px rgba(59,130,246,.25)"></div>`,
});

function Recenter({ lat, lng, zoom }: { lat: number; lng: number; zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], zoom ?? map.getZoom(), { animate: true });
  }, [lat, lng, zoom, map]);
  return null;
}

/** Zoom so every given point is on screen (used for food walk routes). */
function FitTo({ points }: { points: { lat: number; lng: number }[] }) {
  const map = useMap();
  const key = points.map((p) => `${p.lat},${p.lng}`).join("|");
  useEffect(() => {
    if (points.length > 1) map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng])), { padding: [40, 40], maxZoom: 17 });
    // Re-fit only when the set of points changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
}

function MoveWatcher({ onMove }: { onMove: (c: { lat: number; lng: number }) => void }) {
  const map = useMapEvents({
    moveend: () => onMove(map.getCenter()),
  });
  return null;
}

export default function LeafletMap({
  center,
  zoom = 16,
  pins = [],
  selected,
  onSelect,
  onMove,
  you,
  route,
  fit,
}: {
  center: { lat: number; lng: number };
  zoom?: number;
  pins?: Pin[];
  selected?: string;
  onSelect?: (id: string) => void;
  onMove?: (c: { lat: number; lng: number }) => void;
  you?: { lat: number; lng: number };
  route?: { lat: number; lng: number }[];
  /** Zoom to show all of these points. */
  fit?: { lat: number; lng: number }[];
}) {
  return (
    <MapContainer center={[center.lat, center.lng]} zoom={zoom} zoomControl={false} attributionControl className="h-full w-full">
      {/* OpenStreetMap tiles: free, no API key. Tinted warm in globals.css. */}
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' maxZoom={19} />
      <Recenter lat={center.lat} lng={center.lng} zoom={zoom} />
      {onMove && <MoveWatcher onMove={onMove} />}
      {fit && <FitTo points={fit} />}
      {route && route.length > 1 && <Polyline positions={route.map((r) => [r.lat, r.lng])} pathOptions={{ color: "#ff5a1f", weight: 5, dashArray: "2 10", lineCap: "round" }} />}
      {you && <Marker position={[you.lat, you.lng]} icon={youIcon} interactive={false} />}
      {pins.map((p) => (
        <Marker
          key={p.id}
          position={[p.lat, p.lng]}
          icon={pinIcon(p, p.id === selected)}
          zIndexOffset={p.id === selected ? 1000 : p.tone === "spotted" ? 100 : 0}
          eventHandlers={{ click: () => onSelect?.(p.id) }}
        />
      ))}
    </MapContainer>
  );
}
