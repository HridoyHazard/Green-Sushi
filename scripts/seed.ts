import { loadEnvFile } from "node:process";
import bcrypt from "bcryptjs";
import { DEFAULT_CONTENT } from "../src/lib/defaults";

try {
  loadEnvFile(".env.local");
} catch {
  // Environment may be supplied by the host instead.
}

async function seed() {
  const { connectDB } = await import("../src/lib/db");
  const { User } = await import("../src/lib/models/user");
  const { MenuItem } = await import("../src/lib/models/menu-item");
  const { Testimonial } = await import("../src/lib/models/testimonial");
  const { SiteContent } = await import("../src/lib/models/site-content");

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "Green Sushi Admin";

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set to seed the admin.");
  }
  if (password.length < 10) {
    throw new Error("ADMIN_PASSWORD must be at least 10 characters.");
  }

  await connectDB();
  await Promise.all([
    User.init(),
    MenuItem.init(),
    Testimonial.init(),
    SiteContent.init(),
  ]);

  const passwordHash = await bcrypt.hash(password, 12);
  await User.updateOne(
    { email },
    { $setOnInsert: { name, email, passwordHash, role: "admin" } },
    { upsert: true },
  );

  await SiteContent.updateOne(
    { key: "main" },
    { $setOnInsert: { key: "main", ...DEFAULT_CONTENT } },
    { upsert: true },
  );

  if (process.env.SEED_DEMO_DATA !== "false") {
    const menu = [
      {
        name: "The House Roll",
        slug: "house-roll",
        jpName: "ハウスロール",
        description:
          "Salmon, avocado and cucumber rolled to order, finished with toasted sesame and a little yuzu mayo.",
        price: 1150,
        image: "/images/salmon-roll.jpg",
        category: "signature-rolls",
        dietary: ["raw-fish"],
        allergens: ["Fish", "Eggs", "Soy", "Sesame"],
        featured: true,
        available: true,
        spiceLevel: 1,
        sortOrder: 10,
      },
      {
        name: "Spicy Tuna Maki",
        slug: "spicy-tuna-maki",
        jpName: "スパイシーツナ巻き",
        description:
          "Chopped tuna with chilli and spring onion, wrapped in nori and rice. Heat, not fire.",
        price: 1050,
        image: "/images/maki-board.jpg",
        category: "signature-rolls",
        dietary: ["raw-fish"],
        allergens: ["Fish", "Soy", "Sesame"],
        featured: false,
        available: true,
        spiceLevel: 3,
        sortOrder: 20,
      },
      {
        name: "Hand Roll Trio",
        slug: "hand-roll-trio",
        jpName: "手巻き三種",
        description:
          "Three crisp nori cones: salmon and avocado, cucumber and sesame, and torched salmon.",
        price: 950,
        image: "/images/hand-roll.jpg",
        category: "signature-rolls",
        dietary: ["raw-fish"],
        allergens: ["Fish", "Soy", "Sesame"],
        featured: false,
        available: true,
        sortOrder: 30,
      },
      {
        name: "Garden Maki",
        slug: "garden-maki",
        jpName: "ガーデン巻き",
        description:
          "Avocado, cucumber, pickled carrot, shiso and crispy onion. The plant-based roll that earns its place.",
        price: 900,
        image: "/images/sushi-board.jpg",
        category: "plant-based",
        dietary: ["vegan", "vegetarian"],
        allergens: ["Cereals containing gluten", "Soy", "Sesame"],
        featured: true,
        available: true,
        sortOrder: 40,
      },
      {
        name: "Tofu Inari",
        slug: "tofu-inari",
        jpName: "いなり寿司",
        description:
          "Two seasoned tofu pockets filled with sushi rice, toasted sesame and pickled ginger.",
        price: 750,
        image: "/images/inari.jpg",
        category: "plant-based",
        dietary: ["vegan", "vegetarian"],
        allergens: ["Soy", "Sesame"],
        featured: false,
        available: true,
        sortOrder: 50,
      },
      {
        name: "Cucumber & Avocado Maki",
        slug: "cucumber-avocado-maki",
        jpName: "きゅうりとアボカド巻き",
        description:
          "Six clean, crisp pieces with gluten-free tamari on request. A quiet favourite.",
        price: 650,
        image: "/images/sushi-tray.jpg",
        category: "plant-based",
        dietary: ["vegan", "vegetarian", "gluten-free"],
        allergens: ["Sesame"],
        featured: false,
        available: true,
        sortOrder: 60,
      },
      {
        name: "Salmon Nigiri",
        slug: "salmon-nigiri",
        jpName: "サーモン握り",
        description:
          "Four pieces of hand-pressed rice topped with fresh salmon. Simple, precise, made to order.",
        price: 950,
        image: "/images/nigiri-close.jpg",
        category: "nigiri-sashimi",
        dietary: ["raw-fish"],
        allergens: ["Fish", "Soy"],
        featured: false,
        available: true,
        sortOrder: 70,
      },
      {
        name: "Aburi Salmon Set",
        slug: "aburi-salmon-set",
        jpName: "炙りサーモン",
        description:
          "Six pieces kissed with a torch, finished with yuzu kosho and sesame. Light smoke, soft centre.",
        price: 1350,
        image: "/images/aburi.jpg",
        category: "nigiri-sashimi",
        dietary: ["raw-fish"],
        allergens: ["Fish", "Soy", "Sesame"],
        featured: false,
        available: true,
        spiceLevel: 1,
        sortOrder: 80,
      },
      {
        name: "Sashimi Selection",
        slug: "sashimi-selection",
        jpName: "刺身盛り合わせ",
        description:
          "Ten slices of salmon, tuna and seabass, cut to order with wasabi and gluten-free tamari.",
        price: 1450,
        image: "/images/sashimi.jpg",
        category: "nigiri-sashimi",
        dietary: ["raw-fish", "gluten-free"],
        allergens: ["Fish", "Soy"],
        featured: false,
        available: true,
        sortOrder: 90,
      },
      {
        name: "Nigiri Box",
        slug: "nigiri-box",
        jpName: "握り寿司ボックス",
        description:
          "Eight pieces chosen by the kitchen: salmon, tuna, seabass and one daily special.",
        price: 1250,
        image: "/images/nigiri-box.jpg",
        category: "nigiri-sashimi",
        dietary: ["raw-fish"],
        allergens: ["Fish", "Crustaceans", "Molluscs", "Soy", "Sesame"],
        featured: true,
        available: true,
        sortOrder: 100,
      },
      {
        name: "Yuzu Salmon Poke",
        slug: "yuzu-salmon-poke",
        jpName: "ゆずサーモンポケ",
        description:
          "Salmon, sushi rice, edamame, cucumber and pickles with a bright yuzu dressing.",
        price: 1300,
        image: "/images/garden-bowl.jpg",
        category: "sides",
        dietary: ["raw-fish"],
        allergens: ["Fish", "Soy", "Sesame"],
        featured: false,
        available: true,
        spiceLevel: 1,
        dailySpecial: true,
        sortOrder: 110,
      },
      {
        name: "Miso Salmon Rice Bowl",
        slug: "miso-salmon-rice-bowl",
        jpName: "味噌サーモン丼",
        description:
          "Cooked salmon with a white miso glaze, steamed rice, greens and quick pickles. Warm and grounding.",
        price: 1250,
        image: "/images/salmon-plate.jpg",
        category: "sides",
        dietary: [],
        allergens: ["Fish", "Soy", "Sesame"],
        featured: false,
        available: true,
        sortOrder: 120,
      },
      {
        name: "Student Bento",
        slug: "student-bento",
        jpName: "学生弁当",
        description:
          "Twelve pieces, edamame and pickled ginger. Show your student code for another 10% off.",
        price: 1200,
        image: "/images/home-set.jpg",
        category: "bundles",
        dietary: ["raw-fish"],
        allergens: [
          "Cereals containing gluten",
          "Fish",
          "Crustaceans",
          "Molluscs",
          "Soy",
          "Sesame",
        ],
        featured: true,
        available: true,
        sortOrder: 130,
      },
      {
        name: "Sharing Platter",
        slug: "sharing-platter",
        jpName: "シェアリングプレート",
        description:
          "Twenty-four pieces from across the menu for two or three. A generous table, without the plastic.",
        price: 2400,
        image: "/images/platter.jpg",
        category: "bundles",
        dietary: ["raw-fish"],
        allergens: [
          "Cereals containing gluten",
          "Fish",
          "Crustaceans",
          "Molluscs",
          "Soy",
          "Sesame",
        ],
        featured: false,
        available: true,
        sortOrder: 140,
      },
      {
        name: "The London Roll",
        slug: "london-roll",
        jpName: "",
        description:
          "Smoked salmon, avocado and cucumber with a little yuzu mayo — the London point's own roll, only collected in London.",
        price: 1250,
        image: "/images/salmon-roll.jpg",
        category: "signature-rolls",
        dietary: ["raw-fish"],
        allergens: ["Fish", "Eggs", "Soy", "Sesame"],
        featured: false,
        available: true,
        spiceLevel: 1,
        collectionPointId: "london",
        sortOrder: 150,
      },
      {
        name: "The Birmingham Roll",
        slug: "birmingham-roll",
        jpName: "",
        description:
          "Tuna, spring onion and a measured chilli kick, made only for collection at the Birmingham point.",
        price: 1150,
        image: "/images/maki-board.jpg",
        category: "signature-rolls",
        dietary: ["raw-fish"],
        allergens: ["Fish", "Soy", "Sesame"],
        featured: false,
        available: true,
        spiceLevel: 2,
        collectionPointId: "birmingham",
        sortOrder: 160,
      },
      {
        name: "The Manchester Roll",
        slug: "manchester-roll",
        jpName: "",
        description:
          "Salmon, avocado and crispy onion with spicy mayo — the Manchester point's own roll, only collected in Manchester.",
        price: 1200,
        image: "/images/hand-roll.jpg",
        category: "signature-rolls",
        dietary: ["raw-fish"],
        allergens: ["Fish", "Eggs", "Soy", "Sesame"],
        featured: false,
        available: true,
        spiceLevel: 2,
        collectionPointId: "manchester",
        sortOrder: 170,
      },
      {
        name: "The Leeds Roll",
        slug: "leeds-roll",
        jpName: "",
        description:
          "Torched salmon, pickled cucumber and sesame — the Leeds point's own roll, only collected in Leeds.",
        price: 1250,
        image: "/images/nigiri-close.jpg",
        category: "signature-rolls",
        dietary: ["raw-fish"],
        allergens: ["Fish", "Soy", "Sesame"],
        featured: false,
        available: true,
        spiceLevel: 1,
        collectionPointId: "leeds",
        sortOrder: 180,
      },
      {
        name: "The Bristol Roll",
        slug: "bristol-roll",
        jpName: "",
        description:
          "Seabass, avocado and shiso, cut clean and packed plastic-free — only collected at the Bristol point.",
        price: 1150,
        image: "/images/sushi-board.jpg",
        category: "signature-rolls",
        dietary: ["raw-fish"],
        allergens: ["Fish", "Soy", "Sesame"],
        featured: false,
        available: true,
        spiceLevel: 0,
        collectionPointId: "bristol",
        sortOrder: 190,
      },
      {
        name: "The Glasgow Roll",
        slug: "glasgow-roll",
        jpName: "",
        description:
          "Salmon, cucumber and a yuzu-kosho whisper of heat — the Glasgow point's own roll, only collected in Glasgow.",
        price: 1200,
        image: "/images/sashimi.jpg",
        category: "signature-rolls",
        dietary: ["raw-fish"],
        allergens: ["Fish", "Soy", "Sesame"],
        featured: false,
        available: true,
        spiceLevel: 1,
        collectionPointId: "glasgow",
        sortOrder: 200,
      },
    ] as const;

    for (const item of menu) {
      await MenuItem.updateOne(
        { slug: item.slug },
        { $setOnInsert: item },
        { upsert: true },
      );
    }

    const testimonials = [
      {
        name: "Pilot tasting guest",
        location: "London",
        dish: "Garden Maki",
        rating: 5,
        quote:
          "The Garden Maki was the surprise — crisp, fresh and not an afterthought to the fish. The box came home without a scrap of plastic.",
        approved: true,
        featured: true,
        pilot: true,
      },
      {
        name: "Pilot tasting guest",
        location: "University student",
        dish: "Student Bento",
        rating: 5,
        quote:
          "The student bento made a study night feel like a treat. Generous, genuinely fresh, and the allergen notes made choosing easy.",
        approved: true,
        featured: false,
        pilot: true,
      },
      {
        name: "Pilot tasting guest",
        location: "Manchester",
        dish: "The House Roll",
        rating: 4,
        quote:
          "Loved the House Roll. I would take a little more heat in the spicy tuna, but the rice and fish were spot on.",
        approved: true,
        featured: false,
        pilot: true,
      },
    ];

    for (const testimonial of testimonials) {
      await Testimonial.updateOne(
        { name: testimonial.name, quote: testimonial.quote },
        { $setOnInsert: testimonial },
        { upsert: true },
      );
    }

    console.log(`Seeded ${menu.length} menu items and ${testimonials.length} pilot reviews.`);
  } else {
    console.log("Skipped demo data (SEED_DEMO_DATA=false).");
  }

  console.log(`Admin account ready: ${email}`);
  const { default: mongoose } = await import("mongoose");
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
