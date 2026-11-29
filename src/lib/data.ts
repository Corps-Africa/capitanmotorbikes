import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, asc, count, desc, eq, gte, ilike, inArray, lte, ne, or, sql, type SQL } from "drizzle-orm";
import { getDb, hasDatabase, schema } from "@/db";
import { SETTING_DEFAULTS, type SiteSettings } from "./site-settings";

const { bikes, bikeImages, brands, categories, posts, settings } = schema;

export const TAGS = {
  bikes: "bikes",
  posts: "posts",
  settings: "settings",
  taxonomy: "taxonomy",
} as const;

export const PAGE_SIZE = 12;

export type BikeCardData = {
  id: number;
  slug: string;
  title: string;
  condition: "new" | "used";
  status: "available" | "reserved" | "sold";
  price: number | null;
  engineCc: number | null;
  year: number | null;
  mileageKm: number | null;
  brandName: string | null;
  coverUrl: string | null;
};

export type BikeFilters = {
  q?: string;
  condition?: "new" | "used";
  brand?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  engine?: "small" | "125" | "150" | "big";
  sort?: "newest" | "price-asc" | "price-desc";
  page?: number;
};

async function safe<T>(label: string, fallback: T, fn: () => Promise<T>): Promise<T> {
  if (!hasDatabase()) return fallback;
  try {
    return await fn();
  } catch (err) {
    console.error(`[data] ${label} failed`, err);
    return fallback;
  }
}

const coverSql = sql<string | null>`(
  select ${bikeImages.url} from ${bikeImages}
  where ${bikeImages.bikeId} = ${bikes.id}
  order by ${bikeImages.sortOrder} asc, ${bikeImages.id} asc limit 1
)`;

const cardColumns = {
  id: bikes.id,
  slug: bikes.slug,
  title: bikes.title,
  condition: bikes.condition,
  status: bikes.status,
  price: bikes.price,
  engineCc: bikes.engineCc,
  year: bikes.year,
  mileageKm: bikes.mileageKm,
  brandName: brands.name,
  coverUrl: coverSql,
};

/* ---------------------------- Settings ---------------------------- */

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("days");
  const rows = await safe("getSettings", [] as { key: string; value: string }[], () =>
    getDb().select().from(settings),
  );
  const merged: SiteSettings = { ...SETTING_DEFAULTS };
  for (const r of rows) {
    if (r.key in merged && r.value.trim() !== "") merged[r.key as keyof SiteSettings] = r.value;
  }
  return merged;
}

/* ---------------------------- Taxonomy ---------------------------- */

export async function getBrands() {
  "use cache";
  cacheTag(TAGS.taxonomy);
  cacheLife("days");
  return safe("getBrands", [] as schema.Brand[], () =>
    getDb().select().from(brands).orderBy(asc(brands.sortOrder), asc(brands.name)),
  );
}

export async function getCategories() {
  "use cache";
  cacheTag(TAGS.taxonomy);
  cacheLife("days");
  return safe("getCategories", [] as schema.Category[], () =>
    getDb().select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.name)),
  );
}

/* ------------------------------ Bikes ----------------------------- */

export async function getFeaturedBikes(limit = 8): Promise<BikeCardData[]> {
  "use cache";
  cacheTag(TAGS.bikes);
  cacheLife("hours");
  return safe("getFeaturedBikes", [], async () => {
    const db = getDb();
    const featured = await db
      .select(cardColumns)
      .from(bikes)
      .leftJoin(brands, eq(bikes.brandId, brands.id))
      .where(and(eq(bikes.featured, true), ne(bikes.status, "sold")))
      .orderBy(desc(bikes.updatedAt))
      .limit(limit);
    if (featured.length >= 4) return featured;
    // Top up with the newest bikes so the home page never looks empty.
    const more = await db
      .select(cardColumns)
      .from(bikes)
      .leftJoin(brands, eq(bikes.brandId, brands.id))
      .where(ne(bikes.status, "sold"))
      .orderBy(desc(bikes.createdAt))
      .limit(limit);
    const seen = new Set(featured.map((b) => b.id));
    return [...featured, ...more.filter((b) => !seen.has(b.id))].slice(0, Math.max(4, featured.length));
  });
}

export async function searchBikes(filters: BikeFilters) {
  "use cache";
  cacheTag(TAGS.bikes);
  cacheLife("hours");
  return safe("searchBikes", { items: [] as BikeCardData[], total: 0 }, async () => {
    const db = getDb();
    const where: SQL[] = [ne(bikes.status, "sold")];
    if (filters.q) {
      const like = `%${filters.q}%`;
      where.push(
        or(ilike(bikes.title, like), ilike(bikes.model, like), ilike(brands.name, like)) as SQL,
      );
    }
    if (filters.condition) where.push(eq(bikes.condition, filters.condition));
    if (filters.brand) where.push(eq(brands.slug, filters.brand));
    if (filters.category) {
      const cat = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.slug, filters.category));
      where.push(inArray(bikes.categoryId, cat.length ? cat.map((c) => c.id) : [-1]));
    }
    if (filters.minPrice != null) where.push(gte(bikes.price, filters.minPrice));
    if (filters.maxPrice != null) where.push(lte(bikes.price, filters.maxPrice));
    if (filters.engine === "small") where.push(lte(bikes.engineCc, 110));
    if (filters.engine === "125") where.push(and(gte(bikes.engineCc, 111), lte(bikes.engineCc, 125)) as SQL);
    if (filters.engine === "150") where.push(and(gte(bikes.engineCc, 126), lte(bikes.engineCc, 150)) as SQL);
    if (filters.engine === "big") where.push(gte(bikes.engineCc, 151));

    const order =
      filters.sort === "price-asc"
        ? [sql`${bikes.price} asc nulls last`]
        : filters.sort === "price-desc"
          ? [sql`${bikes.price} desc nulls last`]
          : [desc(bikes.createdAt)];

    const page = Math.max(1, filters.page ?? 1);
    const cond = and(...where);
    const [items, [{ total }]] = await Promise.all([
      db
        .select(cardColumns)
        .from(bikes)
        .leftJoin(brands, eq(bikes.brandId, brands.id))
        .where(cond)
        .orderBy(...order)
        .limit(PAGE_SIZE)
        .offset((page - 1) * PAGE_SIZE),
      db
        .select({ total: count() })
        .from(bikes)
        .leftJoin(brands, eq(bikes.brandId, brands.id))
        .where(cond),
    ]);
    return { items, total };
  });
}

export async function getBikeBySlug(slug: string) {
  "use cache";
  cacheTag(TAGS.bikes);
  cacheLife("hours");
  return safe("getBikeBySlug", null, async () => {
    const bike = await getDb().query.bikes.findFirst({
      where: eq(bikes.slug, slug),
      with: {
        brand: true,
        category: true,
        images: { orderBy: [asc(bikeImages.sortOrder), asc(bikeImages.id)] },
      },
    });
    return bike ?? null;
  });
}

export async function getSimilarBikes(bikeId: number, categoryId: number | null, limit = 4) {
  "use cache";
  cacheTag(TAGS.bikes);
  cacheLife("hours");
  return safe("getSimilarBikes", [] as BikeCardData[], async () => {
    const where = [ne(bikes.id, bikeId), ne(bikes.status, "sold")];
    if (categoryId) where.push(eq(bikes.categoryId, categoryId));
    return getDb()
      .select(cardColumns)
      .from(bikes)
      .leftJoin(brands, eq(bikes.brandId, brands.id))
      .where(and(...where))
      .orderBy(desc(bikes.createdAt))
      .limit(limit);
  });
}

export async function getAllBikeSlugs() {
  "use cache";
  cacheTag(TAGS.bikes);
  cacheLife("hours");
  return safe("getAllBikeSlugs", [] as { slug: string; updatedAt: Date }[], () =>
    getDb()
      .select({ slug: bikes.slug, updatedAt: bikes.updatedAt })
      .from(bikes)
      .where(ne(bikes.status, "sold")),
  );
}

/* ------------------------------ Posts ----------------------------- */

export async function getPublishedPosts(limit = 50) {
  "use cache";
  cacheTag(TAGS.posts);
  cacheLife("hours");
  return safe("getPublishedPosts", [] as schema.Post[], () =>
    getDb()
      .select()
      .from(posts)
      .where(eq(posts.published, true))
      .orderBy(desc(posts.publishedAt))
      .limit(limit),
  );
}

export async function getPostBySlug(slug: string) {
  "use cache";
  cacheTag(TAGS.posts);
  cacheLife("hours");
  return safe("getPostBySlug", null, async () => {
    const [post] = await getDb()
      .select()
      .from(posts)
      .where(and(eq(posts.slug, slug), eq(posts.published, true)));
    return post ?? null;
  });
}

export async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
