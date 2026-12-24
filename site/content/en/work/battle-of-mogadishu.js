export default {
  slug: "battle-of-mogadishu",
  lastmod: "2026-12-03",
  ogDate: "2026-12-08",
  name: "Battle of Mogadishu",
  tags: ["Free to explore", "3D", "History"],
  card: "A full-scale 3D reconstruction of the battle, built from the historical record. Anyone can explore it for free.",
  lead: "A 3D reconstruction of the battle in Mogadishu on 3 and 4 October 1993, built at full scale from the historical record. You can watch it as it happened or go to any moment, and everything on screen shows where it comes from.",
  link: { href: "https://battle-of-mogadishu.vercel.app", label: "Open the reconstruction" },
  facts: [
    { k: "Covers", v: "3 and 4 October 1993" },
    { k: "Sources cited", v: "218" },
    { k: "Scale", v: "Full size, on the real clock" },
    { k: "Runs on", v: "Computer and phone" },
  ],
  sections: [
    {
      h2: "Why Elliot wanted it",
      body: [
        "This is a personal project of Elliot's. He had just read Mark Bowden's *Black Hawk Down*, and then he watched the film. The film made choices for the screen, and after the book some of it didn't look right to him. He wanted to see what actually happened, where, and in what order.",
        "It was also an experiment. Could Claude, the AI we build with, build an accurate 3D reconstruction of a historical event that you can watch from any angle?",
      ],
    },
    {
      h2: "What you can do in it",
      body: [
        "The streets come from a 1993 map of the city, and the colour of the ground from satellite pictures taken a few weeks after the battle. At normal speed, one second on screen is one second of that day.",
      ],
      list: [
        "Move the camera anywhere over the city, or attach it to a helicopter and follow it.",
        "Pause, change the speed, or jump to any moment on the timeline.",
        "Read the log of events and click a line to go to the place and the people it describes.",
        "Click anything with a label to see what is known about it and which sources say so.",
        "Where sources disagree, switch between their versions. There are 43 places like that.",
      ],
    },
    {
      h2: "A record first",
      body: [
        "People died on every side, and people still live in that city. So it doesn't keep score or count the dead on screen. When someone was killed, the log says so plainly and names the sources.",
        "Somali fighters and civilians are part of the record, drawn from Somali accounts as well as American ones. Eighteen Americans and at least one Malaysian soldier died. Nobody counted the Somali dead, and estimates run from about 200 to about 3,000, so the reconstruction shows each estimate with its source.",
        "It draws on 218 sources, mostly newspaper reporting and government reports, along with memoirs and interviews. When something is only reported, or disputed, or our own estimate, you can see that on screen.",
      ],
    },
    {
      h2: "How we built it",
      body: [
        "Elliot asked for it in one spoken paragraph. Claude worked on it for about ten days, in many sessions that each took one part, like the history or the city.",
        "Claude spent much of that time checking its own work. A separate copy of Claude, one that hadn't built anything, reviewed the history and the tone, and compared the city with 20 photographs of the real place. Those checks, and the work to make it run fairly smoothly on a phone, took a lot of computing time on Elliot's own machine.",
        "It isn't finished. How the fighting and people's movement are shown still needs work, and Elliot will keep coming back to it.",
      ],
    },
  ],
};
