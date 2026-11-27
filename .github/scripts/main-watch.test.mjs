// Run with: node --test ".github/scripts/*.test.mjs" (CI runs it too).
import assert from "node:assert/strict";
import { test } from "node:test";
import { approvers, findProblems, issueFor } from "./main-watch.mjs";

const SHA = "a".repeat(40);
const HEAD = "b".repeat(40);
const noSleep = async () => {};

/** A fake GitHub API: maps a path to its response, and records the paths asked for. */
function fakeApi(routes) {
  const calls = [];
  const api = async (path) => {
    calls.push(path);
    if (!(path in routes)) throw new Error(`unexpected path ${path}`);
    const value = routes[path];
    return typeof value === "function" ? value() : value;
  };
  return { api, calls };
}

function push(overrides = {}) {
  return {
    before: "c".repeat(40),
    after: SHA,
    forced: false,
    commits: [{ id: SHA, message: "[FIX] Share placements on tied scores\n\nBody" }],
    sender: { login: "friend" },
    ...overrides,
  };
}

const mergedPr = { number: 12, merged_at: "2026-11-27T10:00:00Z", base: { ref: "main" }, user: { login: "author" }, head: { sha: HEAD } };
const passing = { check_runs: [{ conclusion: "success", status: "completed" }] };

function goodRoutes(overrides = {}) {
  return {
    [`commits/${SHA}/pulls`]: [mergedPr],
    "pulls/12/reviews?per_page=100": [{ state: "APPROVED", user: { login: "reviewer" } }],
    [`commits/${HEAD}/check-runs?check_name=checks&per_page=100`]: passing,
    [`commits/${HEAD}/check-runs?check_name=pr-title&per_page=100`]: passing,
    ...overrides,
  };
}

test("a green, squash-merged PR has no problems, and approvals aren't checked by default", async () => {
  const { api, calls } = fakeApi(goodRoutes({ "pulls/12/reviews?per_page=100": [] }));
  assert.deepEqual(await findProblems(push(), api, { sleep: noSleep }), []);
  assert.ok(!calls.some((path) => path.startsWith("pulls/")));
});

test("the push that creates main is skipped", async () => {
  const { api, calls } = fakeApi({});
  assert.deepEqual(await findProblems(push({ before: "0".repeat(40) }), api), []);
  assert.deepEqual(calls, []);
});

test("a direct push is flagged, after retrying the PR lookup", async () => {
  const { api, calls } = fakeApi({ [`commits/${SHA}/pulls`]: [] });
  const problems = await findProblems(push(), api, { sleep: noSleep });
  assert.deepEqual(problems, ["`aaaaaaa` `[FIX] Share placements on tied scores` was pushed straight to main instead of being merged from a pull request."]);
  assert.equal(calls.length, 3);
});

test("a PR found on a later try counts", async () => {
  let tries = 0;
  const { api } = fakeApi(goodRoutes({ [`commits/${SHA}/pulls`]: () => (++tries < 2 ? [] : [mergedPr]) }));
  assert.deepEqual(await findProblems(push(), api, { sleep: noSleep }), []);
});

test("open PRs and PRs into other branches don't count as merges", async () => {
  const { api } = fakeApi({
    [`commits/${SHA}/pulls`]: [{ ...mergedPr, merged_at: null }, { ...mergedPr, base: { ref: "other" } }],
  });
  const problems = await findProblems(push(), api, { sleep: noSleep });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /pushed straight to main/);
});

test("a force-push is flagged", async () => {
  const { api } = fakeApi(goodRoutes());
  const problems = await findProblems(push({ forced: true }), api, { sleep: noSleep });
  assert.deepEqual(problems, ["It was a force-push: `ccccccc` was replaced by `aaaaaaa`."]);
});

test("when approvals are required, a merge without enough is flagged", async () => {
  const { api } = fakeApi(goodRoutes({ "pulls/12/reviews?per_page=100": [] }));
  assert.deepEqual(await findProblems(push(), api, { requiredApprovals: 1, sleep: noSleep }), ["#12 was merged with 0 approvals. It needs 1."]);

  const one = fakeApi(goodRoutes());
  assert.deepEqual(await findProblems(push(), one.api, { requiredApprovals: 1, sleep: noSleep }), []);

  const two = fakeApi(goodRoutes());
  assert.deepEqual(await findProblems(push(), two.api, { requiredApprovals: 2, sleep: noSleep }), ["#12 was merged with 1 approval. It needs 2."]);
});

test("failing, unfinished and missing checks are flagged", async () => {
  const { api } = fakeApi(goodRoutes({
    [`commits/${HEAD}/check-runs?check_name=checks&per_page=100`]: { check_runs: [{ conclusion: "failure", status: "completed" }] },
    [`commits/${HEAD}/check-runs?check_name=pr-title&per_page=100`]: { check_runs: [] },
  }));
  assert.deepEqual(await findProblems(push(), api, { sleep: noSleep }), [
    "#12 was merged while its `checks` check was `failure`.",
    "#12 was merged while its `pr-title` check was missing.",
  ]);

  const running = fakeApi(goodRoutes({ [`commits/${HEAD}/check-runs?check_name=checks&per_page=100`]: { check_runs: [{ conclusion: null, status: "in_progress" }] } }));
  assert.deepEqual(await findProblems(push(), running.api, { sleep: noSleep }), ["#12 was merged while its `checks` check was `in_progress`."]);
});

test("a push with no commits listed has nothing to check", async () => {
  const { api } = fakeApi({});
  assert.deepEqual(await findProblems(push({ commits: undefined }), api), []);
});

test("only each reviewer's latest decision counts, and authors can't approve their own PR", () => {
  const reviews = [
    { state: "APPROVED", user: { login: "a" } },
    { state: "CHANGES_REQUESTED", user: { login: "a" } },
    { state: "CHANGES_REQUESTED", user: { login: "b" } },
    { state: "APPROVED", user: { login: "b" } },
    { state: "COMMENTED", user: { login: "b" } },
    { state: "APPROVED", user: { login: "c" } },
    { state: "DISMISSED", user: { login: "c" } },
    { state: "APPROVED", user: { login: "author" } },
    { state: "APPROVED", user: null },
  ];
  assert.deepEqual(approvers(reviews, "author"), ["b", "ghost"]);
});

test("commit subjects can't break out of their code span", async () => {
  const { api } = fakeApi({ [`commits/${SHA}/pulls`]: [] });
  const [problem] = await findProblems(push({ commits: [{ id: SHA, message: "Hi `@everyone`" }] }), api, { sleep: noSleep });
  assert.equal(problem, "`aaaaaaa` `Hi '@everyone'` was pushed straight to main instead of being merged from a pull request.");
});

test("the issue lists the problems and who pushed", () => {
  const issue = issueFor(push(), ["One.", "Two."], "https://example.test/run/1");
  assert.equal(issue.title, "Push to main at aaaaaaa skipped the rules");
  assert.match(issue.body, /\[this check\]\(https:\/\/example\.test\/run\/1\)/);
  assert.match(issue.body, /\n- One\.\n- Two\.\n/);
  assert.match(issue.body, /Pushed by @friend\./);
  assert.match(issueFor(push({ sender: undefined, pusher: { name: "git-name" } }), [], "u").body, /Pushed by @git-name\./);
});

test("only the newest run of a check counts, whatever order the API returns them in", async () => {
  const { api } = fakeApi(goodRoutes({
    [`commits/${HEAD}/check-runs?check_name=pr-title&per_page=100`]: {
      check_runs: [
        { conclusion: "success", status: "completed", started_at: "2026-11-27T10:05:00Z", completed_at: "2026-11-27T10:05:30Z" },
        { conclusion: "cancelled", status: "completed", started_at: "2026-11-27T10:04:00Z", completed_at: "2026-11-27T10:05:01Z" },
        { conclusion: "failure", status: "completed", started_at: "2026-11-27T10:00:00Z", completed_at: "2026-11-27T10:00:20Z" },
      ],
    },
    [`commits/${HEAD}/check-runs?check_name=checks&per_page=100`]: {
      check_runs: [
        { conclusion: null, status: "in_progress", started_at: "2026-11-27T10:06:00Z" },
        { conclusion: "success", status: "completed", started_at: "2026-11-27T10:00:00Z", completed_at: "2026-11-27T10:03:00Z" },
      ],
    },
  }));
  assert.deepEqual(await findProblems(push(), api, { sleep: noSleep }), ["#12 was merged while its `checks` check was `in_progress`."]);
});
