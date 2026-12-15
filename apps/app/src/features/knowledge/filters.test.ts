import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { Resource, Talk } from "../../data/types.ts";
import {
  defaultLanguage,
  filterResources,
  filterTalks,
  NO_FILTERS,
  searchTerms,
} from "./filters.ts";

const talk = (id: string, language: "en" | "pt", title: string): Talk => ({
  date: "2026-11-20T19:00:00.000Z",
  description: "A talk at the monthly meetup.",
  id,
  language,
  learnings: [],
  slidesUrl: "https://example.org/slides.pdf",
  title,
});

const resource = (id: string, overrides: Partial<Resource> = {}): Resource => ({
  description: "Read it on the bus.",
  durationMinutes: 20,
  id,
  language: "en",
  level: "beginner",
  source: "example.org",
  title: id,
  type: "course",
  url: "https://example.org/file.pdf",
  ...overrides,
});

const talks = [
  talk("custody", "pt", "Autocustódia sem medo"),
  talk("merchant", "en", "Lightning at the café"),
];
const resources = [
  resource("basics"),
  resource("whitepaper", {
    level: "intermediate",
    title: "Bitcoin whitepaper",
    type: "presentation",
  }),
  resource("guia", { language: "pt", title: "Guia para comerciantes" }),
];

describe("searchTerms", () => {
  it("splits on whitespace and drops the empty", () => {
    assert.deepEqual(searchTerms("  self   custody "), ["self", "custody"]);
    assert.deepEqual(searchTerms("   "), []);
  });
});

describe("filterTalks", () => {
  it("keeps everything with no filters", () => {
    assert.equal(filterTalks(talks, NO_FILTERS).length, 2);
  });

  it("matches without accents or case", () => {
    const found = filterTalks(talks, { ...NO_FILTERS, search: "AUTOCUSTODIA" });
    assert.deepEqual(
      found.map((each) => each.id),
      ["custody"]
    );
  });

  it("needs every word to match", () => {
    assert.equal(
      filterTalks(talks, { ...NO_FILTERS, search: "lightning medo" }).length,
      0
    );
  });

  it("hides talks for courses, not for a level", () => {
    assert.equal(
      filterTalks(talks, { ...NO_FILTERS, type: "course" }).length,
      0
    );
    assert.equal(
      filterTalks(talks, { ...NO_FILTERS, level: "intermediate" }).length,
      2
    );
  });

  it("filters by language", () => {
    const found = filterTalks(talks, { ...NO_FILTERS, language: "en" });
    assert.deepEqual(
      found.map((each) => each.id),
      ["merchant"]
    );
  });
});

describe("filterResources", () => {
  it("combines type, level and language", () => {
    const found = filterResources(resources, {
      ...NO_FILTERS,
      language: "en",
      level: "beginner",
      type: "course",
    });
    assert.deepEqual(
      found.map((each) => each.id),
      ["basics"]
    );
  });

  it("searches titles and descriptions", () => {
    assert.equal(
      filterResources(resources, { ...NO_FILTERS, search: "bus" }).length,
      3
    );
    assert.equal(
      filterResources(resources, { ...NO_FILTERS, search: "white" }).length,
      1
    );
  });
});

describe("defaultLanguage", () => {
  it("is the app's language when there is content in it", () => {
    assert.equal(defaultLanguage("pt", [...talks, ...resources]), "pt");
  });

  it("is all when there is none", () => {
    assert.equal(defaultLanguage("pt", resources.slice(0, 2)), null);
  });
});
