// PreToolUse hook for Bash and PowerShell. It enforces three git rules from CLAUDE.md:
//   1. No commits on `main` and no pushes to it.
//   2. Commit messages start with a tag listed in .github/commit-tags.txt, like "[FIX] Summary".
//   3. No `git commit --amend` once the commit is on GitHub: published history isn't rewritten.
// Reads the hook payload on stdin. To block, it prints a "deny" decision; otherwise it prints nothing.
// It fails open: if anything goes wrong (not a git repo, odd input), the command is allowed.
// Tests: node --test ".claude/hooks/*.test.mjs"

import { execFileSync } from "node:child_process";
import fs from "node:fs";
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

function git(dir, ...args) {
  try {
    return execFileSync("git", ["-C", dir, ...args], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 5000,
    }).trim();
  } catch {
    return null;
  }
}

/** Reads the allowed tags from .github/commit-tags.txt at the repo root, or null if there's no such file. */
function allowedTags(dir) {
  const root = git(dir, "rev-parse", "--show-toplevel");
  if (!root) return null;
  try {
    const lines = fs.readFileSync(path.join(root, ".github", "commit-tags.txt"), "utf8").split(/\r?\n/);
    const tags = lines.map((l) => l.trim()).filter((l) => l && !l.startsWith("#")).map((l) => l.split(/\s+/)[0]);
    return tags.length ? tags : null;
  } catch {
    return null;
  }
}

/**
 * Pulls multi-line strings out of the command so their text isn't mistaken for commands:
 * bash heredocs (<<'EOF' ... EOF) and PowerShell here-strings (@' ... '@). Each becomes a HEREDOC<n> placeholder.
 */
function extractHeredocs(command) {
  const bodies = [];
  const keep = (body) => {
    bodies.push(body);
    return `HEREDOC${bodies.length - 1}`;
  };
  const stripped = command
    .replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n([\s\S]*?)\n\s*\2\s*(?=\n|$)/g, (_m, _q, _tag, rest, body) => `<<${keep(body)}${rest}`)
    .replace(/@(['"])\r?\n([\s\S]*?)\r?\n\1@/g, (_m, _q, body) => keep(body));
  return { stripped, bodies };
}

// Shell-style words: quoted parts may sit inside a word, as in --message="[FIX] Summary".
const WORD = /(?:[^\s"']|"(?:[^"\\]|\\.)*"|'[^']*')+/g;
const unquote = (t) => t.replace(/"((?:[^"\\]|\\.)*)"|'([^']*)'/g, (_m, dq, sq) => dq ?? sq);

/**
 * Splits a command line into simple commands at &&, ||, ;, &, | and newlines, but only outside quotes,
 * so a multi-line -m "..." message stays in one piece.
 */
function splitSegments(command) {
  const segments = [];
  let current = "";
  let quote = null;
  for (let i = 0; i < command.length; i++) {
    const c = command[i];
    if (quote) {
      current += c;
      if (c === "\\" && quote === '"' && i + 1 < command.length) current += command[++i];
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      quote = c;
      current += c;
    } else if (c === "\n" || c === ";" || c === "&" || c === "|") {
      if ((c === "&" || c === "|") && command[i + 1] === c) i++;
      segments.push(current);
      current = "";
    } else {
      current += c;
    }
  }
  segments.push(current);
  return segments;
}

/** Splits a shell command into git invocations: { dir, sub, args, heredoc } for each `git <sub> ...`. */
function gitCalls(command, cwd) {
  const { stripped, bodies } = extractHeredocs(command);
  const calls = [];
  for (const segment of splitSegments(stripped)) {
    const tokens = (segment.trim().match(WORD) ?? []).map(unquote);
    const gitAt = tokens.findIndex((t) => /(^|[\\/])git(\.exe)?$/i.test(t));
    if (gitAt === -1) continue;
    let dir = cwd;
    let i = gitAt + 1;
    while (i < tokens.length && tokens[i].startsWith("-")) {
      const opt = tokens[i];
      if (opt === "-C" && tokens[i + 1]) {
        dir = path.resolve(cwd, tokens[i + 1]);
        i += 2;
      } else if (opt === "-c") {
        i += 2;
      } else {
        i += 1;
      }
    }
    if (i >= tokens.length) continue;
    const ref = segment.match(/HEREDOC(\d+)/);
    calls.push({ dir, sub: tokens[i], args: tokens.slice(i + 1), heredoc: ref ? bodies[Number(ref[1])] : null });
  }
  return calls;
}

/** The commit message's first line, if the command gives one we can read: -m, --message, or -F with a heredoc or a file. */
function commitSubject(args, heredoc, dir) {
  const fromFile = (file) => {
    try {
      return firstLine(fs.readFileSync(path.resolve(dir, file), "utf8").replace(/\r/g, ""));
    } catch {
      return null; // can't read it: don't guess
    }
  };
  const firstLine = (text) => text.split("\n").find((l) => l.trim()) ?? "";
  const fromValue = (value) => {
    // A heredoc or here-string, directly or through "$(cat <<'EOF' ...)": check its first line.
    if (heredoc != null && /HEREDOC\d+|\$\(/.test(value)) return firstLine(heredoc);
    // Some other substitution we can't evaluate: don't guess.
    if (/\$\(|`/.test(value)) return null;
    return value.split("\n")[0];
  };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith("--message=")) return fromValue(a.slice("--message=".length));
    if (a === "--message" || /^-[a-zA-Z]*m$/.test(a)) return fromValue(args[i + 1] ?? "");
    if (/^-m./.test(a)) return fromValue(a.slice(2));
    const file = a === "-F" || a === "--file" ? args[i + 1] : a.startsWith("--file=") ? a.slice("--file=".length) : null;
    if (file === "-") return heredoc != null ? firstLine(heredoc) : null;
    if (file) return fromFile(file);
  }
  return null; // --no-edit, -C <commit> or the editor: nothing to check
}

function targetsProtected(ref) {
  const dest = ref.includes(":") ? ref.split(":").pop() : ref;
  return dest.replace(/^\+/, "") === PROTECTED || dest === `refs/heads/${PROTECTED}`;
}

function check(command, cwd) {
  let assumeBranch = null; // the branch an earlier `git switch`/`checkout` in the same command moves to
  for (const { dir, sub, args, heredoc } of gitCalls(command, cwd)) {
    const positional = args.filter((a) => !a.startsWith("-"));
    if ((sub === "switch" || sub === "checkout") && positional[0]) {
      assumeBranch = positional[0];
      continue;
    }
    if (sub !== "commit" && sub !== "push") continue;

    const branch = assumeBranch ?? git(dir, "branch", "--show-current");
    if (sub === "commit") {
      if (branch === PROTECTED) {
        return `You're on \`${PROTECTED}\`. Commits never go on \`${PROTECTED}\` in this repo. Create a branch first: git switch -c <github-username>/<topic>.`;
      }
      if (args.includes("--amend") && git(dir, "branch", "-r", "--contains", "HEAD")) {
        return "This commit is already on GitHub, so amending it would rewrite published history. Make a new commit with the fix instead.";
      }
      const subject = commitSubject(args, heredoc, dir);
      const tags = allowedTags(dir);
      if (subject != null && tags) {
        const m = subject.trim().match(/^\[([A-Z]+)\] \S/);
        if (!m || !tags.includes(m[1])) {
          return `Commit messages must start with a tag and a space, like "[FIX] Summary". Allowed tags: ${tags.map((t) => `[${t}]`).join(", ")}. To create a new tag, add it to .github/commit-tags.txt. Got: "${subject.trim()}".`;
        }
      }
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
