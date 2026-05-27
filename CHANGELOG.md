# Changelog

## v0.1.0 — 2026-05-26

- Initial release: `canonicalize(input, opts?)` → `{ canonical, sha256, size_bytes }`.
- Recursive key-sort across nested objects; arrays preserve order (semantically meaningful in Suite specs).
- Compact UTF-8 canonical output by default; `pretty: true` for 2-space indent (still hashes stably).
- `verifyHash(input, expectedSha256)` for diff / audit re-verification.
- CLI: `kg-suite-canonicalize <input.json> [--hash | --verify <sha256:hex> | --pretty | --out FILE]`.
- 16 tests, 100% statements / 100% branches coverage on `canonicalize.ts`.
- Single fixture: a deliberately key-shuffled AgentCard.
- Sits alongside `kg-protocol-detect`, `kg-suite-conformance-runner`, and `kg-suite-spec-version-tracker` as a cross-protocol primitive.
- Node 20/22 CI (lint, typecheck, coverage, build, demo, `npm audit`), AGPL-3.0-or-later, Dependabot.
