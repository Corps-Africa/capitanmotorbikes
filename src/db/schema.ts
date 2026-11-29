import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const conditionEnum = pgEnum("bike_condition", ["new", "used"]);
export const statusEnum = pgEnum("bike_status", ["available", "reserved", "sold"]);
export const enquiryTypeEnum = pgEnum("enquiry_type", ["contact", "sell", "swap"]);
export const enquiryStatusEnum = pgEnum("enquiry_status", ["new", "handled"]);

export const brands = pgTable("brands", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const bikes = pgTable(
  "bikes",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    brandId: integer("brand_id").references(() => brands.id, { onDelete: "set null" }),
    categoryId: integer("category_id").references(() => categories.id, { onDelete: "set null" }),
    model: text("model").notNull().default(""),
    year: integer("year"),
    engineCc: integer("engine_cc"),
    mileageKm: integer("mileage_km"),
    colour: text("colour").notNull().default(""),
    papers: text("papers").notNull().default(""),
    condition: conditionEnum("condition").notNull().default("used"),
    /** Price in Ghana cedis. Null shows "Call for price". */
    price: integer("price"),
    status: statusEnum("status").notNull().default("available"),
    featured: boolean("featured").notNull().default(false),
    swapAccepted: boolean("swap_accepted").notNull().default(true),
    description: text("description").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("bikes_status_idx").on(t.status), index("bikes_featured_idx").on(t.featured)],
);

export const bikeImages = pgTable(
  "bike_images",
  {
    id: serial("id").primaryKey(),
    bikeId: integer("bike_id")
      .notNull()
      .references(() => bikes.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("bike_images_bike_idx").on(t.bikeId)],
);

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull().default(""),
  body: text("body").notNull().default(""),
  coverUrl: text("cover_url"),
  published: boolean("published").notNull().default(false),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  type: enquiryTypeEnum("type").notNull(),
  name: text("name").notNull(),
  phone: text("phone").notNull().default(""),
  email: text("email").notNull().default(""),
  message: text("message").notNull().default(""),
  /** Extra form fields, e.g. bike brand/model/year for sell & swap. */
  details: jsonb("details").$type<Record<string, string>>().notNull().default({}),
  photoUrls: jsonb("photo_urls").$type<string[]>().notNull().default([]),
  status: enquiryStatusEnum("status").notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull().default(""),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
});

export const bikesRelations = relations(bikes, ({ one, many }) => ({
  brand: one(brands, { fields: [bikes.brandId], references: [brands.id] }),
  category: one(categories, { fields: [bikes.categoryId], references: [categories.id] }),
  images: many(bikeImages),
}));

export const bikeImagesRelations = relations(bikeImages, ({ one }) => ({
  bike: one(bikes, { fields: [bikeImages.bikeId], references: [bikes.id] }),
}));

export type Bike = typeof bikes.$inferSelect;
export type Brand = typeof brands.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Enquiry = typeof enquiries.$inferSelect;
