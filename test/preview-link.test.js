import test from "node:test";
import assert from "node:assert/strict";
import { closeLink, openLink, shareMessage } from "../scripts/preview-link.js";

const ALIAS = "chama-inteligente-git-claude-x-chama-inteligente.vercel.app";
const SHARE = "S".repeat(32);
const SHA = "a".repeat(40);

function vercel({ states = ["READY"], links = {} } = {}) {
  const v = { links, asked: [], ttl: undefined };
  v.api = async (url, change) => {
    v.asked.push(url);
    if (url.startsWith("/v6/deployments")) {
      const state = states.length > 1 ? states.shift() : states[0];
      return { deployments: state ? [{ uid: "dpl_1", state }] : [] };
    }
    if (url === "/v13/deployments/dpl_1") return { alias: ["other.vercel.app", ALIAS] };
    if (url === `/v4/aliases/${ALIAS}`) return { protectionBypass: { ...v.links } };
    assert.equal(url, `/aliases/${ALIAS}/protection-bypass`);
    if (change.revoke) return delete v.links[change.revoke.secret], {};
    v.ttl = change.ttl;
    v.links[SHARE] = { scope: "shareable-link" };
    return { protectionBypass: { ...v.links } };
  };
  return v;
}

const open = (v, isOpen = async () => true) => openLink({ api: v.api, branch: "claude/x", sha: SHA, isOpen, wait: async () => {} });

test("the PM gets a link to that commit's preview, good for a day", async () => {
  const v = vercel();
  assert.equal(await open(v), `https://${ALIAS}/?_vercel_share=${SHARE}`);
  assert.ok(v.asked[0].includes(SHA));
  assert.equal(v.ttl, 24 * 3600);
});

test("a preview still building is waited for", async () => {
  assert.ok(await open(vercel({ states: [undefined, "BUILDING", "READY"] })));
});

test("a preview that failed has no link", async () => {
  for (const state of ["ERROR", "CANCELED", undefined]) await assert.rejects(open(vercel({ states: [state] })), /no ready preview/i);
});

test("a link is given only once it opens every time, and taken back if it never does", async () => {
  const answers = [true, false];
  let last = [];
  await open(vercel(), async () => { const a = answers.shift() ?? true; last.push(a); return a; });
  assert.ok(last.length - 1 - last.lastIndexOf(false) >= 8);
  const v = vercel();
  await assert.rejects(open(v, async () => false), /does not open/);
  assert.deepEqual(v.links, {});
});

test("a new link replaces the last one and leaves a person's own access alone", async () => {
  const v = vercel({ links: { old: { scope: "shareable-link" }, someone: { scope: "user" } } });
  await open(v);
  assert.deepEqual(Object.keys(v.links).sort(), [SHARE, "someone"].sort());
});

test("closing takes the link back, and is harmless when there is none", async () => {
  const v = vercel();
  await open(v);
  assert.equal(await closeLink({ api: v.api, branch: "claude/x" }), 1);
  assert.deepEqual(v.links, {});
  assert.equal(await closeLink({ api: vercel({ states: [undefined] }).api, branch: "claude/x" }), 0);
});

test("the comment opens on the page that changed and wakes the PM", () => {
  const said = shareMessage(12, "https://x.vercel.app/?_vercel_share=y", "/work/shopintake");
  for (const part of ["https://x.vercel.app/work/shopintake?_vercel_share=y", "pull request #12", "24 hours", "`pm` label"]) assert.ok(said.includes(part), part);
  assert.doesNotMatch(said, /pm-bot|claim/);
});
