# Feature docs

One page per feature. Each page says how the feature works *as built* and where its code lives. [SPEC.md](../SPEC.md) says what the product should do. These pages say what the code actually does.

When you add or change a feature, create or update its page in the same PR. Until a feature has its own page, its SPEC section and the code paths below are the reference.

## Features

| Feature | Page | Spec | Main code |
|---|---|---|---|
| Edition phases and timeline | *not written yet* | §1 | `web/src/lib/phase.ts`, `web/src/components/Timeline.tsx`, `Countdown.tsx` |
| Discord sign-in and roles | *not written yet* | §2 | `web/src/app/auth/*`, `web/src/lib/auth.ts`, `roles.ts`, `users.ts` |
| Submissions, teams and invites | *not written yet* | §3 | `web/src/app/editions/[slug]/submit/`, `web/src/app/invite/[token]/`, `web/src/lib/youtube.ts`, `entry-access.ts` |
| Team conflict flags | *not written yet* | §3 | `web/src/lib/conflicts.ts` |
| Voting and ballots | *not written yet* | §4 | `web/src/app/editions/[slug]/vote/`, `web/src/lib/voting.ts` |
| Results and awards | *not written yet* | §5 | `web/src/lib/results.ts`, `tally.ts`, `web/src/components/ResultsView.tsx`, `web/src/app/editions/[slug]/results/` |
| Organizer area and audit log | *not written yet* | §6 | `web/src/app/organize/`, `web/src/lib/audit.ts` |
| Archive editions | *not written yet* | §7 | `web/src/app/archive/`, `web/src/app/organize/actions.ts` |
| Profiles | *not written yet* | §8 | `web/src/app/people/[id]/`, `web/src/app/me/` |

When you write a page, replace *not written yet* with a link to it.

## Template

Name the file after the feature in kebab case, for example `voting.md`.

```markdown
# <Feature name>

**Spec:** SPEC.md §N · **Last updated:** YYYY-MM-DD by <github-username>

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
