export default {
  slug: "view-the-place",
  lastmod: "2026-12-24",
  ogDate: "2026-12-24",
  name: "View the Place",
  tags: ["Our own product", "Real estate"],
  card: "Walk through a home for sale or rent in 3D, on your phone, before you go and see it. Our own product.",
  lead: "Owners and agents selling or renting a home send us the floor plan and photos, or we start from their listing. We build a 3D walkthrough anyone can open on a phone.",
  link: { href: "https://viewtheplace.com/p/demo-loft", label: "Walk through the example" },
  facts: [
    { k: "Started as", v: "A friend's idea" },
    { k: "Built from", v: "The listing's floor plan and photos" },
    { k: "Free for", v: "9 days" },
    { k: "Paid", v: "By the day, once prices are set" },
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
        "One screen shows every model, and each one's listing, address and replies are a tap away. Claude drafts the first email to the listing's contact, in Portuguese or English, with the link in it. We read it and send it.",
        "The link opens on a phone with nothing to install. After we send it:",
      ],
      list: [
        "For 2 days it's public, so the agent can share it with anyone.",
        "For the next 7 days it's private: sign in to keep it, and only your account can open it.",
        "Then it's taken down, with everything kept, and it comes back the moment days are added.",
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
