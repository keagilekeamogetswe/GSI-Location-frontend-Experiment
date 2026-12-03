"use client";

import Link from "next/link";
import { useContext, useState } from "react";
import { UserContext } from "./context/user/user.context";
import { LocationContext } from "./context/location/location.context";
import type { LocationItem } from "./context/location/location.dataset";

function locationDetails(location: LocationItem) {
  if (location.type === "route") {
    const { points, distanceMeters, durationSeconds } = location.technicalDetails;
    return [
      `${points.length} points`,
      distanceMeters != null && `${(distanceMeters / 1000).toFixed(1)} km`,
      durationSeconds != null && `${Math.round(durationSeconds / 60)} min`,
    ].filter(Boolean).join(" · ");
  }

  const { latitude, longitude } = location.technicalDetails;
  const coordinates = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
  if (location.type === "radius") {
    return `${coordinates} · ${location.technicalDetails.radiusMeters.toLocaleString()} m radius`;
  }
  const { accuracyMeters } = location.technicalDetails;
  return accuracyMeters == null
    ? coordinates
    : `${coordinates} · ${Math.round(accuracyMeters)} m accuracy`;
}

function LocationIcon({ type = "pin" }: { type?: LocationItem["type"] }) {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      {type === "pin" && <><path d="M19 10c0 5-7 10.5-7 10.5S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2.25" /></>}
      {type === "radius" && <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="2" /><path d="m13.5 10.5 4-4" /></>}
      {type === "route" && <><circle cx="6" cy="17" r="2" /><circle cx="18" cy="7" r="2" /><path d="M8 17h7a2.5 2.5 0 0 0 0-5h-6a2.5 2.5 0 0 1 0-5h7" /></>}
    </svg>
  );
}

export default function Home() {
  const { getName, getEmail, getImageURI } = useContext(UserContext);
  const { getLocations } = useContext(LocationContext);
  const [query, setQuery] = useState("");
  const name = getName() || "Your profile";
  const email = getEmail();
  const imageURI = getImageURI();
  const locations = getLocations();
  const term = query.trim().toLowerCase();
  const matches = locations.filter(({ name, description, type }) =>
    [name, description, type].some((value) => value?.toLowerCase().includes(term)),
  );

  return (
    <div className="app-shell">
      <header className="app-bar">
        <span className="flex items-center gap-2.5 font-semibold">
          <span className="grid size-8 place-items-center rounded-[9px] bg-[#12304a] text-white"><LocationIcon /></span>
          Spot
        </span>
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="hidden min-w-0 text-right sm:block">
            <span className="block truncate text-sm font-semibold">{name}</span>
            {email && <span className="block truncate text-xs text-slate-600">{email}</span>}
          </span>
          <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-[#e8eef4] text-sm font-semibold" title={email ? `${name} · ${email}` : name}>
            {imageURI ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageURI} alt={name} className="size-full object-cover" />
            ) : name.split(" ").slice(0, 2).map((part) => part[0]).join("")}
          </span>
        </div>
      </header>

      <main className="screen-content">
        <h1 className="screen-title">Locations</h1>
        <p className="mt-1 text-[15px] text-slate-600">Your saved pins, routes and areas.</p>

        <label className="search-field mt-6">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 4 4" /></svg>
          <span className="sr-only">Search saved locations</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search saved locations" className="min-w-0 flex-1 outline-none" />
        </label>

        <section className="mt-8" aria-labelledby="saved-locations">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="saved-locations" className="text-lg font-semibold">Saved locations</h2>
            <span aria-live="polite" className="text-sm tabular-nums text-slate-600">{term ? `${matches.length} of ` : ""}{locations.length}</span>
          </div>
          {matches.length ? (
            <ul className="surface divide-y divide-[#e3e8ed]">
              {matches.map((location) => (
                <li key={location.name} className="flex items-start gap-3 px-4 py-4">
                  <span className="location-icon"><LocationIcon type={location.type} /></span>
                  <div className="min-w-0 flex-1 wrap-break-word">
                    <h3 className="font-semibold">{location.name}</h3>
                    {location.description && <p className="mt-1 text-sm text-slate-700">{location.description}</p>}
                    <p className="mt-1 text-xs text-slate-600">{locationDetails(location)}</p>
                  </div>
                  <span className="pt-1 text-xs capitalize text-slate-600">{location.type === "radius" ? "Area" : location.type}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="surface flex flex-col items-center px-5 py-10 text-center">
              <span className="location-icon mb-4 size-12"><LocationIcon /></span>
              <h3 className="font-semibold">{term ? "No matching locations" : "No saved locations yet"}</h3>
              <p className="mt-1 max-w-xs text-sm text-slate-600">{term ? "Try a different search." : "Open the map to drop a pin, draw a route or set a radius."}</p>
            </div>
          )}
        </section>
      </main>

      <footer className="action-bar">
        <Link href="/map" className="primary-action w-full sm:w-auto"><span aria-hidden="true" className="text-xl font-normal leading-none">+</span> Add location</Link>
      </footer>
    </div>
  );
}
