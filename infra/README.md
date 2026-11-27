# Infrastructure

Beatoff runs entirely on free tiers: **Vercel** hosts the app, **Neon** hosts Postgres, a **Discord application** handles sign-in, and **GitHub** holds the code and runs CI. Everything is set up by hand in each service's dashboard. There's no infrastructure-as-code yet, because at this size it would be more work than it saves.

[`state.json`](state.json) is the record of what's set up: project names, regions, IDs, settings, and which environment variables exist in which environment. It never holds secret values.

**Rule:** whoever changes a setting in one of these services updates `state.json` in a PR, in the same change if there is one. If `state.json` and a dashboard disagree, the dashboard is the truth. Fix the file.

## Setting up the app

The steps for Discord, Neon and Vercel are in [web/README.md → Going live](../web/README.md#going-live). After each step, fill in the matching section of `state.json` and set its `status` to `"live"`.

## Setting up GitHub

Do this once, as the repository owner.

1. **Create the repository** on GitHub. Don't add a README or .gitignore. Then push this repo to it:

   ```powershell
   git remote add origin https://github.com/<owner>/<repo>.git
   ```

   ```powershell
   git push -u origin main
   ```

2. **Add collaborators** under Settings → Collaborators. Give your friends the **Write** role. Only the owner should have Admin.

3. **Protect `main` with a ruleset** under Settings → Rules → Rulesets → New branch ruleset:
   - **Name:** `main`. **Enforcement:** Active. **Target:** the default branch.
   - Turn on **Restrict deletions** and **Block force pushes**.
   - Turn on **Require a pull request before merging**. Set required approvals to 1 and turn on **Dismiss stale pull request approvals when new commits are pushed**.
   - Turn on **Require status checks to pass** and **Require branches to be up to date before merging**. Add the checks `checks` and `pr-title` (they show up after CI has run once on a PR).
   - Leave the bypass list empty so the rules apply to the owner too.

   > **Private repos need GitHub Pro.** On GitHub Free, rulesets are only enforced on public repositories. If the repo is private and the owner is on Free, the ruleset saves but isn't enforced. The Claude hook and CLAUDE.md rules still apply, but nothing on GitHub's side stops a direct push.

4. **Merge settings** under Settings → General → Pull Requests: allow **squash merging** only, and set its default commit message to **Pull request title and description**. That way the tagged PR title becomes the commit on `main`. Also turn on **Automatically delete head branches**.

5. **Connect Vercel** (step 5 of Going live). Vercel then deploys `main` to production and posts a preview URL on every PR.

Then record the repository, visibility, ruleset and collaborators in `state.json`.
