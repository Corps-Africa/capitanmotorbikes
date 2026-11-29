/**
 * One-time setup: creates the first admin account (from ADMIN_EMAIL /
 * ADMIN_PASSWORD) plus starter categories and brands. Safe to run again.
 *
 *   npm run db:seed
 */
import { config } from "dotenv";
import bcrypt from "bcryptjs";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/db/schema";

config({ path: ".env.local" });
config();

const CATEGORIES = [
  { name: "Dispatch & business", description: "Built for daily work", sortOrder: 1 },
  { name: "Farm & rough roads", description: "Tough and durable", sortOrder: 2 },
  { name: "Everyday commuter", description: "Easy on fuel", sortOrder: 3 },
  { name: "Scooters", description: "Light and simple", sortOrder: 4 },
  { name: "Tricycles", description: "Carry more goods", sortOrder: 5 },
  { name: "Electric bikes", description: "No fuel needed", sortOrder: 6 },
];

// Sonlink, Haojin, Royal, Golden Horse and Motorking appear on Capitan's flyer and photos.
const BRANDS = [
  "Sonlink",
  "Haojin",
  "Royal",
  "Golden Horse",
  "Motorking",
  "Haojue",
  "Honda",
  "Yamaha",
  "Suzuki",
  "Bajaj",
  "TVS",
  "Apsonic",
];

function slugify(s: string) {
  return s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function main() {
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url) throw new Error("Set DATABASE_URL first (see .env.example).");
  const client = postgres(url, { max: 1, onnotice: () => {} });
  const db = drizzle(client, { schema });

  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    if (password.length < 10) throw new Error("ADMIN_PASSWORD must be at least 10 characters.");
    const inserted = await db
      .insert(schema.users)
      .values({
        email,
        name: process.env.ADMIN_NAME ?? "",
        passwordHash: await bcrypt.hash(password, 10),
      })
      .onConflictDoNothing({ target: schema.users.email })
      .returning({ id: schema.users.id });
    console.log(inserted.length ? `Created admin ${email}` : `Admin ${email} already exists`);
  } else {
    console.log("ADMIN_EMAIL / ADMIN_PASSWORD not set, skipping admin account.");
  }

  await db
    .insert(schema.categories)
    .values(CATEGORIES.map((c) => ({ ...c, slug: slugify(c.name) })))
    .onConflictDoNothing({ target: schema.categories.slug });
  await db
    .insert(schema.brands)
    .values(BRANDS.map((name, i) => ({ name, slug: slugify(name), sortOrder: i })))
    .onConflictDoNothing({ target: schema.brands.slug });
  console.log("Starter categories and brands are in place.");

  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
