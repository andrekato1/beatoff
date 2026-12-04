# Feature docs

One page per feature, saying how it works *as built* and where its code lives. The specs in [openspec/specs/](../openspec/specs/) say what the product must do, as a behaviour contract. These pages explain how the code actually does it, for whoever works on it next: the flow, the rules and where they're checked, the data, the tests, and the decisions behind it.

**Rule:** when a PR adds or changes a feature, it creates or updates that feature's page in the same PR. Until a feature has its own page, its spec and the code paths below are the reference.

## Features

| Feature | Page | Spec | Main code |
|---|---|---|---|
| Edition phases and timeline | *not written yet* | [edition-lifecycle](../openspec/specs/edition-lifecycle/spec.md) | `web/src/lib/phase.ts`, `web/src/components/Timeline.tsx`, `Countdown.tsx` |
| Discord sign-in and roles | [sign-in.md](sign-in.md) (roles not written yet) | [accounts-and-roles](../openspec/specs/accounts-and-roles/spec.md) | `web/src/app/auth/*`, `web/src/lib/auth.ts`, `roles.ts`, `users.ts` |
| Submissions, teams and invites | *not written yet* | [submissions](../openspec/specs/submissions/spec.md) | `web/src/app/editions/[slug]/submit/`, `web/src/app/invite/[token]/`, `web/src/lib/youtube.ts`, `entry-access.ts` |
| Team conflict flags | *not written yet* | [submissions](../openspec/specs/submissions/spec.md) | `web/src/lib/conflicts.ts` |
| Voting and ballots | [voting.md](voting.md) | [voting](../openspec/specs/voting/spec.md) | `web/src/app/editions/[slug]/vote/`, `web/src/lib/voting.ts` |
| Results and awards | [results.md](results.md) | [results](../openspec/specs/results/spec.md) | `web/src/lib/results.ts`, `tally.ts`, `web/src/components/ResultsView.tsx`, `web/src/app/editions/[slug]/results/` |
| Organizer area and audit log | [organizer-tools.md](organizer-tools.md) | [organizer-tools](../openspec/specs/organizer-tools/spec.md) | `web/src/app/organize/`, `web/src/lib/audit.ts`, `web/src/lib/export.ts` |
| Archive editions | *not written yet* | [archive](../openspec/specs/archive/spec.md) | `web/src/app/archive/`, `web/src/app/organize/actions.ts` |
| Profiles and public pages | [public-pages.md](public-pages.md) | [public-pages](../openspec/specs/public-pages/spec.md) | `web/src/app/page.tsx`, `archive/`, `editions/[slug]/`, `people/[id]/`, `web/src/lib/poster.ts` |

When you write a page, replace *not written yet* with a link to it.

## Template

Name the file after the feature in kebab case, for example `voting.md`.

```markdown
# <Feature name>

**Spec:** [<area>](../openspec/specs/<area>/spec.md) · **Last updated:** YYYY-MM-DD by <github-username>

## What it does
Two or three sentences, from the user's point of view.

## How it works
The flow, step by step. The rules it enforces, and where each rule is checked.

## Code
- `path/to/file.ts`: what it holds.

## Data
Tables and columns it reads or writes (see `web/src/db/schema.ts`).

## Tests
Which tests cover it, and what isn't covered.

## Decisions and gotchas
Why it's built this way, and anything surprising. Link the PR that made the decision.
```
