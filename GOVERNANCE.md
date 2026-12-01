# How GrandHA is maintained

GrandHA is a small, maintainer-led lighting project. A useful contribution can be a two-minute account of where a programmer lost track of a fixture selection, a compatibility test on one lamp, or a reviewed change to the scheduler.

The maintainer of the official repository is @danoev. The founder is the sole project originator, product owner and lead maintainer. The founder has final responsibility for product direction, priorities, branding, security decisions and approval of official releases and Marketplace distribution. The owner can designate maintainers and publish their scope in the official repository. Designated maintainers review code, decide whether a change fits the architecture and programming workflow, and coordinate beta tests within that scope. Contributors retain credit for their work. At the initial private-beta review the founder reported no external contributors, previous licence grants or known distribution. The provenance record tracks that declaration and subsequent changes. [Third-party materials](docs/THIRD_PARTY.md)

## From a report to a release

Use the relevant issue form for a feature, bug, beta session or device report. A maintainer checks duplicates, asks for missing evidence and explains the decision in the issue. For a security concern, use the private reporting route. [Security policy](SECURITY.md)

| Issue stage | Maintainer action |
| --- | --- |
| `needs-triage` | Identify the operator's task, affected component and available evidence. |
| `needs-information` | Ask one concrete question or request a small anonymised example. |
| `under-review` | Assess product fit, professional workflow, usefulness in a home, reliability, device traffic, security, implementation effort and ongoing maintenance. |
| `accepted` | Record the intended outcome and acceptance criteria. |
| `planned` | Assign an appropriate roadmap milestone when scope and capacity are known. |
| `in-development` | Link the implementation or pull request and identify who is working on it. |
| `beta-testing` | Identify the build, representative fixtures, verification steps and outstanding checks. |
| `released` | Link the release notes and record the version containing the change. |
| `deferred`, `duplicate`, `out-of-scope` | Explain the decision. Link the original issue or document what new evidence would change the decision. |

Use one current stage and relevant category labels. The initial categories are `feature-request`, `bug`, `beta-feedback`, `compatibility`, `programmer`, `effects-engine`, `frontend`, `automation`, `performance` and `documentation`. Add `good-first-issue` or `help-wanted` when a task is ready for someone to take. Reserve `security` for work approved for public discussion after coordinated disclosure. Create the labels when establishing the official repository so the forms can apply them. [Development roadmap](docs/ROADMAP.md) · [GitHub issue forms](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms)

Users can add a use case or reaction to an existing request. Evidence that a change prevents unintended physical output or makes an everyday programming task possible can change its priority. The owner resolves competing priorities and records the reasoning.

## Protecting the official repository

These controls define the policy for the official repository. The founder verifies enforcement when enabling or changing GitHub protection rules. [Official repository](https://github.com/danoev/GrandHA)

1. Protect the default branch with pull requests, resolved discussions and the passing Core-version CI checks from **Verify GrandHA**. Select the actual check names reported by GitHub. Add hassfest and Marketplace checks as required release gates once the official repository metadata is configured. Block force pushes and deletion of the default branch.
2. For outside contributions, require approval from a designated maintainer with write access. Add the verified owner or a visible write-access team to the global rule in CODEOWNERS and test that review requests reach them. Later, use narrower rules for the engine, storage, security or release workflows when those areas have named maintainers. [GitHub code owners](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners)
3. While the founder is the only maintainer, keep an owner-only way to merge an owner-authored pull request after CI and documented self-review. GitHub prevents authors from approving their own pull requests. Where the plan supports rulesets, separate the required-check rule from the review rule and give the owner a pull-request-only bypass for the review rule. Keep the required checks in force. If the plan lacks that control, retain owner merge authority and apply the review policy manually. Once a second maintainer is appointed, request independent review for owner-authored changes.
4. On the official version-tag pattern, restrict tag creation to the release owner or designated release role, and protect updates and deletion. Limit repository write and release credentials to the people who need them, and keep CI permissions read-only for verification. Record release approval, tagged revision, build checks, limitations and package digest in the release record. A published version must identify its source and release channel. [GitHub branch protection](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) · [GitHub branch and tag rules](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets)

## Release channels

Development checkouts follow current work. Experimental builds identify a specific change and are opt-in. A beta is a numbered candidate with release notes, a test report and a rollback path. A stable release requires explicit owner approval and evidence suitable for ordinary household use. The first public beta uses opt-in pre-releases on a Marketplace custom repository. The owner authorised the public repository and initial pre-release. Future official releases, catalogue submission and announcements have separate approval decisions. [Beta testing](docs/BETA_TESTING.md) · [Branding and official distributions](docs/BRANDING.md)
