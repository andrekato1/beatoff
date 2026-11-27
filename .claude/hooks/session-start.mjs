// SessionStart hook: fetches origin and tells Claude which branch it's on and how far behind origin/main it is,
// so the "stay in sync with main" rule in CLAUDE.md gets acted on at the start of every session.
// It never changes the working tree, and it stays silent if there's no remote or no network.

import { execFileSync } from "node:child_process";

const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 15000 }).trim();

const notes = [];
try {
  const branch = git("branch", "--show-current") || "(detached HEAD)";
  notes.push(`Current git branch: ${branch}.`);
  if (branch === "main") {
    notes.push("You're on main. Before changing any files, create a branch: git switch -c <github-username>/<topic>.");
  }

  let fetched = false;
  try {
    if (git("remote")) {
      git("fetch", "--quiet", "origin");
      fetched = true;
    }
  } catch {
    notes.push("Couldn't fetch origin (offline or no access), so the comparison with origin/main may be out of date.");
  }

  try {
    const behind = Number(git("rev-list", "--count", "HEAD..origin/main"));
    if (behind > 0 && branch !== "main") {
      notes.push(
        `This branch is ${behind} commit(s) behind origin/main. Per CLAUDE.md, run \`git merge origin/main\` before starting work (merge, not rebase), and tell the user about any conflicts.`,
      );
    } else if (behind > 0) {
      notes.push(`Local main is ${behind} commit(s) behind origin/main. Run \`git pull\` before branching.`);
    } else if (fetched) {
      notes.push("The branch is up to date with origin/main.");
    }
  } catch {
    // No origin/main yet (no remote, or nothing pushed).
  }

  const dirty = git("status", "--porcelain");
  if (dirty) notes.push("The working tree has uncommitted changes. Don't merge until they are committed or the user says otherwise.");

  notes.push("Read the memory index, .claude/memories/MEMORY.md, before starting and again after compacting, and open the entries that bear on the task. Save each important finding there as its own file as soon as it happens.");
} catch {
  // Not a git repo or git isn't installed. Say nothing.
}

if (notes.length) {
  process.stdout.write(
    JSON.stringify({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: notes.join("\n") } }),
  );
}
