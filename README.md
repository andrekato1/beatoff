# Beatoff

The site for Beatoff, the JLR Discord community's music-making event: submissions, voting, results and the archive of past editions.

## What's where

| Path | What it is |
|---|---|
| [`web/`](web/README.md) | The Next.js app. Its README covers running it locally, tests and going live. |
| [`docs/SPEC.md`](docs/SPEC.md) | The product spec: what the site does and why. |
| [`docs/features/`](docs/features/README.md) | One page per feature, describing how it's built. |
| [`docs/claude-mistakes.md`](docs/claude-mistakes.md) | Mistakes Claude made in this repo, so it doesn't repeat them. |
| [`infra/`](infra/README.md) | What's set up in Vercel, Neon, Discord and GitHub, and how to set it up. |
| [`design/`](design/) | The visual mockups. Version A is the one the app uses. |
| [`CLAUDE.md`](CLAUDE.md) | The rules Claude follows here: git workflow, conventions, docs. |

## Getting started

You need [Node.js 24](https://nodejs.org/) and git. On Windows, install [Git for Windows](https://git-scm.com/download/win), which includes Git Bash. The Claude hooks in this repo run through it.

```powershell
git clone https://github.com/<owner>/<repo>.git
```

Then follow [web/README.md → Run it locally](web/README.md#run-it-locally). You don't need any accounts to run the app locally.

## How we work

- `main` is production. Nobody pushes to it directly, Claude included. Changes go in through pull requests that pass CI and get one approval.
- Work on your own branch, named `<github-username>/<topic>`.
- Keep your branch in sync by merging `origin/main` into it often (don't rebase shared branches).
- Every PR gets a Vercel preview link, so you can check it in a browser before merging.

The full rules, which Claude follows too, are in [CLAUDE.md](CLAUDE.md). The repo's `.claude/settings.json` adds two hooks for everyone who uses Claude Code here. One blocks commits on `main` and pushes to it. The other checks at the start of each session how far your branch is behind `main`.
