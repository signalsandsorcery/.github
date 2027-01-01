# Stability tiers and 1.0 criteria

Component statuses on [signalsandsorcery.com/components](https://signalsandsorcery.com/components/) use the first three of these four. The fourth begins with version 1.0.

## Tiers

- **Developer preview (`0.x`):** runs, and its shape still changes. Public APIs may change between minor versions.
- **Ready to try (`0.x`):** works and is tested. Your own case, such as the plug-ins you need, is the test that is left.
- **Ready to use (`0.x`):** tested automatically on macOS, Windows and Linux (Glyphwork in browsers), and at work in real applications. APIs are settling, though breaking changes are still possible in minor versions with release notes.
- **Stable (`1.0+`):** strict SemVer compatibility across minor and patch releases.

## Written 1.0 criteria

A crate or package is ready for `1.0.0` only when all applicable criteria hold:

1. **Settled API & changelog:** public API has been unchanged in breaking ways across at least two consecutive minor releases, with a current `CHANGELOG.md` and SemVer discipline.
2. **Cross-platform CI:** automated tests pass on macOS, Linux, and Windows (plus `wasm32-unknown-unknown` for browser-capable crates). Realtime crates include audio-thread allocation/lock checks; parsers and readers include hostile or corrupt input tests.
3. **Licence & advisory hygiene:** `cargo deny check` passes cleanly for Rust crates (permissive dependency tree, no unaddressed advisories). TypeScript packages pass their dependency/licence checks.
4. **Published & documented:** Rust crates are published on `crates.io`, build cleanly with `RUSTDOCFLAGS="-D warnings" cargo doc --no-deps`, and are exercised by at least one consumer or example in `blueprints` or `grimoire-daw-engine`.
5. **Format contracts (`runepact-contract`, `sas-arrangement-export-contract`):** versioned specification document, checked-in conformance vectors, and backward-compatible reader support across minor versions.
