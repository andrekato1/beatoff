---
type: gotcha
date: 2026-11-27
author: andrekato1
summary: "Untested: whether Vercel Hobby deploys teammates' commits from our private repo"
---

Not yet tested: whether Vercel Hobby deploys teammates' commits from our private repo. Vercel's Git docs say the rule that the commit author must own the Hobby account "only applies to" GitHub organizations, and "does not apply to collaborators on personal Git accounts". Our repo is under a personal account. But community threads report teammates' commits being blocked on Hobby with private repos.

Test it with one teammate's PR once Vercel is connected, then rewrite this file with the answer.

If teammates' commits are blocked, their branches get no preview. A squash-merged PR keeps its author, so their merged PRs wouldn't reach production either. The options then are:
- Vercel Pro, at $20/month, which is over budget.
- The owner merging every PR as the commit author. That's unofficial, and works around a limit Vercel sets on purpose.
- Another host.
