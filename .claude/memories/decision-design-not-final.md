---
type: decision
date: 2026-11-27
author: andrekato1
summary: "The current look (mockup A) is a placeholder; the frontend revamp may replace the whole visual identity"
---

The look the app has today is a placeholder. The owner built mockup A, "concert night" (`design/mockups/`), and ported it into `web/src/app/globals.css` to show the team which features the site will have. It was picked over mockup B (`design/mockups-b/`, "Ending Credits") at the time, but neither is the final design. A teammate is revamping the frontend and is free to change the whole visual identity: colors, type, layout, components, imagery, and how the Beatoff name and the "a JLR community event" byline are presented. The `.impeccable/` notes from that mockup session, which marked concert night as "pinned", were deleted on purpose so the design skill doesn't carry them into the revamp.

What stays fixed is what the specs in `openspec/specs/` and the product constraints in `CLAUDE.md` say, such as Discord sign-in only, YouTube links only and English only, plus the name Beatoff. Behaviour decisions also stay, such as showing each team member's Discord avatar in the results (`decision-results-show-avatars.md`).

For feature work, this means don't assume the current look is final. Keep features working through markup and data, not mockup-specific layout. Don't spend effort polishing the current styles. Don't treat a difference from mockup A as a bug.

**Why:** the mockups were made to illustrate features, not to settle the design. Treating them as final would block the revamp and tie new features to a look that's going away.
