---
type: decision
date: 2026-11-27
author: andrekato1
summary: "Claude's memory is one file per entry in .claude/memories, never per-machine"
---

Claude's memory lives in `.claude/memories/`, one Markdown file per entry, indexed by `MEMORY.md`. Nothing is saved in Claude Code's own per-machine memory: `.claude/settings.json` sets `"autoMemoryEnabled": false`, which per the Claude Code docs stops that memory from being read or written. Existing per-machine files stay on disk but are ignored.

**Why:** the memory goes with the repo to everyone's machine, and survives compacting and new sessions. One file per entry keeps entries from different branches out of each other's way.
