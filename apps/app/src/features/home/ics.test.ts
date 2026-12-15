import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { eventIcs, icsStamp, icsText } from "./ics.ts";

describe("icsStamp", () => {
  it("writes UTC without separators or milliseconds", () => {
    assert.equal(icsStamp("2026-12-18T19:00:00.000Z"), "20261218T190000Z");
  });

  it("converts offsets to UTC", () => {
    assert.equal(icsStamp("2026-06-01T10:30:00+01:00"), "20260601T093000Z");
  });
});

describe("icsText", () => {
  it("escapes commas, semicolons, backslashes and newlines", () => {
    assert.equal(
      icsText("Rua A, 12; Funchal\\Madeira\nSee you"),
      String.raw`Rua A\, 12\; Funchal\\Madeira\nSee you`
    );
  });
});

describe("eventIcs", () => {
  const event = {
    description: "Bring a wallet.",
    end: "2026-12-18T21:00:00.000Z",
    id: "meetup",
    location: "Café, Funchal",
    start: "2026-12-18T19:00:00.000Z",
    title: "Bitcoin Meetup",
  };

  it("wraps one event in a calendar, with CRLF lines", () => {
    const ics = eventIcs(event, "2026-12-15T09:00:00.000Z");
    const lines = ics.split("\r\n");
    assert.equal(lines[0], "BEGIN:VCALENDAR");
    assert.equal(lines.at(-1), "END:VCALENDAR");
    assert.ok(lines.includes("UID:meetup@freemadeira.org"));
    assert.ok(lines.includes("DTSTART:20261218T190000Z"));
    assert.ok(lines.includes(String.raw`LOCATION:Café\, Funchal`));
    assert.ok(!ics.includes("URL:"));
  });

  it("adds the link when there is one", () => {
    const ics = eventIcs(
      { ...event, link: "https://satlantis.io/e/1" },
      "2026-12-15T09:00:00.000Z"
    );
    assert.ok(ics.includes("URL:https://satlantis.io/e/1"));
  });
});
