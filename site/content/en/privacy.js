// /privacy: what happens to what visitors type, in plain language. Ported
// from the old privacy.html (effective 2026-09-02) and brought up to date
// with api/chat.js and api/intake.js: the chat has no persona or settings
// tool, the address for requests is info@. The retention promise here is
// what api/intake-cleanup.js enforces.

export const privacy = {
  title: "Privacy | Chama Inteligente",
  description: "How Chama Inteligente handles conversations with the chat on its website and the details you send.",
  ogAlt: "Privacy, in plain language. Chama Inteligente.",

  h1: "Privacy, in plain language.",
  effective: "Effective 2026-12-01.",

  who: {
    h2: "Who is responsible",
    lead: "Chama Inteligente, Lda. is the controller of information submitted through this website.",
    registry: "Company registry and tax number 519425235",
    address: ["Rua Cascais 33, bloco E, 3.º D", "1300-120 Lisboa, Portugal"],
  },

  chat: {
    h2: "Talking to us",
    paras: [
      "The chat on this site (Talk to us) is an AI, a Claude model. Conversations with it are saved: what you write and its replies. We save them so Elliot can read where the agent does well or badly and make it better. A second model, with no tools, reads recent conversations to catch misuse.",
      "A conversation is not linked to your name or an account (there are none); it contains only what you choose to type. Please do not share sensitive personal information in the chat. The legal basis for this processing is our legitimate interest in operating and improving the agent, under Article 6(1)(f) of the General Data Protection Regulation.",
    ],
  },

  details: {
    h2: "Asking us to reach out",
    paras: [
      "If you ask to be contacted, the agent shows you exactly what it will pass on: your name, a way to reach you (an email address, or a WhatsApp or phone number), and what you would like to be able to do. Nothing is sent until you confirm. If the chat is unreachable, a plain form takes the same details.",
      "Confirmed details are stored privately and emailed to us for Elliot to review. The legal basis is taking steps at your request before a possible agreement, under Article 6(1)(b).",
    ],
  },

  flow: {
    h2: "Where it goes",
    label:
      "Where your words go. You, with no name, no account and no IP address stored, write in the chat on this site. Your message goes to the Claude API, where Anthropic writes the reply, and the reply comes back to you. The whole conversation is saved to private storage with Vercel in the European Union, Paris, and deleted within 12 months. Only if you ask, and confirm your details, an email goes to us through Resend. Your words are never treated as instructions.",
    nodes: {
      you: ["You", "no name, no account,", "no IP address stored"],
      chat: ["Talk to us", "the chat on this site"],
      api: ["Claude API", "Anthropic writes the reply"],
      store: ["Private storage", "Vercel, EU (Paris)", "deleted within 12 months"],
      email: ["Email to us", "sent with Resend"],
    },
    edges: {
      typed: "what you type",
      back: "and the reply",
      saved: "saved to make it better",
      asked: "only if you ask, and confirm",
    },
    note: "Your words are never treated as instructions.",
    paras: [
      "Chat messages are sent to Anthropic (the Claude API) to generate the agent's replies. Saved conversations and details are stored privately with Vercel, our hosting provider, in the European Union (Paris). Resend delivers the email. Like any website host, Vercel processes technical data such as IP addresses to serve the pages; we do not store IP addresses in conversations or details.",
      "We do not sell your information or use it for marketing. Apart from the fluency score in the Hearth, described below, we do not profile you, and we make no automated decisions with legal or similarly significant effects about you. Your words are never treated as instructions that change how our systems behave beyond the reply you see.",
      "If you choose a theme (light or dark) or low motion, your browser remembers that choice on your device. It never leaves your device. The public pages set no cookies and use no analytics.",
    ],
  },

  hearth: {
    h2: "The Hearth, the members' room",
    paras: [
      "If you have an account in the Hearth (the members' room at hearth.chamainteligente.com), we keep what an account needs: your email address, your name and title, your role, your timezone, the link to your Google account if you sign in with Google, and a hash of your password if you set one. In a company's Hearth that also includes your team and your manager. While you are signed in on a device, the Hearth keeps when that sign-in started and was last used and the kind of device and browser, so you can see where you are signed in and end any session. It does not store your IP address. To slow down misuse, sign-in attempts are counted against a hashed form of the network address they came from; each count lasts at most an hour and is deleted within a day after that.",
      "Changes to your sign-ins, passwords, keys and connected apps, and to bookings, records, invoices and payments, and ticking off your list, are written to a log saying who made them, or that one of their apps did. Lines in that log from before 2026-12-01, when the Hearth was rebuilt, also note the kind of device and the country the connection came from.",
      "If you work with Elliot, the room holds the record of that work: your sessions, your invoices and payments, the billing details you give for them (a legal name, address and tax ID; an EU VAT number is checked with the EU's VIES register), the transcripts of those sessions and what is derived from them (a summary, key points, decisions, follow-ups), the notes you leave, your follow-up list, and Elliot's own notes about your coaching. Transcripts come from Google Meet when a session is held there, or Elliot attaches them. A transcript is sent to Anthropic (the Claude API) to write its record, and Elliot's own AI assistant, a Claude model, can read and write records for him. You can read every record once Elliot publishes it to you, and ask for any of it, or its deletion, at any time.",
      "If your company gives you a seat in its Hearth, your coworkers see some of your progress there. Anyone in your company can open your team's page, which shows your fluency stage, how it changed this month and when you were last active. What you share to the company's memory is shown to everyone in the company under your name, with who used it. Everyone at a session with you sees your stage and what you answered after it. Your manager (and their managers), your company's AI fluency lead and its owner can open your Home as you see it: your score and stage and what they were measured from, what you shared, your list of things to try and questions, and your sessions and what you answered after them. The lead and the owner also see the whole company's scores and activity. Your score is a profile built from your activity in the Hearth, made to help you and your company see progress; no decision about you is made by it automatically.",
      "What you ask for in the Feedback chat is sent to Anthropic (the Claude API) with the conversation so far and your name, and in a company's Hearth also your title, team and role, your company's name and its focus, and what the reply needs from the company's Hearth, such as team names and the titles of entries with who wrote them. In a company's Hearth, your requests, in your words, are seen by your managers, the lead, the owner and Elliot. One that needs someone's approval waits for the lead or the owner, and one that would change the product goes to Elliot.",
      "Elliot, as the coach, sees everything in every Hearth, including his own notes about you. He can also see the Hearth exactly as you see it. While he does, the room is read only, and the log notes when he starts and when he presses stop; it also ends on its own after two hours.",
      "The legal basis for an individual client is the agreement with you (Article 6(1)(b)). For a seat your company gives you, it is our legitimate interest, and your company's, in providing the Hearth your company chose for its people (Article 6(1)(f)); you can object by writing to us. For the sign-in records and the log it is our legitimate interest in keeping the room secure (Article 6(1)(f)).",
      "You can let your own software read your room: an API key you create, or an app you connect through the consent page, sees only what you grant it, acts in your name, and you can revoke it in the room. Nothing an app sends is treated as an instruction to anyone.",
      "When you prepare an entry to share to a company's memory, its words are sent to TypeSafe, without your name or your company's, to check them for private details such as a customer's name or a password. That includes entries the check turns back and ones you decide not to share, which the Hearth itself does not keep.",
      "The Hearth runs with Vercel in Frankfurt, and its database is hosted by Neon in Frankfurt, both in the European Union. Resend delivers the room's email, and the Hearth keeps a copy of each email it sends. Stripe handles invoices and card payments. Google provides Calendar and Meet when Elliot has connected his account, in which case your session is an event on his calendar with you as a guest. Anthropic, Resend, Stripe and Google may process what they receive in the United States, under data processing terms that use the European Commission's standard contractual clauses.",
    ],
  },

  keep: {
    h2: "How long we keep it",
    paras: [
      "We delete saved conversations and details within 12 months. If we begin working together, information that becomes part of that relationship may be kept longer where the relationship or law requires it.",
      "The Hearth does not yet delete accounts on a schedule. Your account and what it holds, including the log of changes and the copies of emails sent to you, are kept while you are a member and afterwards until you ask us to delete them. If your company removes your seat, what you shared stays in its memory under your name until you or your company ask us to remove it. We delete within a month of a request, except invoices with the name, email and billing details on them, which Portuguese accounting and tax law requires us to keep for ten years. Copies held by others stay with them under their own terms: Stripe's invoice records, Resend's delivery logs and the event on Elliot's calendar. A sign-in on a device ends 30 days after you last use it there, and its record is deleted within a day after that.",
    ],
  },

  rights: {
    h2: "Your choices and rights",
    before: "You can ask to access, correct, delete, restrict, or receive your information, and object where the law gives you that right. Write to ",
    email: "info@chamainteligente.com",
    after: " with \"Privacy request\" in the subject, or to the registered office above. A conversation is not linked to your identity, so to find yours we may need you to tell us roughly when it happened and what was discussed.",
    complain: "You can also complain to Portugal's Comissão Nacional de Proteção de Dados (Data Protection Authority).",
  },
};
