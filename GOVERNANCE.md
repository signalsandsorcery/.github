# Governance

## Current model

Signals & Sorcery is currently maintained by its founder (`@shiehn`). Adding co-maintainers and backup organization ownership is a planned milestone. See [MAINTAINERS.md](MAINTAINERS.md) for current roles.

## How decisions are made

- **Bug fixes, tests, and documentation:** submitted as pull requests and merged once CI is green and reviewed.
- **Breaking public API changes, realtime-safety rule changes, or published file format changes** (`.sasplay`, arrangement export): start with an issue in the affected repository before writing implementation code.
- **Format stability:** a published version of a file format does not change in place; incompatible changes require a new version.

## Licence commitment

Every reusable component, player, and format repository stays **MIT**:

- `runecraft-audio-core`, `orrery-musical-time`, `leyline-audio-graph`, `cantrips-audio-dsp`, `aethergate-audio-platform`, `procession-timeline-engine`, `scriptorium-audio-media`, `tapestry-session-model`, `summoner-plugin-host`, `familiar-plugin-sdk`, `wayfinder-interactive-music`, `minstrel-audio-player`, `grimoire-daw-engine`, `glyphwork-audio-ui`, `simulacrum-synth`, `athanor-packer`, `blueprints`, `runepact-contract`, and `sas-arrangement-export-contract`.

Every Rust repository guards its dependency tree in CI with `cargo deny check`, so that GPL, LGPL, or AGPL dependencies cannot enter silently. Glyphwork's CI refuses any outside dependency. `athanor-packer` and `sas-arrangement-export-contract` have no automated licence check yet.

The `*-wasm-headless` repositories and `signalsmith-stretch-wasm` are builds of other people's work. Each keeps the licence of its original, and some of those are GPL: read the `LICENSE` there.

**Lab** (the repository `studio`) is licensed under **GPL-3.0-only**.

## How to fork and continue

Anyone may fork and continue Signals & Sorcery without upstream permission under the repository licences above:

1. **Fork the repositories you need** into your own GitHub organization or account.
2. **Preserve licence files and attribution:** keep `LICENSE` intact in MIT forks and obey GPL-3.0-only (including corresponding source) for forks of Lab.
3. **Keep builds reproducible:** cross-repository dependencies are pinned either to published `crates.io` versions or to exact 40-character git commit SHAs in `Cargo.toml` or `.github/siblings.txt` — never floating branches.
4. **Update pins in your fork:** when you change a forked dependency, update its `rev = "<sha>"` in `Cargo.toml` (and `allow-git` in `deny.toml` if the repository URL changes) or its entry in `.github/siblings.txt`.
5. **Run CI in your fork:** every repository named above has its checks in `.github/workflows/` (`validate.yml` in `sas-arrangement-export-contract`, `ci.yml` in all others).
6. **Rename crate prefixes if publishing publicly:** if upstream `crates.io` ownership is unavailable, publish forked crates under your own prefix or registry and keep `STABILITY.md` criteria in view.
