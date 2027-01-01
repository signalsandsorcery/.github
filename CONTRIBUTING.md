# Contributing

Thank you for looking. This guide holds for every Signals & Sorcery repository that has no guide of its own.

## Where to start

- **A question or an idea:** [GitHub Discussions](https://github.com/orgs/signalsandsorcery/discussions).
- **A bug:** an issue in the repository it belongs to. Say what you did, what you expected, what happened, and on which system and version. For sound, the shortest example that shows it helps most.
- **Something larger than a fix:** open an issue before you write it, so that no work is lost.
- **A run on a real sound card, phone or plug-in** is worth reporting even when it passes. [What has run on a real device](https://github.com/signalsandsorcery/aethergate-audio-platform/blob/main/docs/real-devices.md) shows how much is still open.

## A pull request

1. Keep it to one change. Say in a sentence what a user gains.
2. Add a test that fails without the change.
3. Run what the repository's CI runs: `.github/workflows/ci.yml` lists the commands, where there is one. For most of the Rust components that begins with

   ```sh
   cargo fmt --all -- --check
   cargo clippy --workspace --all-targets --locked -- -D warnings
   cargo test --workspace --locked
   ```

4. If a README or an example says something else afterwards, change it in the same pull request.

Code that runs on the audio thread does not allocate, lock, wait or do file work. Where a repository has tests for that, they must stay green.

A published version of a file format does not change. A change to `.sasplay` or to the arrangement export starts with an issue in the format's repository.

## Licence

Your contribution is under the licence of the repository you send it to: MIT for the components, Minstrel, Wayfinder and the formats, GPL-3.0-only for Lab (the repository `studio`). Send only work that you may license that way, and name the source of anything you did not make.

## Project governance and security

- [Security policy](SECURITY.md) — private vulnerability reporting
- [Governance](GOVERNANCE.md) — decision process, licence commitment, and how to fork and continue
- [Maintainers](MAINTAINERS.md) — active maintainers and open roles
- [Stability tiers and 1.0 criteria](STABILITY.md)
- [Release runbook](RELEASE-RUNBOOK.md)

