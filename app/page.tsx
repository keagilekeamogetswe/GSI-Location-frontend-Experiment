"use client";

import { useContext } from "react";
import { UserContext } from "./context/user/user.context";
import { LocationContext } from "./context/location/location.context";

export default function Home() {
  const { getName, getEmail, getImageURI } = useContext(UserContext);
  const name = getName() || "Your profile";
  const email = getEmail() || "";
  const imageURI = getImageURI();
  const locationContext = useContext(LocationContext);
  const locations = locationContext.getLocations();
  return (
    <>
      <header className="m-2.5 border-2 border-neutral-500 p-2 bg-white">
        <input className="" placeholder="Enter Destination here" />
      </header>
      <main className="flex-1 overflow-y-auto bg-[#f6f7f9] relative">
        <section className="p-4 bg-white">
          {/* Profile picture name and email under name */}
          <div className="flex items-center gap-x-4">
            <div className="relative h-16 w-16 overflow-hidden rounded-full bg-neutral-100">
              {imageURI && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageURI}
                  alt="Profile picture"
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="flex flex-col gap-y-1">
              <h1 className="text-lg font-semibold">{name}</h1>
              {email && (
                <p className="text-xs w-fit bg-gray-300 p-2.5 py-0.5 rounded-md text-black">
                  {email}
                </p>
              )}
            </div>
          </div>
        </section>
        <section className="p-4">
          <h2 className="text-lg font-semibold">Your Locations</h2>

          {locations.length === 0 ? (
            <div className="mt-2 text-sm text-gray-500">
              <p>No locations added yet.</p>
              <button className="rounded-md bg-neutral-700 px-4 py-2 text-white hover:bg-blue-600">
                + Add Location
              </button>
            </div>
          ) : (
            <ul className="mt-2 divide-y divide-gray-200">
              {locations.map((location) => (
                <li key={location.name} className="py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{location.name}</h3>
                      {location.description && (
                        <p className="mt-1 text-sm text-gray-600">
                          {location.description}
                        </p>
                      )}
                    </div>
                    <span className="rounded-md bg-gray-200 px-2 py-0.5 text-xs capitalize">
                      {location.type}
                    </span>
                  </div>

                  {location.type === "pin" && (
                    <p className="mt-2 text-xs text-gray-500">
                      {location.technicalDetails.latitude.toFixed(5)},{" "}
                      {location.technicalDetails.longitude.toFixed(5)}
                      {location.technicalDetails.accuracyMeters != null &&
                        ` · ${Math.round(location.technicalDetails.accuracyMeters)} m accuracy`}
                    </p>
                  )}

                  {location.type === "radius" && (
                    <p className="mt-2 text-xs text-gray-500">
                      {location.technicalDetails.latitude.toFixed(5)},{" "}
                      {location.technicalDetails.longitude.toFixed(5)} ·{" "}
                      {location.technicalDetails.radiusMeters.toLocaleString()}{" "}
                      m radius
                    </p>
                  )}

                  {location.type === "route" && (
                    <p className="mt-2 text-xs text-gray-500">
                      {location.technicalDetails.points.length} points
                      {location.technicalDetails.distanceMeters != null &&
                        ` · ${(location.technicalDetails.distanceMeters / 1000).toFixed(1)} km`}
                      {location.technicalDetails.durationSeconds != null &&
                        ` · ${Math.round(location.technicalDetails.durationSeconds / 60)} min`}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
        {locations.length > 0 && (
          <section className="p-4 absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200">
            <button className="rounded-md bg-neutral-700 px-4 py-2 text-white hover:bg-blue-600">
              + Add Location
            </button>
          </section>
        )}
      </main>
    </>
  );
}
