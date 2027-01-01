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

## 2. Rust crates (`crates.io`), in order

A crate can be published only when every crate it names is already in the `crates.io` index, the ones its tests use included. This order holds for all
crates that are published today. Leave out what has no new version, and wait for the index before the next line.

| | Repository | Crates, in this order |
| --- | --- | --- |
| 1 | `runecraft-audio-core` | `runecraft-contracts`, `runecraft-core`, `runecraft-rt`, `runecraft-ipc`, `runecraft-log` |
| 2 | `orrery-musical-time` | `orrery-time` |
| 3 | `cantrips-audio-dsp` | `cantrips`, `cantrips-synth` |
| 4 | `tapestry-session-model` | `tapestry-store` |
| 5 | `leyline-audio-graph` | `leyline-audio-graph`, `leyline-notes` |
| 6 | `scriptorium-audio-media` | `scriptorium-flac`, `scriptorium-codec`, `scriptorium-midi` |
| 7 | `aethergate-audio-platform` | `aethergate`, then `aethergate-cpal`, `-coreaudio`, `-wasapi`, `-ios`, `-android`, `-web` |
| 8 | `procession-timeline-engine` | `procession` |
| 9 | `wayfinder-interactive-music` | `wayfinder-music` |
| 10 | `runepact-contract` | `runepact`, `runepact-reader` |
| 11 | `summoner-plugin-host` | `summoner-proto`, `summoner-rt`, `summoner-plugin`, `summoner` |
| 12 | `grimoire-daw-engine` | `grimoire-core` |

Not on `crates.io`: the crates of `familiar-plugin-sdk`, `minstrel-audio-player` and `simulacrum-synth`, and every crate not named above. Other repositories use
those at an exact commit.

For each crate:

```sh
cargo publish --dry-run --locked -p <crate>
cargo publish --locked -p <crate>
git tag -a <crate>-vX.Y.Z -m "<crate> X.Y.Z"
git push origin <crate>-vX.Y.Z
```

The crate's name is part of the tag because the crates of one repository have versions of their own.

Afterwards, bring the list on the developer site up to date: put the versions into `src/.vuepress/public/crates.json` of `signals-and-sorcery-docs`, then run
`node scripts/published-crates.mjs --write` and `node scripts/published-crates.mjs --registry` there.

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
2. Upload installers and record exact `url`, `version`, `sha256`, `bytes`, `date`, `releaseNotesUrl`, and `sourceUrl` (`https://github.com/signalsandsorcery/studio/tree/vX.Y.Z-<platform>`) in `downloads.json`.
3. Push the annotated platform tag `vX.Y.Z-<platform>` (`mac`, `linux` or `windows`) to `signalsandsorcery/studio`, on the very commit the installer was built from, and `vX.Y.Z` with the first platform of a version. A later platform may be built from a later commit, so a download links its platform's tag.
4. Verify the live [downloads page](https://signalsandsorcery.com/downloads/) links both the installer and **Source of this version** matching `downloads.json`.
