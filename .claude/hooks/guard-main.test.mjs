// Run with: node --test ".claude/hooks/*.test.mjs" (CI runs it too).
// Each case runs the real hook in a child process against a scratch git repo, the way Claude Code calls it.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const hook = path.join(here, "guard-main.mjs");
const tagsFile = path.join(here, "..", "..", ".github", "commit-tags.txt");

let root;
let repo;
const g = (...args) =>
  execFileSync("git", ["-C", repo, "-c", "user.name=t", "-c", "user.email=t@example.test", ...args], { stdio: "ignore" });

before(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "guard-main-"));
  repo = path.join(root, "repo");
  fs.mkdirSync(path.join(repo, ".github"), { recursive: true });
  fs.copyFileSync(tagsFile, path.join(repo, ".github", "commit-tags.txt"));
  g("init", "-q", "-b", "main");
  g("commit", "-q", "--allow-empty", "-m", "init");
});
after(() => fs.rmSync(root, { recursive: true, force: true }));

/** Runs the hook on a command (or a raw payload) and returns "deny" or "allow". */
function decide(command, payload) {
  const input = payload ?? JSON.stringify({ tool_input: { command }, cwd: repo });
  const r = spawnSync(process.execPath, [hook], { input, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput.permissionDecision : "allow";
}
const expectAll = (want, commands) => {
  for (const c of commands) assert.equal(decide(c), want, JSON.stringify(c));
};

describe("on main", () => {
  test("blocks commits and pushes to main", () => {
    expectAll("deny", [
      "git commit -m x",
      'git commit -m "[FIX] tagged but on main"',
      "git push",
      "git push origin HEAD",
      'cd web && git -C . commit -am "fix"',
    ]);
  });
  test("allows reading, pulling, pushing other branches, and switching away first", () => {
    expectAll("allow", [
      "git status",
      "git pull",
      "git push origin feature",
      'git switch -c andre/x && git commit -m "[FIX] y"',
    ]);
  });
});

describe("on a branch", () => {
  before(() => g("switch", "-q", "-c", "andre/x"));

  test("requires an allowed tag", () => {
    expectAll("allow", [
      'git commit -m "[FIX] Handle ties"',
      'git commit -am "[FEATURE] Vote reminders"',
      'git commit --message="[DOCS] Spec typo"',
    ]);
    expectAll("deny", [
      "git commit -m x",
      'git commit -m "[WIP] stuff"',
      'git commit -m "[fix] lower"',
      'git commit -m "[FIX]no space"',
      'git commit -m "$MSG"',
    ]);
  });

  test("reads multi-line -m messages by their first line", () => {
    expectAll("allow", ['git commit -m "[DOCS] Fix a typo\n\nLonger body; with a semicolon & more."']);
    expectAll("deny", ['git commit -m "Fix a typo\n\n[DOCS] tag too late"']);
  });

  test("reads heredocs and PowerShell here-strings", () => {
    expectAll("allow", [
      `git commit -m "$(cat <<'EOF'\n[DOCS] Add CI\n\nBody mentions git push origin main\nEOF\n)"`,
      `git commit -q -F - <<'EOF'\n[TEST] Cover tally\n\nCo-Authored-By: x\nEOF`,
      `git commit -m @'\n[FIX] PowerShell here-string\n'@`,
      `git commit -m @'\r\n[FIX] CRLF here-string\r\n'@`,
    ]);
    expectAll("deny", [
      `git commit -m "$(cat <<'EOF'\nAdd CI\nEOF\n)"`,
      `git commit -F - <<'EOF'\nno tag\nEOF`,
      `git commit -m @'\nuntagged\n'@`,
    ]);
  });

  test("reads -F <file> and --file=<file>", () => {
    fs.writeFileSync(path.join(repo, "good.txt"), "\n[FIX] From a file\r\n\r\nBody\r\n");
    fs.writeFileSync(path.join(repo, "bad.txt"), "no tag here\n");
    expectAll("allow", ["git commit -F good.txt", "git commit --file=good.txt", "git commit -F missing.txt"]);
    expectAll("deny", ["git commit -F bad.txt", "git commit --file=bad.txt"]);
  });

  test("blocks pushes that would update main", () => {
    expectAll("allow", ["git push -u origin andre/x"]);
    expectAll("deny", [
      "git push origin HEAD:main",
      "git push origin andre/x:refs/heads/main",
      "git push --force origin +main",
      "git push --all",
      'git checkout main && git commit -m "[FIX] y"',
    ]);
  });

  test("ignores git words that aren't git commands", () => {
    expectAll("allow", [
      "git checkout main; git pull; git checkout andre/x; git merge origin/main",
      "git log --grep=commit",
      "echo git commit",
      "git merge origin/main",
    ]);
  });

  test("allows --amend until the commit is pushed", () => {
    g("commit", "-q", "--allow-empty", "-m", "[FIX] Local");
    expectAll("allow", ["git commit --amend --no-edit"]);

    const remote = path.join(root, "origin.git");
    execFileSync("git", ["init", "-q", "--bare", remote], { stdio: "ignore" });
    g("remote", "add", "origin", remote);
    g("push", "-q", "-u", "origin", "andre/x");
    expectAll("deny", ["git commit --amend --no-edit", 'git commit --amend -m "[FIX] Reworded"']);

    g("commit", "-q", "--allow-empty", "-m", "[FIX] Not pushed yet");
    expectAll("allow", ["git commit --amend --no-edit"]);
  });
});

test("fails open on input it can't read", () => {
  for (const bad of ["garbage", "", '{"tool_input":{}}']) assert.equal(decide(null, bad), "allow", JSON.stringify(bad));
});
