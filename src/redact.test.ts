import { describe, it } from "node:test";
import * as assert from "node:assert/strict";
import { parseKeywords, redact, unredact, xorEncode, xorDecode } from "./redact";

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

// ─── xorEncode / xorDecode ───────────────────────────────────

describe("xorEncode / xorDecode", () => {
  it("round-trips a simple string", () => {
    const key = "secret";
    const original = "Hello world";
    const encoded = xorEncode(original, key);
    assert.strictEqual(xorDecode(encoded, key), original);
  });

  it("round-trips multi-byte / special characters", () => {
    const key = "mykey";
    const original = "Pepperoni Pizza!";
    const encoded = xorEncode(original, key);
    assert.strictEqual(xorDecode(encoded, key), original);
  });

  it("produces different output for different keys", () => {
    const text = "same text";
    assert.notStrictEqual(xorEncode(text, "key1"), xorEncode(text, "key2"));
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

  it("produces [REDACTED:...] markers when a key is provided", () => {
    const result = redact(["secret"], "This is secret info", "mykey");
    assert.match(result, /\[REDACTED:[0-9a-f]+\]/);
    assert.ok(!result.includes("secret"));
  });
});

// ─── unredact ────────────────────────────────────────────────

describe("unredact", () => {
  it("restores a single redacted keyword", () => {
    const key = "testkey";
    const redacted = redact(["world"], "Hello world!", key);
    assert.strictEqual(unredact(key, redacted), "Hello world!");
  });

  it("restores multiple redacted keywords", () => {
    const key = "abc";
    const keywords = ["foo", "bar"];
    const redacted = redact(keywords, "foo met bar", key);
    assert.strictEqual(unredact(key, redacted), "foo met bar");
  });

  it("restores redacted phrases", () => {
    const key = "secret123";
    const keywords = parseKeywords(
      `"Boston Red Sox", "Pepperoni Pizza", 'Cheese Pizza', beer`
    );
    const original =
      "Hello world Boston Red Sox, Pepperoni Pizza, Cheese Pizza, beer";
    const redacted = redact(keywords, original, key);
    assert.strictEqual(unredact(key, redacted), original);
  });

  it("preserves case of the original matched text", () => {
    const key = "k";
    const redacted = redact(["beer"], "I like Beer and BEER", key);
    const restored = unredact(key, redacted);
    assert.strictEqual(restored, "I like Beer and BEER");
  });

  it("does not alter text when given the wrong key", () => {
    const redacted = redact(["secret"], "This is secret info", "rightkey");
    const wrongResult = unredact("wrongkey", redacted);
    assert.notStrictEqual(wrongResult, "This is secret info");
  });
});
