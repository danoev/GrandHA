# Development roadmap

## Initial release milestones

The initial vertical implementation covers configuration, patching and capabilities, numbered groups and presets, blind per-fixture programming, static looks, step effects, timing and phase, manual/timed cues, named executor pages, HA automation and restoration. The original compiler, bounded dispatcher, runtime authority, persistent store and checkout remain the foundation. The second brief changed the central programming workflow. The third adds licensing, community feedback and release governance alongside final testing. [Engineering review](GAP_ANALYSIS.md) · [Product specification](PRODUCT_SPEC.md) · [Acceptance and evidence](ACCEPTANCE.md)

| Order | Milestone | Completion evidence |
| --- | --- | --- |
| 1 | Verify HA lifecycle, patch, permissions and bounded output | Clean install and restart, no activation on setup, authenticated real-Core tests, engine failure and soak checks. |
| 2 | Complete the recording and playback workflow | Sparse fixed recording and recall, linked recompile, phase, manual Go, restored household states, screenshots and compiled panel. |
| 3 | Prepare local review package and community tooling | Licence/provenance decision, notices and matching source, compact Help, four structured forms, contributor/DCO policies, beta guide and checksums. |
| 4 | Official public beta 0.1.0-beta.2 | Preserve the original local tag, distribute the reviewed successor through a GitHub pre-release, and support opt-in Marketplace installation and updates from the custom repository. |
| 5 | Owner hardware trial and professional review | Test a small non-critical group, record native fade, rate and restoration behaviour, and have a lighting professional complete the operator rubric. |
| 6 | Candidate for stable release | Address repeatable reliability/accessibility issues, validate supported physical setups, test backup/rollback, and publish release notes and compatibility records after owner approval. |

## Programmer design review

The first Programmer proposal was rejected on visual and interaction design grounds. The owner selected A for the technical Programmer, B for its logical layout and colour inspector and C for a future Playback wing. The owner approved the consolidated Programmer for the 0.1.1-beta.1 public beta. The next design input is practical use on physical fixtures. Patch, the standalone layout editor, Sequences, Playbacks, Library, Overview and Settings retain their earlier visual treatment. Playback intensity and speed masters require backend implementation within active fixture ownership and command limits. Future releases require separate approval. [Consolidated Programmer and evidence](design/consolidated/README.md) · [Concept comparison](design/concepts/README.md) · [First proposal](design/REVIEW.md) · [Released interface audit](design/AUDIT.md)

## Subsequent implementation

1. Improve compatibility using reproducible physical observations. Prioritise fixture capability correction, safe restoration, external takeover and dispatcher performance before adding transport features.
2. Expand selection tools with blocks, wings, grid selections and reusable distribution presets. Add reusable occasion collections, archive/recall and import/merge with explicit fixture remapping. A named executor page already provides seasonal grouping.
3. Introduce deeper linked programming, attribute-level ownership, controlled temporary interruption/resume, sequence tracking and masters. Implement master changes within the active compiled plan and command budget.
4. Add advanced effect curves, appropriately bounded keyframes and device-native execution. Consider WLED segment acceleration only with verified ownership, restoration and a hardware trial.
5. Revisit configurable layouts, accessibility and workspace refinements using observations from home users and professional programmers.

## Community triage

New reports enter **needs-triage**. Reproduce bugs with the smallest safe setup. Request the missing fixture, firmware, build or test conditions using **needs-information**. Under **under-review**, assess fit with the product vision, programming value, domestic usefulness, reliability, command load, technical feasibility, security, maintenance burden and existing architecture. Prefer the earliest milestone in which the proposal can be tested safely.

The maintainer can mark an item **accepted**, attach a named milestone as **planned**, then use **in-development**, **beta-testing** and **released** with the version and evidence. Use **deferred**, **duplicate** or **out-of-scope** with a reason and, where available, a related issue. Category labels identify feature requests, bugs, compatibility, Programmer, effects engine, frontend, automation, performance and documentation. Mark suitable tasks good-first-issue or help-wanted. Private vulnerability handling follows the security policy. Reactions and discussion are input to the founder's prioritisation. [Governance](../GOVERNANCE.md) · [Private security reporting](../SECURITY.md)
