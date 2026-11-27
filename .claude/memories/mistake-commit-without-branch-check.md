---
type: mistake
date: 2026-11-27
author: andrekato1
summary: "Tried to commit without checking the branch; the checkout had been switched to main"
---

- **What happened:** I created `andrekato1/production-setup`. While the user did the Vercel setup, the checkout was switched to `main` outside my commands; the reflog showed a checkout I didn't run. I then ran the commit without checking the current branch. The guard hook blocked it, so nothing landed on `main`.
- **Rule:** Run `git branch --show-current` in the same command that stages and commits, and stop if it isn't the expected branch. The user, their editor or another session can switch the checkout between turns, so a branch checked earlier in the session proves nothing.
