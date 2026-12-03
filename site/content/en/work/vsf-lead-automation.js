export default {
  slug: "vsf-lead-automation",
  name: "VSF Lead Automation Command Center",
  tags: ["WhatsApp bot", "AI agent", "Education"],
  card: "They help students get into universities abroad. When someone fills in the form on their website, a bot messages them on WhatsApp, asks what the team would ask, and books a call.",
  lead: "Vivir Sin Fronteras, part of Alves Limited Group, helps students in Portugal and Spain get into universities in the UK and the Netherlands. We built the WhatsApp bot that talks to everyone who asks, and the command center the team runs it from.",
  link: null,
  facts: [
    { k: "Client", v: "Alves Limited Group" },
    { k: "Talks on", v: "WhatsApp and email" },
    { k: "Languages", v: "Portuguese and Spanish" },
    { k: "Built on", v: "Claude Managed Agents" },
  ],
  sections: [
    {
      h2: "What was in the way",
      body: [
        "Most people who ask about studying abroad fill in the form on the website and never write first. Someone on the team had to message each one, ask the same first questions, and work out whether a meeting was worth everyone's time.",
        "Those first questions take judgment. Many of the people asking are students, some under 18, and a few are only hoping to study for free. The team wanted every one of them answered quickly and kindly, without spending their day doing it.",
      ],
    },
    {
      h2: "What we built",
      body: [
        "When someone fills in the form, the bot starts a WhatsApp conversation with them. It asks for consent first. Then it asks the questions the team would ask, in Portuguese or Spanish. If a meeting makes sense, it books one on a teammate's calendar, and that teammate gets a summary of what the student needs before the call. If it doesn't, the bot says so warmly, because the business runs on referrals. If someone writes by email instead, the bot answers there too.",
        "Questions about visas or the law go to a person. And before the bot books a meeting, our code checks it against the team's rules, so someone who doesn't qualify can't end up on the calendar.",
        "The team runs all of it from a command center:",
      ],
      list: [
        "An overview shows how many people the bot has spoken to, and how many of them became clients.",
        "The team can read any conversation the bot has had, and see what it learned about the person.",
        "When Alves starts a new service, the team writes the bot a guide to it. From then on the bot can answer questions about it and ask people if they'd like to know more.",
        "In a practice area, someone on the team plays a student and talks to the bot to see how a conversation goes. They flag the replies they'd change, and those notes go into the bot's instructions.",
        "When a conversation stalls or needs a person, the team gets an alert on their phone. Someone takes over from the command center, talks to the student, and hands the conversation back to the bot when they're done.",
        "When the team wants something changed, they press the feedback button, and it's usually done within the hour.",
      ],
    },
    {
      h2: "How we built it",
      body: [
        "We built the bot on Claude Managed Agents. Claude is good at judgment calls, like whether a parent who says \"we'd manage somehow\" can really cover the cost. Some rules have to hold every time, like never keeping a name without consent, and those live in ordinary code.",
        "Before a new version of the bot goes live, we run it through conversations with fifteen made-up students. Real families only ever talk to a version that has been through those tests.",
        "When someone on the team presses the feedback button, an AI agent picks up their note, builds the change and writes back to them once it's live. What families see only changes when the team asks for it.",
      ],
    },
  ],
};
