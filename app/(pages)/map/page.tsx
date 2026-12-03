"use client";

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
    <main className="h-dvh">
      {saved ? (
        <div className="flex h-full items-center justify-center bg-white px-6 text-center">
          <div>
            <p className="text-lg font-semibold text-[#12304a]">
              Location saved
            </p>
            <button
              type="button"
              onClick={() => setSaved(false)}
              className="mt-4 h-12 rounded-full bg-[#12304a] px-6 font-semibold text-white"
            >
              Add another
            </button>
          </div>
        </div>
      ) : (
        <LocationPicker onSave={saveLocation} />
      )}
    </main>
  );
}
