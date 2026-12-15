import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { directionsUrl, mapsApps } from "./directions.ts";

const cafe = { lat: 32.6505, lng: -16.9089, name: "Café & Bar" };

describe("mapsApps", () => {
  it("offers Apple Maps first on iOS", () => {
    assert.deepEqual(mapsApps("ios"), ["apple", "google", "osm"]);
  });

  it("offers the system chooser on Android", () => {
    assert.equal(mapsApps("android")[0], "system");
  });

  it("offers only web maps on the web", () => {
    assert.deepEqual(mapsApps("web"), ["google", "osm"]);
  });
});

describe("directionsUrl", () => {
  it("encodes the name for Apple Maps", () => {
    assert.equal(
      directionsUrl("apple", cafe),
      "https://maps.apple.com/?daddr=32.6505,-16.9089&q=Caf%C3%A9%20%26%20Bar"
    );
  });

  it("asks Google Maps for directions", () => {
    assert.equal(
      directionsUrl("google", cafe),
      "https://www.google.com/maps/dir/?api=1&destination=32.6505,-16.9089"
    );
  });

  it("drops a marker on OpenStreetMap", () => {
    assert.match(directionsUrl("osm", cafe), /mlat=32\.6505&mlon=-16\.9089/u);
  });

  it("uses a geo: link for Android's chooser", () => {
    assert.ok(directionsUrl("system", cafe).startsWith("geo:32.6505,-16.9089"));
  });
});
