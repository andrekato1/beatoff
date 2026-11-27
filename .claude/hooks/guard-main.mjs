// PreToolUse hook for Bash and PowerShell: stops Claude from committing on `main` or pushing to it.
// Reads the hook payload on stdin. To block, it prints a "deny" decision; otherwise it prints nothing.
// It fails open: if anything goes wrong (not a git repo, odd input), the command is allowed.

import { execFileSync } from "node:child_process";
import path from "node:path";

const PROTECTED = "main";

function readStdin() {
  return new Promise((resolve) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => (data += chunk));
    process.stdin.on("end", () => resolve(data));
  });
}

function currentBranch(dir) {
  try {
    return execFileSync("git", ["-C", dir, "branch", "--show-current"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 5000,
    }).trim();
  } catch {
    return null;
  }
}

/** Splits a shell command into git invocations: { dir, sub, args } for each `git <sub> ...`. */
function gitCalls(command, cwd) {
  const calls = [];
  for (const segment of command.split(/&&|\|\||[;&|\n]/)) {
    const tokens = segment.trim().match(/"[^"]*"|'[^']*'|\S+/g) ?? [];
    const unquoted = tokens.map((t) => t.replace(/^["']|["']$/g, ""));
    const gitAt = unquoted.findIndex((t) => /(^|[\\/])git(\.exe)?$/i.test(t));
    if (gitAt === -1) continue;
    let dir = cwd;
    let i = gitAt + 1;
    while (i < unquoted.length && unquoted[i].startsWith("-")) {
      const opt = unquoted[i];
      if (opt === "-C" && unquoted[i + 1]) {
        dir = path.resolve(cwd, unquoted[i + 1]);
        i += 2;
      } else if (opt === "-c") {
        i += 2;
      } else {
        i += 1;
      }
    }
    if (i < unquoted.length) calls.push({ dir, sub: unquoted[i], args: unquoted.slice(i + 1) });
  }
  return calls;
}

function targetsProtected(ref) {
  const dest = ref.includes(":") ? ref.split(":").pop() : ref;
  return dest.replace(/^\+/, "") === PROTECTED || dest === `refs/heads/${PROTECTED}`;
}

function check(command, cwd) {
  let assumeBranch = null; // the branch an earlier `git switch`/`checkout` in the same command moves to
  for (const { dir, sub, args } of gitCalls(command, cwd)) {
    const positional = args.filter((a) => !a.startsWith("-"));
    if ((sub === "switch" || sub === "checkout") && positional[0]) {
      assumeBranch = positional[0];
      continue;
    }
    if (sub !== "commit" && sub !== "push") continue;

    const branch = assumeBranch ?? currentBranch(dir);
    if (sub === "commit" && branch === PROTECTED) {
      return `You're on \`${PROTECTED}\`. Commits never go on \`${PROTECTED}\` in this repo. Create a branch first: git switch -c <github-username>/<topic>.`;
    }
    if (sub === "push") {
      if (args.includes("--all") || args.includes("--mirror")) {
        return `\`git push --all\` and \`--mirror\` would push \`${PROTECTED}\`. Push only your own branch.`;
      }
      const refspecs = positional.slice(1); // the first positional is the remote
      if (refspecs.some(targetsProtected)) {
        return `Pushing to \`${PROTECTED}\` is not allowed. Push your branch and open a pull request instead.`;
      }
      if (branch === PROTECTED && (refspecs.length === 0 || refspecs.every((r) => r === "HEAD"))) {
        return `You're on \`${PROTECTED}\`, so this push would update \`${PROTECTED}\`. Move your work to a branch and push that instead.`;
      }
    }
  }
  return null;
}

try {
  const input = JSON.parse((await readStdin()) || "{}");
  const command = input?.tool_input?.command;
  if (typeof command === "string" && /\bgit\b/i.test(command)) {
    const reason = check(command, input.cwd || process.cwd());
    if (reason) {
      process.stdout.write(
        JSON.stringify({
          hookSpecificOutput: {
            hookEventName: "PreToolUse",
            permissionDecision: "deny",
            permissionDecisionReason: `${reason} (Blocked by .claude/hooks/guard-main.mjs. See the Git workflow section of CLAUDE.md.)`,
          },
        }),
      );
    }
  }
} catch {
  // Fail open.
}
