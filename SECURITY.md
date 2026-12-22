# Security policy

This policy covers every repository of the organization that has no security policy of its own.

## Report a vulnerability

Please don't describe a security problem in a public issue, discussion or pull request.

1. Open the repository's **Security** tab and choose **Report a vulnerability**. Only the maintainers can read the report.
2. If you don't see that button, open an issue that says only that you have a security report to make. Leave out all details. A maintainer will arrange a private way to send it.

Include what you found, how to reproduce it, the version or commit, and what an attacker could do with it.

We aim to acknowledge a report within 5 working days and to fix a high-impact problem within 30 days. We'll credit you in the changelog if you'd like.

## Supported versions

The Rust crates are before 1.0. Fixes go into the next release of the newest version; older versions don't get their own fixes.

## What counts

- **In scope:** the code in these repositories, and how it is built and published. A crash or memory error caused by a file, a plug-in message, or network input is in scope.
- **Out of scope:** problems in a dependency (please report them to that project), and scanner results without a demonstrated effect.
