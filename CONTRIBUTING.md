# Contributing to GrandHA

If you have programmed a show, set up a lamp, translated a control label or tried the demo for the first time, you have experience that can help improve GrandHA.

| What you can contribute | Where to start |
| --- | --- |
| A lighting workflow or user-interface improvement | Choose **Feature request**. Describe the task, today's workaround and how you would know the change works. |
| A fault | Choose **Bug report**. List the installed versions, intended behaviour, observed behaviour and shortest repeatable steps. |
| A beta session | Choose **Beta tester feedback**. Tell us which fixtures you selected, what you stored and where the interface matched or surprised you. |
| A fixture result | Choose **Device compatibility**. Separate advertised capabilities from what you saw on the lamp. Include firmware, integration and timing where known. |
| Documentation or translation | Send a focused correction with the relevant page, control label or translation key and its context. |
| Code or tests | Find an accepted issue or offer to take a task marked `help-wanted`. Describe the smallest change that meets its acceptance criteria. |

Use **Settings → Help & Community** in GrandHA or select a form in the official repository. GitHub issues, comments, attachments, commits and sign-offs are public. Remove household names, usernames, IP addresses, tokens, file paths and device identifiers from examples and screenshots. Use **Lamp A** and **Lamp B**. Share a short sanitised excerpt when a log is useful. Keep full backups and registries private. [Issue forms](https://github.com/danoev/GrandHA/issues/new/choose) · [Beta testing](docs/BETA_TESTING.md) · [Compatibility reporting](docs/COMPATIBILITY.md) · [Private security reporting](SECURITY.md)

## Agree on significant changes

A small fix, documentation improvement or focused regression test can go straight to a pull request. For substantial work, open an issue first and agree the goal, acceptance criteria and boundaries with a maintainer. This applies particularly to the engine, ownership, dispatch limits, storage format, frontend framework, Programmer workflow, automation identifiers, security, Core compatibility and release mechanisms. Present alternatives while the design is still easy to change.

Working upstream gives future users a maintained implementation and a shared set of tests. Independently maintained versions may use the permissions granted by their applicable licences. The project owner decides what belongs in official GrandHA. [Governance](GOVERNANCE.md) · [Branding](docs/BRANDING.md)

## Prepare a pull request

1. Create a focused branch in your development checkout. Keep runtime assets, tests and relevant documentation together. For frontend changes, rebuild the bundled panel.
2. Run the development checks. Python changes use Ruff, mypy and pytest. Frontend changes use the frontend tests and build check. Test physical-output changes against synthetic fixtures first, including ownership conflicts, bounded dispatch and restoration after a manual change. A small non-critical group is appropriate for any subsequent hardware check. [Development guide](docs/DEVELOPMENT.md)
3. In the pull request, include the problem, the changed behaviour, the commands and results you actually observed, and any untested claims. State which Core versions you tested and distinguish simulator results, a real Core process and physical equipment. Attach a cropped screenshot where it explains an interface change.
4. List new code, assets or dependencies obtained elsewhere, their origin, exact version or revision, licence and retained notices. Describe any migration or rollback implications. A maintainer reviews the changes before an official merge. [Third-party materials](docs/THIRD_PARTY.md)

### AI assistance

GrandHA welcomes AI-assisted work and uses AI-assisted engineering itself. The person submitting the change must understand and review the result, explain its design, check assumptions against the supported Home Assistant version, establish provenance and supply appropriate tests. Disclose substantial AI assistance where it helps the reviewer, including which parts it generated and how you verified them. Record actual results and limitations.

### Contribution sign-off

GrandHA uses the Developer Certificate of Origin 1.1 for contributions under GPL-3.0-only. A sign-off certifies the contributor's right to submit the material and records its provenance. Copyright stays with its holders. Keep separately licensed material identified and retain its notices. [Developer Certificate of Origin](https://developercertificate.org/) · [Project licence](LICENSE) · [Licensing decision](docs/LICENSING_REVIEW.md)

Read the certificate and review your Git author identity. Use an email address you are willing to publish, such as your GitHub-provided no-reply address. Add a `Signed-off-by` trailer to each commit you can certify with this command.

```sh
git commit -s
```

Sign only for yourself. Identify the original source and retain notices when you build on someone else's work. Maintainers review sign-offs in the pull request. [Git commit sign-off](https://git-scm.com/docs/git-commit#Documentation/git-commit.txt---signoff) · [GitHub email privacy](https://docs.github.com/en/account-and-profile/reference/email-addresses-reference)
