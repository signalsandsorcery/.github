# Contributing to Signals & Sorcery

This guide covers every repository of the organization that has no contributor guide of its own. [Studio](https://github.com/signalsandsorcery/studio) has [its own](https://github.com/signalsandsorcery/studio/blob/main/sas-app/CONTRIBUTING.md).

## Before you write code

- **A bug:** open an issue in the repository it belongs to, with the version or commit, your system, and the smallest way to reproduce it.
- **A new feature or a changed public API:** ask first, in an issue or in [Discussions](https://github.com/orgs/signalsandsorcery/discussions). It saves you from writing something that can't be merged.
- **A security problem:** don't open an issue. See the [security policy](SECURITY.md).
- **A small fix:** send the pull request.

## Build and test

Each repository's README says how to build it. For a Rust repository, run these before you open a pull request:

```sh
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
```

- `rust-toolchain.toml`, where there is one, picks the Rust version for you.
- Some repositories build against others checked out beside them. Where there is a `.github/siblings.txt`, it lists which ones and at which commit.
- The repository's CI workflow is the full list of checks.

## What we look for in a pull request

- **One change.** Leave unrelated clean-up for another pull request.
- **A test that fails without the change.** If that isn't possible, say how you checked it.
- **Realtime code stays realtime.** Code that runs in an audio callback doesn't allocate, lock, or wait.
- **Speed.** If the change affects code that runs for every audio block, give a before and after measurement.
- **A changelog entry**, where the repository has a `CHANGELOG.md` and a user of the library would notice the change.
- **Say what you didn't test**, such as a system you don't have.

Maintainers review and merge, and publish releases. The Rust crates are before 1.0, so a minor version may change the public API.

## Licence

You contribute under the licence of the repository you send the change to. Its `LICENSE` file names it. Only send work you have the right to license that way.
