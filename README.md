# kg-suite-canonicalize

[![CI](https://github.com/mizcausevic-dev/kg-suite-canonicalize/actions/workflows/ci.yml/badge.svg)](https://github.com/mizcausevic-dev/kg-suite-canonicalize/actions/workflows/ci.yml)
[![License: AGPL-3.0-or-later](https://img.shields.io/badge/License-AGPL--3.0--or--later-blue.svg)](LICENSE)

Canonicalize any Kinetic Gain Suite spec document — AgentCard, MCP Tool Card, prompt provenance, evidence bundle — and emit a **stable sha256** suitable for diff / audit chains, signature anchoring, and dedupe.

Cross-protocol primitive, sits alongside:

- [`kg-protocol-detect`](https://github.com/mizcausevic-dev/kg-protocol-detect) — route a doc to its protocol
- [`kg-suite-conformance-runner`](https://github.com/mizcausevic-dev/kg-suite-conformance-runner) — validate required blocks per spec
- [`kg-suite-spec-version-tracker`](https://github.com/mizcausevic-dev/kg-suite-spec-version-tracker) — track spec-version drift
- **`kg-suite-canonicalize`** — stable hash + canonical form

Part of the [Kinetic Gain Suite](https://suite.kineticgain.com/).

---

## What "canonical" means here

- **Keys at every depth** are sorted ascending.
- **Arrays preserve order** — order is semantically meaningful (a `relationships[]` array, a `tools[]` list, an evaluation sequence).
- **Compact output** by default (no whitespace) — deterministic across parsers and machines.
- **Hash is `sha256:<hex>`** (the same prefix shape every Suite spec uses for hash fields).

If you canonicalize the same logical document on Linux, on macOS, in Node, in Python, you get the same canonical string and the same hash.

## CLI

```bash
# Emit canonical JSON to stdout
kg-suite-canonicalize card.json

# Emit only the sha256
kg-suite-canonicalize card.json --hash

# Verify against a known hash
kg-suite-canonicalize card.json --verify sha256:abc123...

# Pretty-print for inspection (still hashes stably, but uses different canonical bytes)
kg-suite-canonicalize card.json --pretty
```

Exit codes:

- `0` — success / hash matched
- `1` — hash mismatch (verify mode)
- `2` — usage / I/O error

## Library API

```ts
import { canonicalize, verifyHash } from "kg-suite-canonicalize";

const card = JSON.parse(readFileSync("agent-card.json", "utf8"));
const { canonical, sha256, size_bytes } = canonicalize(card);

// later, after the card is re-fetched:
if (!verifyHash(card, sha256)) throw new Error("agent card content changed");
```

## Why arrays preserve order

In the Suite specs, the **order of an array carries meaning** — `evidence-bundle-spec` uses `items[]` order to express citation precedence, `prompt-provenance-spec` uses `evaluations[]` chronologically, `mcp-tool-card-spec` uses `refusal_modes[]` as a priority list. Sorting arrays would silently change those semantics. We only sort *keys*, not array elements.

If you want set-equality semantics, use `JSON.stringify([...arr].sort())` separately before passing into this tool.

## License

[AGPL-3.0-or-later](LICENSE)
