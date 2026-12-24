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
  effective: "Effective 2026-12-24.",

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
    notice: {
      before: "If you have an account in the Hearth, at hearth.chamainteligente.com, this is a summary of what it keeps about you. ",
      link: "The Hearth's privacy notice",
      href: "https://hearth.chamainteligente.com/privacy",
      after: " says all of it.",
    },
    paras: [
      "Your account holds your email address, your name and, if you give them, your title and timezone. In a company's Hearth it also holds your role, your team and your manager. If you sign in with Google, we get your name, your email address and your Google account's ID. If you set a password, we keep only a hash of it. For each device you're signed in on, we keep when the sign-in started and was last used, and the kind of device and browser. We do not store your IP address; sign-in attempts are counted against a hashed form of the network address they came from.",
      "The Hearth keeps a log of changes to sign-ins, passwords, keys and connected apps, and to bookings, records, invoices, payments and your list, with who made each one. It also notes which part of the Hearth you opened, at most once every 30 minutes for each part, and when you copy a prompt, to show your progress and when you were last active.",
      "If you work with a coach on your own, the Hearth keeps your sessions and what you write before and after them, their transcripts, the write-ups made from them, your notes and your list, your coach's own notes about your coaching, and your invoices, payments and billing details. An EU VAT number is checked with the EU's VIES register. If you give sessions to someone, or someone sent you to us, it keeps the names and email addresses that takes. Transcripts come from Google Meet, or your coach adds them. A transcript is sent to an AI model from Anthropic to draft the write-up, and your coach checks every write-up before you see it. Your coach may also use AI assistants to read and write records.",
      "If your company gives you a seat, anyone in your company can open your team's page, which shows your fluency stage, how it changed this month and when you were last active, and sees what you share to the company's memory under your name, with who used it. Everyone at a group session with you sees your stage and what you answered after it. Your manager (and their managers), your company's AI fluency lead and its owner can open your Home as you see it: your score and stage and what they were measured from, what you shared, your list and questions, and your sessions and answers. The lead and the owner also see the whole company's scores and activity. Your score is a profile worked out from how you use the Hearth, and no decision about you is made by it automatically.",
      "Private coaching stays private. If you have both, nobody at your company can open your private sessions, write-ups, transcripts, notes, list, invoices or payments, or see what's in them.",
      "What you write in the Feedback chat is sent to an AI model from Anthropic with the conversation so far, your name, title, team and role, your company's name and focus, and what the reply needs from your company's Hearth. Your requests, in your words, are seen by your managers, the lead, the owner and your coach. Before you share something to a company's memory, its words are sent to TypeSafe, without your name or your company's, to check for private details. That includes entries the check turns back and ones you decide not to share, which the Hearth itself does not keep.",
      "Your coach can see everything in every Hearth they coach in, and can see the Hearth exactly as you see it. While they do, it is read only, the log notes when it starts and when it is stopped, and it ends by itself after two hours. You can let your own AI assistant or software use your Hearth, with a key you create or through the consent page. It sees only what you allow and acts in your name, and you can switch it off at any time.",
      "The legal basis for private coaching is our agreement with you (Article 6(1)(b)). For a seat your company gives you, it is our legitimate interest, and your company's, in providing the Hearth it chose for its people (Article 6(1)(f)), and you can object by writing to us. For the sign-in records and the log, it is our legitimate interest in keeping the Hearth secure (Article 6(1)(f)). Invoices are kept because the law requires it (Article 6(1)(c)).",
      "Vercel and Neon host the Hearth and its database in Frankfurt, in the European Union. Resend sends its email, Stripe handles invoices and card payments, Google provides sign-in with Google, and Calendar and Meet for coaching sessions, Anthropic provides the AI model, TypeSafe checks what is about to be shared, and your coach's AI assistants have their own providers. Anthropic, Google, Resend, Stripe, TypeSafe and Vercel may process information in the United States, under the EU-US Data Privacy Framework if the company is certified under it, or the European Commission's standard contractual clauses.",
      "We do not sell what's in the Hearth, use it for marketing, or use it to train AI models, and Anthropic's terms for this kind of use do not let it train its models on what we send.",
      "Once your private coaching has ended and you have no company seat, the Hearth keeps your account for 3 years in case you come back, then deletes it, or sooner if you ask. Notes of which parts you opened are kept for 13 months, and the record of the emails it sent for 24 months. Invoices are kept for as long as Portuguese tax law requires.",
    ],
    contact: { before: "For anything about your information in the Hearth, write to ", email: "support@hearth.chamainteligente.com", after: " with \"Privacy request\" in the subject." },
  },

  keep: {
    h2: "How long we keep it",
    paras: [
      "We delete saved conversations and details within 12 months. If we begin working together, information that becomes part of that relationship may be kept longer where the relationship or law requires it.",
      "In the Hearth, your account and everything in it stay while you're a member. Once your private coaching has ended and you have no company seat, we keep your account for 3 years in case you come back, then delete it, or sooner if you ask. Notes of which parts of the Hearth you opened and when you copied a prompt are kept for 13 months. The record of each email the Hearth sends (who it went to, the subject and the date, not the message) is kept for 24 months. A sign-in on a device ends 30 days after you last use it there, and its record is deleted within a day after that. What you shared to a company's memory stays there under your name after your seat ends, until you or your company ask us to remove it. When you ask us to delete something, we do it within a month, except invoices with the name, email and billing details on them, which Portuguese accounting and tax law requires us to keep for ten years. Copies held by others stay with them under their own terms: Stripe's invoice records, Resend's delivery logs and the event on your coach's calendar.",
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
