---
type: gotcha
date: 2026-11-28
author: andrekato1
summary: "Vercel Hobby only deploys teammates' commits because the repo is public"
---

Tested on 2026-11-28: Vercel Hobby refuses to deploy a teammate's commit from our private repo. A teammate pushed a branch, and Vercel emailed the owner "Failed deployment": the teammate "attempted to deploy a commit ... but they're not a member of the team". It offered three ways out: upgrade to Pro, connect their GitHub account (only applies to team members), or make the repo public.

Vercel's own docs (Deployments → Troubleshoot project collaboration) say the check is on the **commit author**, not who pushes or merges: "the commit author must be the owner of the Hobby team". They also say "Collaboration is free for public repositories". The older reading of the Git docs, that the rule only covers GitHub organizations, turned out wrong in practice.

What followed: the owner made the repo public the same day, and the teammate's branch then deployed. The teammate merged their PR (#17) that night. The repo uses merge commits, not squash, so the merge commit on `main` had the teammate as author, and Vercel deployed it to production without complaint. So on a public repo teammates' merges reach production too. See [decision-public-repo.md](decision-public-repo.md). If the repo ever goes private again:
- Teammates' branches get no preview.
- Their merges probably don't reach production either. Vercel checks the commit author, and the merge commit on `main` is authored by whoever clicks Merge (seen on #17). Not tested on a private repo.
- Deploying a teammate's branch by hand from the dashboard (Deployments → ⋯ → Create Deployment), signed in as the owner, is blocked the same way: "the commit author doesn't have permission to create deployments for this project". Tried on 2026-11-28.
- The options are: make the repo public (free, and Vercel's own suggestion); Vercel Pro at $20/month, over the budget; the teammate deploying a fork on their own Vercel Hobby account; or another host.
