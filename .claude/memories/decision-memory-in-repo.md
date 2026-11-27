---
type: decision
date: 2026-11-27
author: andrekato1
summary: "Claude's memory is one file per entry in .claude/memories, never per-machine"
---

Claude's memory lives in `.claude/memories/`, one Markdown file per entry, indexed by `MEMORY.md`. Nothing is saved in Claude Code's own per-machine memory.

**Why:** the memory goes with the repo to everyone's machine, and survives compacting and new sessions. One file per entry keeps entries from different branches out of each other's way.
