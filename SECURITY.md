# Reporting a security concern

Use GitHub’s private vulnerability reporting for this repository. The report goes to the maintainer and is separate from public issues. [Report a vulnerability privately](https://github.com/danoev/GrandHA/security/advisories/new)

Keep access details and private diagnostics out of public issues, pull requests and community feedback. If the private form is unavailable, use an existing private contact with the maintainer before sending sensitive information. [GitHub private reporting guide](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/report-privately)

Include the GrandHA and Home Assistant Core versions, installation method, affected component, observed impact and a short description from your own isolated installation. Mention whether the issue could expose programming or cause unintended light output. Use synthetic examples. Redact credentials, access tokens, IP addresses, identifying paths, household names and device identifiers.

The latest official beta is the release line under review. Maintainers assess reports privately, coordinate a fix and verification with the reporter when practical, and publish affected versions, mitigation and upgrade guidance once an approved fix is available. If a secret has already been exposed, revoke it through the issuing service. [Installation and rollback](docs/INSTALLATION.md)
