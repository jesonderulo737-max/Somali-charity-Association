import assert from "node:assert/strict";
import test from "node:test";
import { isPublicProductionPage, publicPageviewOnly } from "../src/visitor-analytics.js";

test("only public pages on the charity's custom domains are tracked", () => {
  for (const host of ["somalicharity1.org", "www.somalicharity1.org"]) {
    assert.equal(isPublicProductionPage(new URL("https://" + host + "/mashaariicda")), true);
  }
  for (const path of ["/staff", "/staff/", "/supporter", "/supporter/preferences", "/api/sco"]) {
    const url = "https://somalicharity1.org" + path;
    assert.equal(isPublicProductionPage(new URL(url)), false);
    assert.equal(publicPageviewOnly({ type: "pageview", url }), null);
  }
  assert.equal(isPublicProductionPage(new URL("https://somali-charity-association.vercel.app/")), false);
});

test("pageview URLs contain no query or fragment, and custom events are dropped", () => {
  const url = "https://somalicharity1.org/deeq?private=example#secret";
  assert.deepEqual(publicPageviewOnly({ type: "pageview", url }), {
    type: "pageview", url: "https://somalicharity1.org/deeq",
  });
  assert.equal(publicPageviewOnly({ type: "event", url }), null);
  assert.equal(publicPageviewOnly({ type: "pageview", url: "not a URL" }), null);
});
