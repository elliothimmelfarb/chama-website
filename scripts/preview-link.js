const PROJECT = "prj_o1KQyEuWeGB5VWEtfZUNSfcQB8Lk";
const HOURS = 24;
const OPENS_IN_A_ROW = 8;
const TRIES = 60;

const linksOf = (alias) =>
  Object.entries(alias.protectionBypass || {}).filter(([, v]) => v.scope === "shareable-link").map(([secret]) => secret);

async function latest(api, filter) {
  const query = new URLSearchParams({ projectId: PROJECT, limit: "1", ...filter });
  return (await api(`/v6/deployments?${query}`)).deployments[0];
}

const branchAlias = async (api, { uid }) => (await api(`/v13/deployments/${uid}`)).alias?.find((a) => a.includes("-git-"));

async function revoke(api, alias) {
  const links = linksOf(await api(`/v4/aliases/${alias}`));
  for (const secret of links) await api(`/aliases/${alias}/protection-bypass`, { revoke: { secret, regenerate: false } });
  return links.length;
}

const opensPastLogin = async (url) => {
  const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(10000) });
  return res.status < 400 && !(res.headers.get("location") || "").includes("vercel.com/sso");
};
const threeSeconds = () => new Promise((done) => setTimeout(done, 3000));

async function readyPreview({ api, branch, sha, wait }) {
  let found;
  for (let i = 0; i < TRIES; i++) {
    found = await latest(api, { "meta-githubCommitRef": branch, "meta-githubCommitSha": sha });
    if (["READY", "ERROR", "CANCELED"].includes(found?.state)) break;
    await wait();
  }
  const alias = found?.state === "READY" && (await branchAlias(api, found));
  if (!alias) throw new Error(`No ready preview for ${sha.slice(0, 7)}: ${found?.state || "nothing was built"}`);
  return alias;
}

export async function openLink({ api, branch, sha, isOpen = opensPastLogin, wait = threeSeconds }) {
  const alias = await readyPreview({ api, branch, sha, wait });
  await revoke(api, alias);
  const [share] = linksOf(await api(`/aliases/${alias}/protection-bypass`, { ttl: HOURS * 3600 }));
  if (!share) throw new Error("Vercel gave no link for the preview");
  const link = `https://${alias}/?_vercel_share=${share}`;
  try {
    for (let tries = 0, opened = 0; opened < OPENS_IN_A_ROW; tries++) {
      if (tries === TRIES) throw new Error("Vercel made the link, but it does not open the preview every time");
      opened = (await isOpen(link)) ? opened + 1 : 0;
      await wait();
    }
  } catch (error) {
    await revoke(api, alias);
    throw error;
  }
  return link;
}

export async function closeLink({ api, branch }) {
  const found = await latest(api, { "meta-githubCommitRef": branch, state: "READY" });
  const alias = found && (await branchAlias(api, found));
  return alias ? revoke(api, alias) : 0;
}

export function shareMessage(pr, link, page = "/") {
  const url = new URL(link);
  url.pathname = page;
  return `The preview of pull request #${pr} is ready for you: ${url}

It opens without signing in, for ${HOURS} hours or until the pull request closes. Once you've opened it, that browser can see the whole site as it would be.

Answer here: say it's good to go live, or what should change. Then remove the \`pm\` label and add it again, which brings Claude back to finish it. Nothing goes live until you do.`;
}
