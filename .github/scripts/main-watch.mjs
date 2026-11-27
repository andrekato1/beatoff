// Flags pushes to main that skipped the team's rules. GitHub Free doesn't enforce rulesets on
// private repos, so nothing on GitHub's side stops a direct push, a force-push or merging a red PR.
// This runs after every push to main (.github/workflows/main-watch.yml). It can't undo anything:
// it opens an issue that lists what went wrong, and fails so main shows a red cross.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

/** The CI jobs a pull request must pass before it's merged. */
export const REQUIRED_CHECKS = ["checks", "pr-title"];

/** Lists what's wrong with a push to main, one Markdown sentence per problem. Empty means it followed the rules. */
export async function findProblems(event, api, { requiredApprovals = 0, sleep = wait } = {}) {
  // The push that creates main (the owner's first push) has nothing before it to compare with.
  if (/^0+$/.test(event.before)) return [];

  const problems = [];
  if (event.forced) {
    problems.push(`It was a force-push: \`${short(event.before)}\` was replaced by \`${short(event.after)}\`.`);
  }

  for (const commit of event.commits ?? []) {
    const label = `\`${short(commit.id)}\` ${quote(firstLine(commit.message))}`;
    const pr = await mergedPullRequest(commit.id, api, sleep);
    if (!pr) {
      problems.push(`${label} was pushed straight to main instead of being merged from a pull request.`);
      continue;
    }

    // Authors may merge their own PRs, so by default approvals aren't checked. Set REQUIRED_APPROVALS to require them.
    if (requiredApprovals > 0) {
      const reviews = await api(`pulls/${pr.number}/reviews?per_page=100`);
      const approvals = approvers(reviews, pr.user?.login).length;
      if (approvals < requiredApprovals) {
        problems.push(`#${pr.number} was merged with ${approvals} approval${approvals === 1 ? "" : "s"}. It needs ${requiredApprovals}.`);
      }
    }

    for (const name of REQUIRED_CHECKS) {
      const { check_runs: runs } = await api(`commits/${pr.head.sha}/check-runs?check_name=${name}&per_page=100`);
      const run = newest(runs);
      const result = run ? (run.conclusion ?? run.status) : "missing";
      if (result !== "success") {
        problems.push(`#${pr.number} was merged while its \`${name}\` check was ${result === "missing" ? "missing" : `\`${result}\``}.`);
      }
    }
  }
  return problems;
}

/** Returns the reviewers (other than the author) whose latest decision on a pull request is an approval. */
export function approvers(reviews, author) {
  const latest = new Map();
  for (const review of reviews) {
    // Comments don't change a decision. A dismissed approval (for example after new commits) no longer counts.
    if (["APPROVED", "CHANGES_REQUESTED", "DISMISSED"].includes(review.state)) {
      latest.set(review.user?.login ?? "ghost", review.state);
    }
  }
  return [...latest].filter(([login, state]) => state === "APPROVED" && login !== author).map(([login]) => login);
}

/** Writes the issue that reports a push's problems. */
export function issueFor(event, problems, runUrl) {
  return {
    title: `Push to main at ${short(event.after)} skipped the rules`,
    body: [
      `A push to \`main\` didn't follow the rules in CLAUDE.md. GitHub Free doesn't enforce them on private repos, so [this check](${runUrl}) flags it instead.`,
      "",
      ...problems.map((problem) => `- ${problem}`),
      "",
      `Pushed by @${event.sender?.login ?? event.pusher?.name}.`,
      "",
      "If it was on purpose, say why in a comment and close this issue. If not, fix `main` with a new pull request, for example a revert. Don't force-push to fix it.",
    ].join("\n"),
  };
}

// GitHub can take a few seconds to link a squash-merge commit to its pull request, so try a few times.
async function mergedPullRequest(sha, api, sleep) {
  for (let attempt = 1; ; attempt++) {
    const pulls = await api(`commits/${sha}/pulls`);
    const pr = pulls.find((pull) => pull.merged_at && pull.base?.ref === "main");
    if (pr || attempt === 3) return pr;
    await sleep(10_000);
  }
}

// One commit can have several runs of a check: pr-title re-runs when the title is edited, and a newer
// run cancels an older one. Only the newest counts. An unfinished run has no completed_at, so it sorts last.
function newest(runs) {
  const time = (run) => run.completed_at ?? "9999";
  const key = (run) => time(run) + (run.started_at ?? "");
  return [...runs].sort((a, b) => key(a).localeCompare(key(b))).at(-1);
}

function short(sha) {
  return String(sha).slice(0, 7);
}

function firstLine(message) {
  return String(message ?? "").split("\n")[0];
}

// Commit subjects are untrusted text. A code span stops them adding Markdown or pinging people.
function quote(text) {
  return `\`${text.replaceAll("`", "'")}\``;
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const { GITHUB_REPOSITORY: repo, GITHUB_TOKEN: token, GITHUB_EVENT_PATH: eventPath } = process.env;
  const api = async (path, init = {}) => {
    const response = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
      ...init,
      headers: {
        accept: "application/vnd.github+json",
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
        "x-github-api-version": "2022-11-28",
      },
    });
    if (!response.ok) throw new Error(`GitHub API ${path} returned ${response.status}: ${await response.text()}`);
    return response.json();
  };

  const event = JSON.parse(readFileSync(eventPath, "utf8"));
  const problems = await findProblems(event, api, { requiredApprovals: Number(process.env.REQUIRED_APPROVALS || 0) });
  if (problems.length === 0) {
    console.log("This push to main followed the rules.");
    return;
  }

  const runUrl = `${process.env.GITHUB_SERVER_URL}/${repo}/actions/runs/${process.env.GITHUB_RUN_ID}`;
  const issue = await api("issues", { method: "POST", body: JSON.stringify(issueFor(event, problems, runUrl)) });
  for (const problem of problems) console.log(`::error::${problem}`);
  console.log(`Opened ${issue.html_url}`);
  process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
