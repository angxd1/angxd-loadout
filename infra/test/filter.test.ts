import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { clean, hasLink, isProfane } from "../lambda/api/filter.js";

describe("isProfane", () => {
  it("catches plain, leet, spaced and stretched spellings", () => {
    for (const s of ["shit", "SHIT!", "sh1t", "$hit", "s h i t", "s.h.i.t", "fuuuuck", "what the fuck", "ＳＨＩＴ"]) {
      assert.equal(isProfane(s), true, s);
    }
  });

  it("sees through invisible joiners", () => {
    for (const s of ["f\u200duck", "sh\u200cit", "n\u200digger"]) assert.equal(isProfane(s), true, JSON.stringify(s));
  });

  it("does not turn punctuation into letters", () => {
    assert.equal(isProfane("hi!"), false);
    assert.equal(isProfane("great work!!! 10/10"), false);
  });

  it("does not flag ordinary words (Scunthorpe problem)", () => {
    for (const s of ["Hello from Nigeria", "Greetings from Niger", "Loved the mini game", "Sunni gang", "proof, uck", "Scunthorpe", "class assessment", "cocktail", "Dickens", "summa cum laude", "grape", "therapist", "pass the assignment", "Shitake"]) {
      assert.equal(isProfane(s), false, s);
    }
  });
});

describe("hasLink", () => {
  it("flags URL-shaped text", () => {
    for (const s of ["http://x", "https://a.b", "www.site", "go to spam.com now", "bit.ly/abc"]) assert.equal(hasLink(s), true, s);
  });
  it("sees through invisible joiners in links", () => {
    for (const s of ["bit\u200d.ly/x", "www\u200d.spam"]) assert.equal(hasLink(s), true, JSON.stringify(s));
  });
  it("lets ordinary sentences through", () => {
    for (const s of ["great work.", "node.js is fine", "see you soon", "v2.0 shipped"]) assert.equal(hasLink(s), false, s);
  });
});

describe("clean", () => {
  it("strips control and invisible characters and collapses spaces", () => {
    assert.equal(clean("  hi\u0000​  there\n\n"), "hi there");
  });
});
