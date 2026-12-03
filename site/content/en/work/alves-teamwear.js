export default {
  slug: "alves-teamwear",
  name: "Alves Teamwear",
  tags: ["Prototype", "Ordering app", "Sportswear"],
  card: "Sports teams design their own kit and order it in the app. Behind it, the operators and the supplier keep track of every order in one place.",
  lead: "We wanted to see what an easy way to buy custom sports jerseys could look like, so we built one in about a day. It's a prototype: every screen works, but the orders and payments are simulated.",
  link: { href: "https://a-connect-teamwear.vercel.app", label: "Open the studio" },
  facts: [
    { k: "Built in", v: "About a day" },
    { k: "Garments", v: "12, all in 3D" },
    { k: "Sizes", v: "Age 4 to 5XL" },
    { k: "Status", v: "Prototype, not taking orders" },
  ],
  sections: [
    {
      h2: "What was in the way",
      body: [
        "Getting a team kit made takes a lot of back and forth. Someone picks a design from pictures. Then they chase every player in the group chat for a name, a number and a size, type it all up and send it to the supplier. Wrong sizes and misspelled names come back, and nobody really knows what the shirt looks like until the box arrives. We built this with Alves Limited Group to find out how much of that an app could do instead.",
      ],
    },
    {
      h2: "What we built",
      body: [
        "One person designs the kit and sends the squad a link. Everything after that happens in the app, including the work the supplier and the operators do behind it.",
      ],
      list: [
        "The team designs its kit on a 3D shirt it can turn and zoom into, choosing patterns and colours and adding a crest and sponsors. What's on the model is exactly what the print file shows.",
        "Each player opens the link on their phone and adds their own name, number and size.",
        "If the team already has a list in its group chat, it can paste it in. The app picks out the names, numbers and sizes and shows what still needs sorting, like two players who both want 7.",
        "The catalogue has football kits, basketball kits, tracksuits and compression wear, in sizes from age 4 to 5XL.",
        "The more players join, the less each shirt costs. Nothing would go to print until the team signs off on the final design.",
        "A supplier logs in to its own area and sees the orders waiting. For each design it can download a PDF packet with the colours, full-size panels, the roster and every player's back.",
        "The people running it have a command center where they see every order, set the catalogue and prices, and see what's owed to the supplier.",
        "It works in English and European Portuguese.",
      ],
    },
    {
      h2: "How we built it",
      body: [
        "We made our own 3D shirts, shaped from the same panels a factory sews together, so the design on screen and the print file match. Later we added basketball, training wear and compression sets.",
      ],
    },
    {
      h2: "Where it stands",
      body: [
        "It isn't hooked up to anything real yet. The payments are simulated, no supplier has signed on, and the live site tells visitors that ordering hasn't opened. We haven't connected Stripe, and we're not sure we will.",
        "It was fun to build something that could support all of this. If you'd like to take it over or be part of it, [talk to us](/agent).",
      ],
    },
  ],
};
