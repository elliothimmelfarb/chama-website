// /about: the family, Elliot, partners, the name. The only page that names
// Rozalie and says how Chama is pronounced.

export const about = {
  title: "About | Chama Inteligente",
  description:
    "Chama Inteligente is Elliot Himmelfarb and Annie, a small, family-owned, AI-native business in Lisbon, working worldwide. Who we are, where the experience comes from, and the partners we work with.",
  ogAlt: "Elliot, Annie and Rozalie. Chama Inteligente, Lisbon.",

  h1: "A small, family-owned, AI-native business.",
  lead: "Real people you can reach. Based in Lisbon, working worldwide.",
  photoAlt: "Elliot, Annie and their daughter Rozalie, smiling, in Lisbon.",
  caption: "Elliot, Annie and Rozalie.",

  family: {
    h2: "Elliot, Annie and Rozalie",
    paras: [
      "We moved to Portugal in the fall of 2023, sight unseen, to explore more of the world, enjoy more of what life has to offer, and have our baby. Our daughter, Rozalie, was born in November 2025.",
      "We're growing this business together. Elliot brings the engineering and the AI. Annie brings the taste and the organisation that hold it together.",
    ],
  },

  elliot: {
    h2: "Superpowers to make anything on a computer, a phone or in the cloud.",
    paras: [
      "Elliot started as a software engineer in 2016. He led AI enablement at Campminder for two and a half years, then built AI platforms as an engineer. Since 2023, nearly all of his work has gone into learning what the most capable AI systems can do and putting them to work.",
      // Ends here. Since 2026-11-19 no page says "Every new AI capability is ours on day one."; home's stage beat "When AI can do something new, so can you." carries it.
      "Engineers who learned the craft before AI, weren't afraid of it, and mastered it, can now build anything, fast.",
    ],
    stats: "See what he's shipping, live",
    // the timeline beside the paragraph: its own facts, in a few words each
    timeline: [
      { when: "2016", what: "Software engineer" },
      { when: "Campminder", what: "Led AI enablement for two and a half years" },
      { when: "Then", what: "Built AI platforms as an engineer" },
      { when: "Since 2023", what: "Putting the most capable AI systems to work" },
    ],
  },

  partners: {
    h2: "Partners",
    lead: "People we work with, and introduce you to when they fit better than we do.",
    items: [
      {
        id: "tlc-automation",
        name: "TLC Automation",
        where: "Chris, Boulder County, Colorado",
        text: "For a small business in the US, especially near Boulder, Chris is who we would call. He helps local businesses get more from the software they already use, and quotes a fixed price.",
        href: "https://tlcautomation.org/",
      },
      {
        id: "alves-limited",
        name: "Alves Limited Group",
        where: "Plasencia, Spain and São Paulo, Brazil",
        text: "They help us with sales and marketing, and bring deep experience of working across borders.",
        href: "https://alveslimitedgroup.com/",
      },
    ],
  },

  name: {
    h2: "Chama means flame.",
    lead: "Chama Inteligente is Portuguese for intelligent flame. It is said \"Shama\".",
  },

  close: "Say hello.",
};
