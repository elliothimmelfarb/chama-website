export default {
  slug: "keeoss-u",
  lastmod: "2026-12-03",
  ogDate: "2026-12-08",
  name: "keeoss-u",
  tags: ["Our own product", "Music"],
  card: "People play music on a laptop keyboard, loop it, and keep their jams under their name. It runs in the browser, and it's our own product.",
  lead: "A music instrument in the browser that you play with your laptop keyboard and trackpad, and a place to keep and share what you play.",
  link: { href: "https://keeoss.com", label: "Try it at keeoss.com" },
  facts: [
    { k: "Plays on", v: "A laptop or a phone, in the browser" },
    { k: "Plug in", v: "MIDI gear, a microphone" },
    { k: "Who can join", v: "Invited friends, for now" },
  ],
  sections: [
    {
      h2: "Where it came from",
      body: [
        "Elliot had a Kaoss Pad from high school until a couple of years ago. It's a small box DJs use: you record loops on it, stack them, and play effects over the top. Recently a friend asked if they could get together and play with it, and it was gone.",
        "So he built one on his computer, working the way he wanted it to. That took about a day. Halfway through he saw it could be more than a looper. It could be an instrument you play with your keyboard and mouse. He named it the keeoss, after the way a friend always said Kaoss.",
      ],
    },
    {
      h2: "Why we made it",
      body: [
        "Making music with AI is easy now, and a lot of people are doing it. Elliot likes some AI music. But plenty of people feel there's too much of it and not enough music made by people, and making music yourself hasn't got any easier in years.",
        "Elliot thinks that when AI causes a problem, the antidote is usually in the poison. So we used AI to make it easier for people to play music themselves.",
      ],
    },
    {
      h2: "What it does",
      body: [
        "The instrument sits inside keeoss-u, where people keep what they play and listen to each other.",
      ],
      list: [
        "The top row of letters plays drums and the middle row plays notes, in whichever instrument sound you pick. A finger on the trackpad slides a note like a theremin, or plays one of ten effects, such as echo.",
        "You don't have to keep time. Press a little early or late and the loop still starts on the beat. Nine loops can play at once, and undo takes back any mistake.",
        "Plug in a microphone, a guitar or a MIDI keyboard and play it into the same loops.",
        "On a phone you play with your fingers, and tilting the phone moves the effect.",
        "Friends in other houses can play one jam. Each player hears the others exactly one loop later, so everything lands on the beat however slow the connection is.",
        "One key keeps a recording of the jam under your name, on its own page with a link. A save keeps the loops, so you can pick up where you left off.",
        "Everything starts as just yours. You choose what to share. People have profiles, follow each other and like recordings.",
      ],
    },
    {
      h2: "How we built it",
      body: [
        "Elliot plays by feel and doesn't use studio words, and neither do most people who'll open it. So every word on screen is one a first-time player already knows, and no key changes what it does depending on a mode.",
        "He played each version on his own laptop and said what he heard. Claude built the changes and checks the sound and timing in a real browser.",
      ],
    },
  ],
};
