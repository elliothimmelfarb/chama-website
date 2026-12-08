import theHearth from "./work/the-hearth.js";
import theHearthForOrganizations from "./work/the-hearth-for-organizations.js";
import twoDrafts from "./work/two-drafts.js";
import torayaLisboa from "./work/toraya-lisboa.js";
import aimadeGames from "./work/aimade-games.js";
import shopintake from "./work/shopintake.js";
import metalStampingShop from "./work/metal-stamping-shop.js";
import viewThePlace from "./work/view-the-place.js";
import keeossU from "./work/keeoss-u.js";
import vsfLeadAutomation from "./work/vsf-lead-automation.js";
import alvesTeamwear from "./work/alves-teamwear.js";
import battleOfMogadishu from "./work/battle-of-mogadishu.js";
import firstWebsite from "./work/first-website.js";

export const work = {
  title: "Work | Chama Inteligente",
  description:
    "What Chama Inteligente has built: software for other businesses and products of our own, each with the story of what it's for and how we built it.",
  ogAlt: "What we've built. Chama Inteligente.",

  h1: "What we've built",
  lead: "Software we built for other businesses, and a few products of our own. Open any of them to see what it's for and how we built it.",
  readMore: "Read the case study",
  close: "What would you like built?",
};

export const caseCopy = {
  back: "All work",
  next: "Next case study",
  onLaptop: (name) => `${name} on a laptop`,
  onPhone: (name) => `${name} on a phone`,
};

export const CASES = [
  theHearth,
  theHearthForOrganizations,
  twoDrafts,
  torayaLisboa,
  aimadeGames,
  shopintake,
  metalStampingShop,
  viewThePlace,
  keeossU,
  vsfLeadAutomation,
  alvesTeamwear,
  battleOfMogadishu,
  firstWebsite,
];

export const caseBySlug = (slug) => CASES.find((c) => c.slug === slug);
