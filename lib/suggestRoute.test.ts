import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { splitPathIntoWords, suggestRoute } from "./suggestRoute.ts";

describe("splitPathIntoWords", () => {
  it("splits nested and hyphenated paths into lowercase words", () => {
    assert.deepEqual(splitPathIntoWords("/deep/nested/My-Projects_2026"), [
      "deep",
      "nested",
      "my",
      "projects",
      "2026",
    ]);
  });

  it("returns an empty array for root or punctuation-only paths", () => {
    assert.deepEqual(splitPathIntoWords("/"), []);
    assert.deepEqual(splitPathIntoWords("///---"), []);
  });
});

describe("suggestRoute", () => {
  const routes = ["/about", "/projects", "/contact"];

  it("matches close typos like /projets or /abot", () => {
    assert.equal(suggestRoute("/projets", routes), "/projects");
    assert.equal(suggestRoute("/abot", routes), "/about");
    assert.equal(suggestRoute("/contct", routes), "/contact");
  });

  it("matches a word inside a deeply nested or multi-word missing URL", () => {
    assert.equal(suggestRoute("/old/archive/my-project-list", routes), "/projects");
    assert.equal(suggestRoute("/team/about-us", routes), "/about");
    assert.equal(suggestRoute("/help/contact-support", routes), "/contact");
  });

  it("matches prefixes of at least 3 characters", () => {
    assert.equal(suggestRoute("/proj", routes), "/projects");
  });

  it("returns null when no word resembles any real route", () => {
    assert.equal(suggestRoute("/deep/nested/missing-route", routes), null);
    assert.equal(suggestRoute("/nonexistent-route", routes), null);
    assert.equal(suggestRoute("/xyz", routes), null);
    assert.equal(suggestRoute("/", routes), null);
  });

  it("ignores short noisy words under 3 characters", () => {
    assert.equal(suggestRoute("/ab/pr", routes), null);
  });
});
