import { execFileSync } from "node:child_process";
import { closeLink, openLink, shareMessage } from "./preview-link.js";

const TEAM = "team_5D081YbngxOrDl9o0EYsWxY9";
const REPO = "elliothimmelfarb/chama-website";
const USAGE = `npm run preview -- share <pr> <issue> [/page]   puts a link that opens the preview on the issue, which wakes the PM
npm run preview -- unshare <pr>                 takes that link back, once the pull request is merged or closed`;

const [command, pr, issue, page = "/"] = process.argv.slice(2);
const isNumber = (n) => /^\d+$/.test(n || "");
if (!["share", "unshare"].includes(command) || !isNumber(pr) || (command === "share" && !isNumber(issue)) || !page.startsWith("/")) {
  console.error(USAGE);
  process.exit(1);
}

const token = process.env.VERCEL_TOKEN || execFileSync("security", ["find-generic-password", "-s", "vercel-chama-routines-token", "-w"], { encoding: "utf8" }).trim();
const api = async (url, change) => {
  const res = await fetch(`https://api.vercel.com${url}${url.includes("?") ? "&" : "?"}teamId=${TEAM}`, {
    method: change ? "PATCH" : "GET",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: change && JSON.stringify(change),
  });
  if (!res.ok) throw new Error(`Vercel answered ${res.status} for ${url.split("?")[0]}`);
  return res.json();
};
const github = (...args) => JSON.parse(execFileSync("gh", ["api", ...args], { encoding: "utf8" }));

const { state, head } = github(`repos/${REPO}/pulls/${pr}`);
if (command === "unshare") {
  const closed = await closeLink({ api, branch: head.ref });
  console.log(closed ? `The link to pull request ${pr}'s preview is closed.` : `Pull request ${pr}'s preview has no open link.`);
} else {
  if (state !== "open") throw new Error(`Pull request ${pr} is closed, so there is nothing to share`);
  if (github(`repos/${REPO}/issues/${issue}`).pull_request) throw new Error(`#${issue} is a pull request, and a comment there doesn't wake the PM. Give the issue's number`);
  const link = await openLink({ api, branch: head.ref, sha: head.sha });
  const comment = github(`repos/${REPO}/issues/${issue}/comments`, "-f", `body=${shareMessage(pr, link, page)}`);
  console.log(`Shared on the issue, which wakes the PM: ${comment.html_url}`);
}
