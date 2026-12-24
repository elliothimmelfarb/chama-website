export default {
  slug: "shopintake",
  lastmod: "2026-12-24",
  ogDate: "2026-12-24",
  name: "ShopIntake",
  tags: ["Our own product", "Manufacturing"],
  card: "Customers email purchase orders, and someone types each one into the ERP. ShopIntake reads them and gets each order ready, so nobody types from the PDF. It's our own product.",
  lead: "Job shops get their orders as PDFs, and someone types every line into the shop's system by hand. ShopIntake reads the purchase order, tells you what looks wrong and hands back the order ready to load.",
  link: { href: "https://shop-intake.com", label: "Try ShopIntake" },
  facts: [
    { k: "First version", v: "Built by Claude overnight" },
    { k: "For", v: "Job shops and contract manufacturers" },
    { k: "Reads", v: "Emailed PDFs, Excel, scans and photos" },
    { k: "Works with", v: "JobBOSS², E2, ProShop, Global Shop, Excel and more" },
  ],
  sections: [
    {
      h2: "How it started",
      body: [
        "ShopIntake began as an experiment. One night before going to sleep, Elliot told Claude, the AI we build with, to build something that was ready to make money, with no limits, and went to bed.",
        "Claude went through the projects on his computer. It found the app we built for [a metal stamping shop in Toronto](/work/metal-stamping-shop) and picked out the part of it that every shop could use: getting a customer's purchase order into the shop's system. By morning that part was its own product, live on the web.",
        "We've improved it a lot since then. Today a shop can sign up and get going on its own, without ever talking to us.",
      ],
    },
    {
      h2: "What was in the way",
      body: [
        "Before anyone can cut metal, someone reads the PO and types every part number, quantity, price and due date into the work order software. That someone is often one of the most experienced people in the shop.",
        "It's slow, and a mistyped date or quantity turns into a late or wrong part. ShopIntake does that step, between the PO arriving and the order going into the shop's system.",
      ],
    },
    {
      h2: "What it does",
      body: [
        "You forward the email your customer sent, upload the PDF or take a photo of it on your phone.",
      ],
      list: [
        "It checks every line against your part list and flags a part you don't make, a price that differs from yours, or a due date inside your usual lead time.",
        "It notices when a PO isn't a new order at all, but a change to an earlier one, a cancellation or a request for a quote.",
        "It tells you whether each order is ready to build, needs a look first, or should be held, and why.",
        "It makes a traveler for every line, laid out so it reads easily on the shop floor.",
        "It plans runs across your open orders. Lines for the same part due within 30 days of each other go into one run, so you set up the machine once, not for every PO.",
        "It hands you the order as a file in the import format your ERP already accepts, or as a spreadsheet for Excel. If your system can't import files, it lists each field in the order your entry screen asks for it, with a copy button beside each one.",
      ],
    },
  ],
};
