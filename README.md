# Beatoff

The site for Beatoff, the JLR Discord community's music-making event: submissions, voting, results and the archive of past editions.

## What's where

| Path | What it is |
|---|---|
| [`web/`](web/README.md) | The Next.js app. Its README covers running it locally, tests and going live. |
| [`openspec/`](openspec/specs/) | The product specs, one folder per area (voting, results and so on), and the changes in progress. This is the source of truth for how the site behaves. |
| [`docs/project-memory.md`](docs/project-memory.md) | Shared memory: what is set up, what was decided and why. |
| [`docs/claude-mistakes.md`](docs/claude-mistakes.md) | Mistakes Claude made in this repo, so it doesn't repeat them. |
| [`infra/`](infra/README.md) | What's set up in Vercel, Neon, Discord and GitHub, and how to set it up. |
| [`design/`](design/) | The visual mockups. Version A is the one the app uses. |
| [`CLAUDE.md`](CLAUDE.md) | The rules Claude follows here: git workflow, conventions, docs. |

## Getting started

You need [Node.js 24](https://nodejs.org/) and git. On Windows, install [Git for Windows](https://git-scm.com/download/win), which includes Git Bash. The Claude hooks in this repo run through it. If Node or Git Bash is missing, the hooks quietly do nothing.

We build with [Claude Code](https://claude.com/claude-code), in the terminal, the desktop app or your editor. Install it and sign in. It reads the rules in `CLAUDE.md` and loads the hooks and `/opsx:*` commands from `.claude/` automatically when you start it in the repo folder.

The repository is private. Ask the owner to add your GitHub account as a collaborator, accept the invite, then clone it:

```powershell
git clone https://github.com/andrekato1/beatoff.git
```

Install the [OpenSpec](https://github.com/Fission-AI/OpenSpec) command-line tool, which the `/opsx:*` commands use. Turn off its usage reporting while you're at it. Claude's runs in this repo already have it off.

```powershell
npm install -g @fission-ai/openspec@2.2.0
```

```powershell
openspec config set telemetry.enabled false
```

Then follow [web/README.md → Run it locally](web/README.md#run-it-locally). You don't need any accounts to run the app locally.

## How we work

- `main` is production. Nobody pushes to it directly, Claude included. Changes go in through pull requests that pass CI. Asking a friend to review is welcome but not required, and you can merge your own PR once CI is green. GitHub doesn't enforce this on our free private repo, so it's on all of us. A workflow opens an issue if a push to `main` skips the rules.
- Work on your own branch, named `<github-username>/<topic>`.
- Every change to how the site behaves goes through OpenSpec, one change per PR. Ask Claude to `/opsx:propose` it, review the plan, then `/opsx:apply`, and `/opsx:archive` before merging.
- Commit messages and PR titles start with a tag, like `[FIX] Summary` (see `.github/commit-tags.txt`).
- Keep your branch in sync by merging `origin/main` into it often (don't rebase shared branches).
- PR descriptions follow the template: Intention, Changes, Verification, Manual change set, Merge notes.
- The goal is 100% unit-test coverage. CI blocks any drop, and every file a PR touches must be fully covered.
- PRs get a Vercel preview link, so you can check them in a browser before merging. Whether Vercel's free plan builds previews for everyone's commits, not just the owner's, still needs testing (see the Gotchas in [project memory](docs/project-memory.md)).

The full rules, which Claude follows too, are in [CLAUDE.md](CLAUDE.md). The repo's `.claude/settings.json` adds two hooks for everyone who uses Claude Code here. One blocks commits on `main`, pushes to it, and commit messages without a tag. The other checks at the start of each session how far your branch is behind `main`.
