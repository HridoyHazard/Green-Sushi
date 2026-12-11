import { loadEnvFile } from "node:process";
import { DEFAULT_CONTENT } from "../src/lib/defaults";

try {
  loadEnvFile(".env.local");
} catch {
  // Environment may be supplied by the host instead.
}

// One-off: bring pre-existing documents in line with the UK-wide rebrand.
// The seed script uses $setOnInsert, so it never updates these rows.
// WARNING: this overwrites the whole SiteContent document with defaults —
// do not run it against a database whose site content has been customised
// in admin (fees, codes, hours would reset).
async function rebrand() {
  const { connectDB } = await import("../src/lib/db");
  const { MenuItem } = await import("../src/lib/models/menu-item");
  const { Testimonial } = await import("../src/lib/models/testimonial");
  const { SiteContent } = await import("../src/lib/models/site-content");

  await connectDB();

  await SiteContent.updateOne(
    { key: "main" },
    { $set: { ...DEFAULT_CONTENT } },
    { upsert: true },
  );

  await MenuItem.updateOne(
    { slug: "ipswich-roll" },
    {
      $set: {
        name: "The House Roll",
        slug: "house-roll",
        jpName: "ハウスロール",
      },
    },
  );

  // Spice levels for taste-profile filtering (seed uses $setOnInsert).
  for (const [slug, spiceLevel] of [
    ["house-roll", 1],
    ["spicy-tuna-maki", 3],
    ["aburi-salmon-set", 1],
    ["yuzu-salmon-poke", 1],
  ] as const) {
    await MenuItem.updateOne({ slug }, { $set: { spiceLevel } });
  }
  await MenuItem.updateOne(
    { slug: "yuzu-salmon-poke" },
    { $set: { dailySpecial: true } },
  );

  await Testimonial.updateOne(
    { quote: /Garden Maki was the surprise/ },
    { $set: { location: "London" } },
  );
  await Testimonial.updateOne(
    { location: "University of Suffolk" },
    { $set: { location: "University student" } },
  );
  await Testimonial.updateOne(
    { quote: /Garden Maki was the surprise/ },
    { $set: { dish: "Garden Maki" } },
  );
  await Testimonial.updateOne(
    { quote: /student bento made a study night/ },
    { $set: { dish: "Student Bento" } },
  );
  await Testimonial.updateOne(
    { quote: /Loved the House Roll/ },
    { $set: { dish: "The House Roll" } },
  );
  await Testimonial.updateOne(
    { quote: /Loved the Ipswich Roll/ },
    {
      $set: {
        location: "Manchester",
        quote:
          "Loved the House Roll. I would take a little more heat in the spicy tuna, but the rice and fish were spot on.",
      },
    },
  );

  console.log("Rebrand applied to site content, menu and pilot reviews.");
  const { default: mongoose } = await import("mongoose");
  await mongoose.disconnect();
}

rebrand().catch((error) => {
  console.error(error);
  process.exit(1);
});
