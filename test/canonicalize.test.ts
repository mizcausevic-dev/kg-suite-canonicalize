import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { canonicalize, verifyHash } from "../src/canonicalize.js";

const here = fileURLToPath(new URL(".", import.meta.url));

function load(name: string): unknown {
  return JSON.parse(readFileSync(`${here}/../fixtures/${name}`, "utf8"));
}

describe("canonicalize", () => {
  it("sorts top-level keys ascending", () => {
    const r = canonicalize({ z: 1, a: 2, m: 3 });
    expect(r.canonical).toBe('{"a":2,"m":3,"z":1}');
  });

  it("sorts nested object keys recursively", () => {
    const r = canonicalize({ outer: { z: 1, a: 2 } });
    expect(r.canonical).toBe('{"outer":{"a":2,"z":1}}');
  });

  it("preserves array order (arrays are semantically ordered)", () => {
    const r = canonicalize({ items: [3, 1, 2] });
    expect(r.canonical).toBe('{"items":[3,1,2]}');
  });

  it("sorts keys inside array elements", () => {
    const r = canonicalize({ items: [{ z: 1, a: 2 }] });
    expect(r.canonical).toBe('{"items":[{"a":2,"z":1}]}');
  });

  it("produces identical canonical output for differently-ordered inputs", () => {
    const a = canonicalize({ a: 1, b: 2 });
    const b = canonicalize({ b: 2, a: 1 });
    expect(a.canonical).toBe(b.canonical);
    expect(a.sha256).toBe(b.sha256);
  });

  it("produces a stable sha256 across runs", () => {
    const r1 = canonicalize(load("agent-card.json"));
    const r2 = canonicalize(load("agent-card.json"));
    expect(r1.sha256).toBe(r2.sha256);
    expect(r1.sha256).toMatch(/^sha256:[a-f0-9]{64}$/);
  });

  it("computes the same hash regardless of input key order", () => {
    const card = load("agent-card.json") as Record<string, unknown>;
    const shuffled: Record<string, unknown> = {};
    const keys = Object.keys(card);
    for (let i = keys.length - 1; i >= 0; i--) shuffled[keys[i]] = card[keys[i]];
    expect(canonicalize(card).sha256).toBe(canonicalize(shuffled).sha256);
  });

  it("supports pretty-print with stable hashes (different canonical, different hash)", () => {
    const compact = canonicalize({ a: 1, b: 2 });
    const pretty = canonicalize({ a: 1, b: 2 }, { pretty: true });
    expect(pretty.canonical).toContain("\n");
    // Pretty form is documented to hash differently — it's only for human inspection.
    expect(pretty.sha256).not.toBe(compact.sha256);
  });

  it("computes size_bytes accurately (UTF-8)", () => {
    const r = canonicalize({ x: "héllo" });
    expect(r.size_bytes).toBe(Buffer.byteLength(r.canonical, "utf8"));
  });

  it("handles primitives, null, and booleans", () => {
    expect(canonicalize(0).canonical).toBe("0");
    expect(canonicalize(null).canonical).toBe("null");
    expect(canonicalize(true).canonical).toBe("true");
    expect(canonicalize("hello").canonical).toBe('"hello"');
  });

  it("throws on undefined input", () => {
    expect(() => canonicalize(undefined)).toThrow(/input is required/);
  });

  it("throws when input is a top-level function (unserializable)", () => {
    expect(() => canonicalize(() => 1)).toThrow(/could not be serialized/);
  });
});

describe("verifyHash", () => {
  it("returns true when hash matches", () => {
    const card = load("agent-card.json");
    const { sha256 } = canonicalize(card);
    expect(verifyHash(card, sha256)).toBe(true);
  });

  it("returns false when hash differs", () => {
    expect(verifyHash({ a: 1 }, "sha256:0000000000000000000000000000000000000000000000000000000000000000")).toBe(false);
  });

  it("returns false when prefix is missing", () => {
    expect(verifyHash({ a: 1 }, "deadbeef")).toBe(false);
  });

  it("returns true even when the input object is reordered between hash and verify", () => {
    const a = { x: 1, y: 2, z: 3 };
    const b = { z: 3, x: 1, y: 2 };
    const { sha256 } = canonicalize(a);
    expect(verifyHash(b, sha256)).toBe(true);
  });
});
