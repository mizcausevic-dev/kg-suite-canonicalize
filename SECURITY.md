# Security Policy

`kg-suite-canonicalize` is a pure-transform library and CLI: it reads JSON, sorts keys, serializes, and hashes. No network listener, no remote fetch, no execution of user-supplied code.

The hash is **content-addressed**: it identifies the canonical bytes, not the source. A consumer that trusts a hash should also independently obtain the doc to verify provenance (origin / signer / fetch URI) before treating the hash as authoritative.

## Supported versions

Only the latest tagged release is supported.

## Reporting a vulnerability

Please use GitHub Security Advisories for private disclosure:

- [Open a security advisory](https://github.com/mizcausevic-dev/kg-suite-canonicalize/security/advisories/new)

Do not file public issues for security reports.
