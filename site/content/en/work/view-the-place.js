export default {
  slug: "view-the-place",
  lastmod: "2026-12-03",
  ogDate: "2026-12-08",
  name: "View the Place",
  tags: ["Our own product", "Real estate"],
  card: "You can walk through a home for sale in 3D, on your phone, before you go and see it. It's our own product.",
  lead: "We find homes listed for sale, turn the floor plan and photos into a 3D model, and send it to the agent selling the home. Anyone can walk through it on a phone.",
  link: { href: "https://viewtheplace.com/p/demo-loft", label: "Walk through the example" },
  facts: [
    { k: "Started as", v: "A friend's idea" },
    { k: "Built from", v: "The listing's floor plan and photos" },
    { k: "Free for", v: "9 days" },
    { k: "Paid", v: "By the day, through Stripe" },
  ],
  sections: [
    {
      h2: "Where it came from",
      body: [
        "A friend of Elliot's had seen AI start to make 3D models of homes. His idea was to find a listing online that has a floor plan, use its photos to build a model you can walk through, and offer it to the agent.",
        "For this to be a business, the two of us had to build models of homes they'd never been inside, get each one to the right person, and get paid when it helped. So we built the whole thing, not just the model.",
      ],
    },
    {
      h2: "What we built",
      body: [
        "Claude, the AI we build with, finds listings that have a floor plan and enough photos, and builds the models. It puts a camera where each listing photo was taken and compares the two, so the walls, doors and windows match the real home.",
        "One screen shows every model with the listing it came from and the home's address. Claude drafts the first email to the listing's contact, in Portuguese or English, with the link in it. We read it and send it, and the replies come back to the same screen.",
        "The link opens on a phone with nothing to install. After we send it:",
      ],
      list: [
        "For 2 days it's public, so the agent can share it with anyone.",
        "For the next 7 days, only the person we sent it to can open it.",
        "Then it's locked. To keep it up, they pay by the day for as long as the home is on the market.",
        "While it's up, the agent sees how many people walked through, how long they stayed and which rooms they looked at, but not who they were.",
      ],
    },
    {
      h2: "How we built it",
      body: [
        "Anything we can do in the app, we can also ask Claude to do. One session can find a listing, build the model, publish it and draft the email, and we come in to check the model and send.",
        "We've kept adding to it since, and more is coming.",
      ],
    },
  ],
};
