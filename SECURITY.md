# Security policy

This policy covers the public repositories in the [Signals & Sorcery](https://github.com/signalsandsorcery) organization.

## Reporting a vulnerability

Please report security issues privately rather than opening a public issue:

1. If the affected repository shows **Report a vulnerability** on its **Security** page, use that.
2. If it does not, or the problem is in more than one repository or in our servers, email `stevehiehn@gmail.com`.

## What to include

- The affected repository and version or commit SHA.
- A minimal reproducer (for parser, DSP, or plug-in host issues, the smallest input file or test case helps most).
- What happens today and what impact you believe it has.

## Scope

Security reports are welcome for:

- Memory safety issues, undefined behavior, or denial-of-service panics/hangs when reading untrusted audio, MIDI, project, or `.sasplay` files.
- Archive extraction or path-traversal bugs.
- Plug-in host sandbox or process-isolation escapes.
- Accidental introduction of copyleft dependencies into MIT-licensed crates or packages.
- Authentication, authorization, content-security-policy, or data-exposure issues in web components or Lab.

## Response and disclosure

- **Acknowledgement:** best effort within 7 days (the project is currently maintained by a single maintainer; see [MAINTAINERS.md](MAINTAINERS.md)).
- **Disclosure:** coordinated disclosure once a fix is ready and released, or after an agreed timeline.
- **Bounties:** there is no paid bug bounty program at this stage.
