"use client";

import React, { createContext, ReactNode, useEffect, useState } from "react";
import {
  LocationDataSet,
  type Coordinates,
  type LocationItem,
  type LocationTechnicalDetails,
  type PinLocationTechnicalDetails,
  type RadiusLocationTechnicalDetails,
  type RouteLocationTechnicalDetails,
} from "./location.dataset";

export type {
  Coordinates,
  LocationItem,
  LocationTechnicalDetails,
  PinLocationTechnicalDetails,
  RadiusLocationTechnicalDetails,
  RouteLocationTechnicalDetails,
};

export interface LocationContextProps {
  getLocations: () => LocationItem[];
  addLocation: (
    name: string,
    type: "radius" | "pin" | "route",
    description: string,
    technicalDetails: LocationTechnicalDetails,
  ) => void;
  removeLocation: (name: string) => void;
  updateLocation: (
    name: string,
    updatedFields:
      | { description?: string; technicalDetails?: PinLocationTechnicalDetails }
      | {
          description?: string;
          technicalDetails?: RadiusLocationTechnicalDetails;
        }
      | {
          description?: string;
          technicalDetails?: RouteLocationTechnicalDetails;
        },
  ) => void;
}

export const LocationContext =
  createContext<LocationContextProps>(LocationDataSet);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [, setRevision] = useState(0);

  useEffect(() => {
    const refresh = () => setRevision((value) => value + 1);
    window.addEventListener("storage", refresh);
    window.addEventListener("location-data-change", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("location-data-change", refresh);
    };
  }, []);

  return (
    <LocationContext.Provider value={LocationDataSet}>
      {children}
    </LocationContext.Provider>
  );
}
