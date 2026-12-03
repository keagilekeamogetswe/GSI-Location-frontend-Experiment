"use client";

import Link from "next/link";
import { useContext, useState } from "react";
import { LocationPicker } from "@/app/components/maps/location.picker";
import { LocationContext } from "@/app/context/location/location.context";
import type { LocationTechnicalDetails } from "@/app/context/location/location.dataset";

export default function MapObjectSelector() {
  const locationContext = useContext(LocationContext);
  const [saved, setSaved] = useState(false);

  function saveLocation(
    type: "pin" | "radius" | "route",
    name: string,
    description: string,
    technicalDetails: LocationTechnicalDetails,
  ) {
    locationContext.addLocation(name, type, description, technicalDetails);
    setSaved(true);
  }

  return (
    <main className="app-shell">
      <header className="app-bar app-bar-centered">
        <Link href="/" className="inline-flex min-h-11 w-fit items-center gap-1 text-sm font-semibold">
          <span aria-hidden="true" className="text-xl">‹</span> Locations
        </Link>
        <h1 className="font-semibold">Add location</h1>
      </header>
      {saved ? (
        <div className="screen-content grid place-items-center text-center">
          <div className="surface w-full max-w-sm p-6">
            <p className="text-lg font-semibold text-[#12304a]">
              Location saved
            </p>
            <button
              type="button"
              onClick={() => setSaved(false)}
              className="primary-action mt-4 w-full"
            >
              Add another
            </button>
            <Link href="/" className="secondary-action mt-2 w-full">View saved locations</Link>
          </div>
        </div>
      ) : (
        <LocationPicker onSave={saveLocation} />
      )}
    </main>
  );
}
