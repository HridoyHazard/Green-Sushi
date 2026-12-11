export const VALUES = [
  {
    number: "01",
    title: "Made after you order",
    body: "Rice, fish and vegetables are prepped in small batches against real orders, not a fridge full of guesswork.",
  },
  {
    number: "02",
    title: "Nothing single-use plastic",
    body: "Paper, card and compostable materials only. Bamboo chopsticks, paper soy sachets, no plastic tray or lid.",
  },
  {
    number: "03",
    title: "Closer to the source",
    body: "We start with UK suppliers where possible, and keep the menu honest about what is in season.",
  },
];

export const SUSTAINABILITY_PILLARS = [
  {
    sdg: "12",
    title: "Responsible consumption",
    body: "Made-to-order prep, daily stock checks and smaller batches are how we keep waste out of the bin. Packaging is paper, card or compostable — never single-use plastic.",
  },
  {
    sdg: "13",
    title: "Climate action",
    body: "Local and UK sourcing where possible, energy-efficient refrigeration and combined delivery routes. E-bike delivery is the next step as order volume grows.",
  },
];

export const FAQS = [
  {
    question: "Where do you deliver?",
    answer:
      "We deliver locally across the UK and offer collection from points in London, Birmingham, Manchester, Leeds, Bristol and Glasgow — you choose your point at checkout and it is confirmed on your order page.",
  },
  {
    question: "When should I order?",
    answer:
      "Orders are prepared to your requested time. For same-day delivery or collection, order at least 30 minutes ahead. Larger sharing platters are best ordered the day before.",
  },
  {
    question: "How do I use the student discount?",
    answer:
      "Add your items to the basket, enter GREEN10 in the student code box at checkout and the 10% discount is taken off the food subtotal. Keep your student ID handy at collection or delivery.",
  },
  {
    question: "How do I check allergens?",
    answer:
      "Every menu card lists the allergens used in that dish, and the full allergen matrix is on our Allergens page. Our kitchen handles fish, crustaceans, molluscs, egg, soy, sesame, mustard and gluten. If you have a serious allergy, email us before ordering so we can talk it through.",
  },
  {
    question: "Is the packaging really plastic-free?",
    answer:
      "The boxes, bags, napkins, chopsticks and soy sachets are paper, card, bamboo or compostable materials. We are careful about tape and labels too. If a supplier sends something plastic, we say so and change it.",
  },
  {
    question: "Do you have vegan and gluten-free options?",
    answer:
      "Yes. Plant-based rolls are marked vegan on the menu, including Garden Maki, Tofu Inari and Cucumber & Avocado Maki. Gluten-free tamari is available on request. We are not a gluten-free kitchen, so please read the allergen information carefully.",
  },
  {
    question: "Can I pay online?",
    answer:
      "Not yet. Orders are paid on collection or delivery by card or cash. The website takes the order and sends it straight to the kitchen; no card details are stored on this site.",
  },
  {
    question: "Can I order for a group or office?",
    answer:
      "Yes. Sharing platters and group orders can be arranged through the contact form with 24 hours' notice. We will confirm availability, allergens and delivery before you pay.",
  },
];

// `span` drives the bento grid on /gallery: big = 2x2, wide = 2x1, normal = 1x1.
// The mix is deliberate - 20 cells - so it packs exactly at both 4 and 2 columns.
export const GALLERY = [
  {
    src: "/images/platter.jpg",
    alt: "A large wooden tray filled with rows of freshly made sushi rolls",
    caption: "The sharing table",
    span: "big",
  },
  {
    src: "/images/single-nigiri.jpg",
    alt: "A single salmon nigiri held between bamboo chopsticks",
    caption: "One perfect bite",
    span: "normal",
  },
  {
    src: "/images/kitchen.jpg",
    alt: "A small sushi kitchen with chefs preparing food at the counter",
    caption: "Behind the counter",
    span: "normal",
  },
  {
    src: "/images/maki-board.jpg",
    alt: "Maki rolls arranged on a dark serving board",
    caption: "Maki, made to order",
    span: "normal",
  },
  {
    src: "/images/sashimi.jpg",
    alt: "Slices of raw salmon and tuna sashimi on a slate plate",
    caption: "Cut clean",
    span: "normal",
  },
  {
    src: "/images/hero-nigiri.jpg",
    alt: "An assortment of sushi rolls with salmon, avocado and sesame",
    caption: "The house selection",
    span: "wide",
  },
  {
    src: "/images/nigiri-box.jpg",
    alt: "Nigiri and maki packed neatly into a black takeaway box",
    caption: "Boxed, not buried in plastic",
    span: "wide",
  },
  {
    src: "/images/inari.jpg",
    alt: "Golden tofu inari pockets filled with rice and sesame",
    caption: "Plant-based, properly",
    span: "normal",
  },
  {
    src: "/images/held-nigiri.jpg",
    alt: "A chef holding a piece of nigiri with chopsticks",
    caption: "The final check",
    span: "normal",
  },
  {
    src: "/images/garden-bowl.jpg",
    alt: "A colourful bowl of rice, raw salmon, avocado, edamame and pickles",
    caption: "Yuzu salmon poke",
    span: "wide",
  },
  {
    src: "/images/home-set.jpg",
    alt: "A generous sushi set laid out at home with tea and side dishes",
    caption: "Friday, sorted",
    span: "wide",
  },
  {
    src: "/images/aburi.jpg",
    alt: "Torched salmon nigiri being finished with chopsticks",
    caption: "A little fire",
    span: "wide",
  },
] as const;

export const TEAM = [
  {
    role: "Founder & operations",
    name: "The kitchen lead",
    body: "Sourcing, supplier relationships, stock and waste tracking. The person who answers the emails and counts the boxes.",
  },
  {
    role: "Head sushi chef",
    name: "The sushi bench",
    body: "Rice, knife work, daily specials and allergen discipline. Every plate leaves the bench with a final quality check.",
  },
  {
    role: "Marketing & digital",
    name: "The studio desk",
    body: "Instagram, student offers and the online menu. A part-time phase-two role, kept intentionally small.",
  },
];
