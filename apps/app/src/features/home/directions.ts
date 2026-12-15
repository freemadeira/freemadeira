/**
 * Links that open directions to a place in the maps apps people use. Pure,
 * so it's tested without a device.
 */

export type MapsApp = "apple" | "google" | "osm" | "system";
export type MapsPlatform = "android" | "ios" | "web";

interface Destination {
  lat: number;
  lng: number;
  name: string;
}

/** The apps to offer, in order, on each platform. */
export const mapsApps = (platform: MapsPlatform): readonly MapsApp[] => {
  if (platform === "ios") {
    return ["apple", "google", "osm"];
  }
  if (platform === "android") {
    return ["system", "google", "osm"];
  }
  return ["google", "osm"];
};

export const directionsUrl = (app: MapsApp, to: Destination) => {
  const at = `${to.lat},${to.lng}`;
  const name = encodeURIComponent(to.name);
  switch (app) {
    case "apple": {
      return `https://maps.apple.com/?daddr=${at}&q=${name}`;
    }
    case "google": {
      return `https://www.google.com/maps/dir/?api=1&destination=${at}`;
    }
    case "osm": {
      return `https://www.openstreetmap.org/?mlat=${to.lat}&mlon=${to.lng}#map=17/${to.lat}/${to.lng}`;
    }
    default: {
      // Android's chooser: every installed maps app answers geo: links.
      return `geo:${at}?q=${at}(${name})`;
    }
  }
};
