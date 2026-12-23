import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { sitemap } from "./sitemap.ts";

const site = "https://freemadeira.org";

describe("sitemap", () => {
  it("lists a page once per locale, with its translations", () => {
    const xml = sitemap([{ en: "/en/about", pt: "/sobre" }], site);
    const alternates =
      '<xhtml:link rel="alternate" hreflang="pt" href="https://freemadeira.org/sobre"/>' +
      '<xhtml:link rel="alternate" hreflang="en" href="https://freemadeira.org/en/about"/>' +
      '<xhtml:link rel="alternate" hreflang="x-default" href="https://freemadeira.org/sobre"/>';
    assert.ok(
      xml.includes(
        `<url><loc>https://freemadeira.org/sobre</loc>${alternates}</url>`
      )
    );
    assert.ok(
      xml.includes(
        `<url><loc>https://freemadeira.org/en/about</loc>${alternates}</url>`
      )
    );
  });

  it("gives a page in one language no alternates", () => {
    const xml = sitemap([{ pt: "/glossario" }], site);
    assert.ok(
      xml.includes("<url><loc>https://freemadeira.org/glossario</loc></url>")
    );
  });
});
