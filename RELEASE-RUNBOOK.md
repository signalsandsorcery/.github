# Release runbook

This runbook documents the steps to cut a release of Signals & Sorcery components, Glyphwork, and Studio.

## 1. Pre-release checks

- Confirm `main` CI is green on the repositories being released.
- For Rust workspaces:
  ```sh
  cargo fmt --all -- --check
  cargo clippy --workspace --all-targets --locked -- -D warnings
  RUSTDOCFLAGS="-D warnings" cargo doc --workspace --no-deps --locked
  cargo deny check
  cargo test --workspace --locked
  ```
- Update `CHANGELOG.md` and bump versions cleanly.
- Confirm release artifacts contain no local machine paths or secrets.

## 2. Rust crates (`crates.io`) layered order

Publish lower layers first and wait for the `crates.io` index before publishing dependents:

- **Layer 0 (no internal Signals & Sorcery dependencies):**
  - `runecraft-audio-core`
  - `orrery-musical-time`
  - `runepact-contract`
- **Layer 1 (depend on Layer 0):**
  - `leyline-audio-graph`
  - `cantrips-audio-dsp`
  - `aethergate-audio-platform`
  - `scriptorium-audio-media`
  - `tapestry-session-model`
  - `procession-timeline-engine`
  - `familiar-plugin-sdk`
- **Layer 2 (depend on Layer 1):**
  - `summoner-plugin-host`
  - `wayfinder-interactive-music`
  - `minstrel-audio-player`
  - `grimoire-daw-engine`

For each crate:

```sh
cargo publish --dry-run --locked -p <crate>
cargo publish --locked -p <crate>
git tag -a vX.Y.Z -m "<crate> X.Y.Z"
git push origin vX.Y.Z
```

## 3. Glyphwork (`glyphwork-audio-ui`)

```sh
node scripts/build.mjs
git diff --exit-code dist/
node --test tests/*.test.mjs
git tag -a vX.Y.Z -m "glyphwork X.Y.Z"
git push origin vX.Y.Z
```

## 4. Studio (`studio`)

1. Build and smoke-test installers for the target platform (macOS Apple silicon, Linux `.deb` + AppImage, Windows x64).
2. Upload installers and record exact `url`, `version`, `sha256`, `bytes`, `date`, `releaseNotesUrl`, and `sourceUrl` (`https://github.com/signalsandsorcery/studio/tree/vX.Y.Z`) in `downloads.json`.
3. Push the annotated release tag `vX.Y.Z` to `signalsandsorcery/studio` (and platform tag `vX.Y.Z-<platform>` when releasing per platform).
4. Verify the live [downloads page](https://signalsandsorcery.com/downloads/) links both the installer and **Source of this version** matching `downloads.json`.
