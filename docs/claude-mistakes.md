# Claude's mistakes

Every time Claude gets something wrong in this repo, it gets written down here so the next session, on anyone's machine, doesn't repeat it. Claude reads this file at the start of each session (see [CLAUDE.md](../CLAUDE.md)).

**Rules for this file**
- Add new entries at the **end**. Never rewrite or delete someone else's entry. If an entry is obsolete, add a new one saying so.
- Each entry is short: what happened, then the rule that prevents it.
- This file uses git's `union` merge driver (see `.gitattributes`), so entries added on different branches merge without conflicts. Check that the result still reads cleanly after a merge.
- If the same mistake shows up twice, promote the rule into `CLAUDE.md`.

**Entry format**

```markdown
### YYYY-MM-DD: short title
- **What happened:** one or two sentences.
- **Rule:** what to do instead, stated so it can be followed next time.
- **Logged by:** github-username
```

---

<!-- Add new entries below this line. -->

### 2026-11-27: Stated a Vercel plan limit as fact from forum threads
- **What happened:** Claude told the owner that Vercel Hobby blocks teammates' commits from a private repo, based on community threads. Vercel's own Git docs say that rule doesn't apply to collaborators on a personal account's repo, which is our setup.
- **Rule:** before stating a service's plan limit, read the service's own docs. If forum posts disagree with the docs, say so, and propose a test instead of picking one.
- **Logged by:** andrekato1
