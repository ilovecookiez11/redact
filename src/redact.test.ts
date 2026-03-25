import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import { parseKeywords, redact } from "./redact";

// ─── parseKeywords ───────────────────────────────────────────

describe("parseKeywords", () => {
  it("parses single unquoted words separated by commas", () => {
    assert.deepStrictEqual(parseKeywords("foo, bar, baz"), [
      "foo",
      "bar",
      "baz",
    ]);
  });

  it("parses single unquoted words separated by spaces", () => {
    assert.deepStrictEqual(parseKeywords("foo bar baz"), [
      "foo",
      "bar",
      "baz",
    ]);
  });

  it("parses double-quoted phrases", () => {
    assert.deepStrictEqual(
      parseKeywords('"Boston Red Sox", "Pepperoni Pizza"'),
      ["Boston Red Sox", "Pepperoni Pizza"]
    );
  });

  it("parses single-quoted phrases", () => {
    assert.deepStrictEqual(
      parseKeywords("'Cheese Pizza', 'cold beer'"),
      ["Cheese Pizza", "cold beer"]
    );
  });

  it("parses a mix of quoted phrases and bare words", () => {
    assert.deepStrictEqual(
      parseKeywords(`"Boston Red Sox", 'Pepperoni Pizza', beer`),
      ["Boston Red Sox", "Pepperoni Pizza", "beer"]
    );
  });
});

// ─── redact ──────────────────────────────────────────────────

describe("redact", () => {
  it("replaces a single keyword", () => {
    assert.strictEqual(
      redact(["world"], "Hello world!"),
      "Hello XXXX!"
    );
  });

  it("replaces multiple keywords", () => {
    assert.strictEqual(
      redact(["foo", "bar"], "foo met bar at the foo-bar"),
      "XXXX met XXXX at the XXXX-XXXX"
    );
  });

  it("replaces phrases (multi-word)", () => {
    assert.strictEqual(
      redact(["Boston Red Sox"], "The Boston Red Sox won the game"),
      "The XXXX won the game"
    );
  });

  it("is case-insensitive", () => {
    assert.strictEqual(
      redact(["beer"], "I like Beer and BEER and beer"),
      "I like XXXX and XXXX and XXXX"
    );
  });

  it("handles the full example from the assignment", () => {
    const keywords = parseKeywords(
      `"Boston Red Sox", "Pepperoni Pizza", 'Cheese Pizza', beer`
    );
    const text =
      "Hello world Boston Red Sox, Pepperoni Pizza, Cheese Pizza, beer";
    assert.strictEqual(
      redact(keywords, text),
      "Hello world XXXX, XXXX, XXXX, XXXX"
    );
  });
});
