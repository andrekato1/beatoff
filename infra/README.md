# Infrastructure

Beatoff runs entirely on free tiers: **Vercel** hosts the app, **Neon** hosts Postgres, a **Discord application** handles sign-in, and **GitHub** holds the code and runs CI. Everything is set up by hand in each service's dashboard. There's no infrastructure-as-code yet, because at this size it would be more work than it saves.

[`state.json`](state.json) is the record of what's set up: project names, regions, IDs, settings, and which environment variables exist in which environment. It never holds secret values.

**Rule:** whoever changes a setting in one of these services updates `state.json` in a PR, in the same change if there is one. If `state.json` and a dashboard disagree, the dashboard is the truth. Fix the file.

## Setting up the app

The steps for Discord, Neon and Vercel are in [web/README.md → Going live](../web/README.md#going-live). After each step, fill in the matching section of `state.json` and set its `status` to `"live"`.

## Setting up GitHub

Do this once, as the repository owner.

1. **Create the repository** on GitHub, **public**, under the owner's personal account. Vercel Hobby only deploys a private repo's commits when the owner wrote them, so teammates' branches would get no previews. Don't add a README or .gitignore. Then push this repo to it:

   ```powershell
   git remote add origin https://github.com/<owner>/<repo>.git
   ```

   ```powershell
   git push -u origin main
   ```

2. **Add collaborators** under Settings → Collaborators. Give your friends the **Write** role. Only the owner should have Admin.

3. **Rules on `main`.** The repo went public on 2026-11-28, so GitHub Free can now enforce the ruleset below, but it isn't set up yet. Until it is, nothing on GitHub's side stops a direct push, a force-push or merging a PR with failing checks. The rules hold by agreement, with three backstops:
   - The Claude hook (`.claude/hooks/guard-main.mjs`) stops Claude from committing on `main` or pushing to it.
   - CI marks a PR with a red cross when `checks` or `pr-title` fail.
   - The **main watch** workflow (`.github/workflows/main-watch.yml`) runs after every push to `main`. If the push was a force-push, didn't come from a merged PR, or merged a PR with failing checks, it opens an issue and fails. It doesn't check approvals, because authors may merge their own PRs. It needs no setup.

   If the repo ever moves to GitHub Pro or goes public, protect `main` with a ruleset under Settings → Rules → Rulesets → New branch ruleset, and record it in `state.json`:
   - **Name:** `main`. **Enforcement:** Active. **Target:** the default branch.
   - Turn on **Restrict deletions** and **Block force pushes**.
   - Turn on **Require a pull request before merging**, with 0 required approvals, so authors can merge their own PRs.
   - Turn on **Require status checks to pass** and **Require branches to be up to date before merging**. Add the checks `checks` and `pr-title` (they show up after CI has run once on a PR).
   - Leave the bypass list empty so the rules apply to the owner too.

4. **Merge settings** under Settings → General → Pull Requests: allow **merge commits** only, and set the merge commit message to **Pull request title and description**. That way each merge on `main` is headed by the tagged PR title, and the history shows when each branch was merged. Also turn on **Automatically delete head branches**.

5. **Connect Vercel** (step 5 of Going live). Vercel then deploys `main` to production and posts a preview URL on PRs.

   > **Test teammates' deploys first.** Vercel's docs say Hobby's rule that the commit author must own the account doesn't apply to collaborators on a personal account's repo, but community threads report blocks. Open one PR from a teammate and check that it gets a preview. See [the gotcha in memory](../.claude/memories/gotcha-vercel-hobby-collaborator-deploys.md).

Then record the repository, visibility and collaborators in `state.json`.
