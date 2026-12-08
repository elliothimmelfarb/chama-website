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
  title: "Websites, apps and products we've built | Chama Inteligente",
  description:
    "Websites built to be found, apps made for one business, and products of our own. Each one Chama Inteligente has built, with the story of what it's for and how we built it.",
  ogAlt: "What we've built. Chama Inteligente.",

  h1: "What we've built",
  lead: "If it can be solved with something on a phone, a computer or in the cloud, we can do it. Open any of these to see what it's for and how we built it.",
  offers: [
    { h2: "Websites built to be found.", line: "Fast, clear, and set up for search from the first day." },
    { h2: "Apps made for one business.", line: "The tools a team runs on, shaped around how it already works." },
  ],
  readMore: "Read the case study",
  partner: {
    h2: "Have an idea? We'll build it with you, as a partner or co-founder.",
    line: "We build our own products too, so we know the road from an idea to something people use.",
  },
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
