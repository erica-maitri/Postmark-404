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
  it("matches close typos across about, projects, contact, and home", () => {
    assert.equal(suggestRoute("/projets"), "/projects");
    assert.equal(suggestRoute("/abot"), "/about");
    assert.equal(suggestRoute("/contct"), "/contact");
    assert.equal(suggestRoute("/hom"), "/");
    assert.equal(suggestRoute("/home-page"), "/");
  });

  it("matches a word inside a deeply nested or multi-word missing URL", () => {
    assert.equal(suggestRoute("/old/archive/my-project-list"), "/projects");
    assert.equal(suggestRoute("/team/about-us"), "/about");
    assert.equal(suggestRoute("/help/contact-support"), "/contact");
  });

  it("matches prefixes of at least 3 characters", () => {
    assert.equal(suggestRoute("/proj"), "/projects");
  });

  it("returns null when no word resembles any real route", () => {
    assert.equal(suggestRoute("/deep/nested/missing-route"), null);
    assert.equal(suggestRoute("/hello/nothing-here"), null);
    assert.equal(suggestRoute("/nonexistent-route"), null);
    assert.equal(suggestRoute("/zzz"), null);
    assert.equal(suggestRoute("/a/b/c"), null);
    assert.equal(suggestRoute("/"), null);
  });

  it("ignores short noisy words under 3 characters", () => {
    assert.equal(suggestRoute("/ab/pr"), null);
  });
});
