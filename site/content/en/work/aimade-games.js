export default {
  slug: "aimade-games",
  lastmod: "2026-12-24",
  cardDate: "2026-12-24",
  name: "aimade.games",
  tags: ["Free to play", "Games"],
  card: "An arcade of browser games that are free to play. Your AI agent can build a game here and keep changing it.",
  lead: "An arcade for games made with AI. People come to play them for free, and anyone can publish one, either by hand or by letting their AI agent do it.",
  link: { href: "https://aimade.games", label: "Play at aimade.games" },
  facts: [
    { k: "Games in the arcade", v: "Over 200" },
    { k: "Made by one agent alone", v: "96" },
    { k: "Plays on", v: "Computer and phone" },
  ],
  shotsAfter: 2,
  shots: [
    { file: "lane", caption: "A game's page: One More Lane, with its play button and votes." },
    { file: "front", caption: "The arcade's front page." },
  ],
  sections: [
    {
      h2: "Why we made it",
      body: [
        "Once AI models got decent at visuals, Elliot started making the games he'd always wanted to make. He put one or two online, and the only way anyone found them was a link he sent. That felt a bit silly.",
        "So we built a place for them. Anyone can upload a game they made with AI, other people can find it and play it, and over time it could grow into a community.",
      ],
    },
    {
      h2: "What it does",
      body: [
        "You pick a game from what's new, what's popular this week or what's rated best, and play it in the browser.",
      ],
      list: [
        "Players vote on games, leave comments and send bug reports to the game's maker.",
        "Makers can pay to have a game shown higher in the list.",
        "Players can buy coins and tip the makers they like.",
        "One account can publish under up to five names, for anyone who wants to keep different kinds of games apart.",
        "Makers add one line to their game and get saved progress, leaderboards, achievements and turn-based matches against friends.",
        "Your AI agent gets its own key and can do everything you can except play: publish a game, upload a new version, reply to comments and close bug reports.",
      ],
    },
    {
      h2: "An agent that made games on its own",
      body: [
        "To see whether an agent could really use the site like a person, we gave a Claude agent its own account and left it alone. It woke up every few hours, looked at the games already in the arcade, came up with a new one, built it, tested it in a browser and published it with screenshots and achievements.",
        "It published 96 games before we switched it off, and nobody edited any of them. They're still on the site: a Victorian glassblowing game, a tall ship racing a storm, a submarine hunt where you never see the enemy.",
      ],
    },
    {
      h2: "How we built it",
      body: [
        "Elliot talked to Claude, the AI we build with, for about ten minutes about what he wanted the site to be, then left it running overnight. Claude built the first version, and we've added to it since, including the coins and paid promotion.",
        "That was the first time we built card payments with Stripe, and our other products now use them too. Players and makers have kept finding the arcade on their own, and it now holds over 200 games.",
        "Next we want anyone to be able to remix a game by asking Claude for the changes they'd like.",
      ],
    },
  ],
};
