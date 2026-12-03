"use client";

import { useMemo, useState } from "react";
import {
  AdvancedMarker,
  APIProvider,
  Circle,
  Map,
  Polyline,
  type MapMouseEvent,
} from "@vis.gl/react-google-maps";
import type {
  Coordinates,
  LocationTechnicalDetails,
} from "@/app/context/location/location.dataset";

interface LocationPickerProps {
  onSave: (
    type: "pin" | "radius" | "route",
    name: string,
    description: string,
    technicalDetails: LocationTechnicalDetails,
  ) => void;
}

export function LocationPicker({ onSave }: LocationPickerProps) {
  const [points, setPoints] = useState<Coordinates[]>([]);
  const [radiusPoint, setRadiusPoint] = useState<Coordinates | null>(null);
  const [radiusValue, setRadiusValue] = useState("1");
  const [radiusUnit, setRadiusUnit] = useState<"km" | "m">("km");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
  const locationType = useMemo(() => {
    if (points.length === 0) return null;
    return points.length === 1 ? "pin" : "route";
  }, [points.length]);

  function addPoint(event: MapMouseEvent) {
    if (!event.detail.latLng) return;
    const point = {
      latitude: event.detail.latLng.lat,
      longitude: event.detail.latLng.lng,
    };
    setPoints((current) => [...current, point]);
  }

  function applyRadius() {
    if (!radiusPoint) return;
    const numericRadius = Number(radiusValue);
    if (!Number.isFinite(numericRadius) || numericRadius <= 0) return;

    const radiusMeters =
      radiusUnit === "km" ? numericRadius * 1000 : numericRadius;
    onSave("radius", name.trim() || "Radius location", description.trim(), {
      ...radiusPoint,
      radiusMeters,
    });
  }

  function saveRoute() {
    if (points.length < 2) return;
    onSave("route", name.trim() || "Route", description.trim(), {
      points,
    });
  }

  function savePin() {
    if (points.length !== 1) return;
    onSave(
      "pin",
      name.trim() || "Pinned location",
      description.trim(),
      points[0],
    );
  }

  if (!apiKey) {
    return (
      <div className="flex h-full items-center justify-center bg-white px-6 text-center">
        <p className="max-w-sm text-sm text-[#12304a]">
          Add <code>NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> to use the map
          picker.
        </p>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey}>
      <div className="relative h-dvh w-full overflow-hidden bg-[#e9edf1]">
        <Map
          defaultCenter={{ lat: -26.2041, lng: 28.0473 }}
          defaultZoom={12}
          gestureHandling="greedy"
          disableDefaultUI
          onClick={addPoint}
        >
          {points.map((point, index) => (
            <AdvancedMarker
              key={`${point.latitude}-${point.longitude}-${index}`}
              position={{ lat: point.latitude, lng: point.longitude }}
              onClick={() => {
                if (points.length === 1) setRadiusPoint(point);
              }}
            />
          ))}

          {points.length >= 2 && (
            <Polyline
              path={points.map((point) => ({
                lat: point.latitude,
                lng: point.longitude,
              }))}
              strokeColor="#12304a"
              strokeWeight={5}
            />
          )}

          {radiusPoint && (
            <Circle
              center={{ lat: radiusPoint.latitude, lng: radiusPoint.longitude }}
              radius={
                radiusUnit === "km"
                  ? Number(radiusValue) * 1000
                  : Number(radiusValue)
              }
              strokeColor="#12304a"
              fillColor="#2f8f9d"
              fillOpacity={0.25}
              strokeWeight={2}
            />
          )}
        </Map>

        <div className="absolute left-3 right-3 top-3 rounded-2xl bg-white p-3 shadow-lg">
          <div className="grid grid-cols-2 gap-2">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Location name"
              className="h-11 min-w-0 rounded-xl border border-[#dbe0e5] px-3 text-sm"
            />
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Description"
              className="h-11 min-w-0 rounded-xl border border-[#dbe0e5] px-3 text-sm"
            />
          </div>
        </div>

        <div className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-3 right-3 flex gap-2 rounded-2xl bg-white p-3 shadow-lg">
          <button
            type="button"
            onClick={() => setPoints((current) => current.slice(0, -1))}
            disabled={points.length === 0}
            className="h-12 flex-1 rounded-full border border-[#dbe0e5] font-semibold disabled:opacity-40"
          >
            Undo
          </button>
          {locationType === "pin" && (
            <button
              type="button"
              onClick={savePin}
              className="h-12 flex-1 rounded-full bg-[#12304a] font-semibold text-white"
            >
              Save pin
            </button>
          )}
          {locationType === "route" && (
            <button
              type="button"
              onClick={saveRoute}
              className="h-12 flex-1 rounded-full bg-[#12304a] font-semibold text-white"
            >
              Save route
            </button>
          )}
        </div>

        {radiusPoint && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Set radius"
            className="absolute inset-0 z-20 flex items-end bg-[#12304a]/50 p-0 sm:items-center sm:justify-center sm:p-6"
          >
            <div className="w-full rounded-t-3xl bg-white p-5 sm:max-w-md sm:rounded-3xl">
              <h2 className="text-xl font-bold text-[#12304a]">Set radius</h2>
              <p className="mt-1 text-sm text-[#12304a]/65">
                Choose a distance around the selected pin.
              </p>

              <div className="mt-5 grid grid-cols-[1fr_auto] gap-2">
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={radiusValue}
                  onChange={(event) => setRadiusValue(event.target.value)}
                  className="h-12 rounded-xl border border-[#dbe0e5] px-4"
                />
                <select
                  value={radiusUnit}
                  onChange={(event) =>
                    setRadiusUnit(event.target.value as "km" | "m")
                  }
                  className="h-12 rounded-xl border border-[#dbe0e5] bg-white px-3"
                >
                  <option value="km">Kilometres (km)</option>
                  <option value="m">Metres (m)</option>
                </select>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRadiusPoint(null)}
                  className="h-12 rounded-full border border-[#dbe0e5] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={applyRadius}
                  className="h-12 rounded-full bg-[#12304a] font-semibold text-white"
                >
                  Save radius
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </APIProvider>
  );
}
