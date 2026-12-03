export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface PinLocationTechnicalDetails extends Coordinates {
  accuracyMeters?: number;
}

export interface RadiusLocationTechnicalDetails extends Coordinates {
  radiusMeters: number;
}

export interface RouteLocationTechnicalDetails {
  points: Coordinates[];
  distanceMeters?: number;
  durationSeconds?: number;
  elevationGainMeters?: number;
}

export type LocationTechnicalDetails =
  | PinLocationTechnicalDetails
  | RadiusLocationTechnicalDetails
  | RouteLocationTechnicalDetails;

interface LocationBase {
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export type LocationItem =
  | (LocationBase & {
      type: "pin";
      technicalDetails: PinLocationTechnicalDetails;
    })
  | (LocationBase & {
      type: "radius";
      technicalDetails: RadiusLocationTechnicalDetails;
    })
  | (LocationBase & {
      type: "route";
      technicalDetails: RouteLocationTechnicalDetails;
    });

const STORAGE_KEY = "userLocations";
const isBrowser = () => typeof window !== "undefined";

function readLocations(): LocationItem[] {
  if (!isBrowser()) return [];
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? (JSON.parse(stored) as LocationItem[]) : [];
  } catch {
    return [];
  }
}

function writeLocations(locations: LocationItem[]) {
  if (!isBrowser()) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(locations));
  window.dispatchEvent(new Event("location-data-change"));
}

export const LocationDataSet = {
  getLocations(): LocationItem[] {
    return readLocations();
  },

  addLocation(
    name: string,
    type: "radius" | "pin" | "route",
    description: string,
    technicalDetails: LocationTechnicalDetails,
  ) {
    const locations = readLocations();
    const now = new Date().toISOString();

    let location: LocationItem;
    if (type === "route") {
      if (!("points" in technicalDetails)) {
        throw new TypeError("Route locations require technicalDetails.points.");
      }
      location = {
        name,
        type,
        description,
        createdAt: now,
        updatedAt: now,
        technicalDetails,
      };
    } else if (type === "radius") {
      if (
        !("latitude" in technicalDetails) ||
        !("radiusMeters" in technicalDetails)
      ) {
        throw new TypeError(
          "Radius locations require coordinates and radiusMeters.",
        );
      }
      location = {
        name,
        type,
        description,
        createdAt: now,
        updatedAt: now,
        technicalDetails,
      };
    } else {
      if (
        !("latitude" in technicalDetails) ||
        !("longitude" in technicalDetails)
      ) {
        throw new TypeError("Pin locations require coordinates.");
      }
      location = {
        name,
        type,
        description,
        createdAt: now,
        updatedAt: now,
        technicalDetails,
      };
    }

    locations.push(location);
    writeLocations(locations);
  },

  removeLocation(name: string) {
    const locations = readLocations().filter(
      (location) => location.name !== name,
    );
    writeLocations(locations);
  },

  updateLocation(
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
  ) {
    const locations = readLocations().map((location): LocationItem => {
      if (location.name !== name) return location;

      if (location.type === "pin") {
        return {
          ...location,
          ...updatedFields,
          technicalDetails:
            updatedFields.technicalDetails &&
            "latitude" in updatedFields.technicalDetails
              ? updatedFields.technicalDetails
              : location.technicalDetails,
          updatedAt: new Date().toISOString(),
        };
      }

      if (location.type === "radius") {
        return {
          ...location,
          ...updatedFields,
          technicalDetails:
            updatedFields.technicalDetails &&
            "radiusMeters" in updatedFields.technicalDetails
              ? updatedFields.technicalDetails
              : location.technicalDetails,
          updatedAt: new Date().toISOString(),
        };
      }

      return {
        ...location,
        ...updatedFields,
        technicalDetails:
          updatedFields.technicalDetails &&
          "points" in updatedFields.technicalDetails
            ? updatedFields.technicalDetails
            : location.technicalDetails,
        updatedAt: new Date().toISOString(),
      };
    });
    writeLocations(locations);
  },
};
