import "server-only";
import { and, asc, count, desc, eq, gte, ilike, or, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireAdmin } from "./auth";
import { SETTING_DEFAULTS, type SiteSettings } from "./site-settings";

const { bikes, bikeImages, brands, categories, enquiries, posts, settings, users } = schema;

// Every function re-checks the session: these are only for admin screens.

export async function adminListBikes(opts: { status?: string; q?: string }) {
  await requireAdmin();
  const where: SQL[] = [];
  if (opts.status === "available" || opts.status === "reserved" || opts.status === "sold") {
    where.push(eq(bikes.status, opts.status));
  }
  if (opts.q) {
    const like = `%${opts.q}%`;
    where.push(or(ilike(bikes.title, like), ilike(bikes.model, like)) as SQL);
  }
  return getDb().query.bikes.findMany({
    where: where.length ? and(...where) : undefined,
    orderBy: [desc(bikes.updatedAt)],
    with: {
      brand: true,
      images: { orderBy: [asc(bikeImages.sortOrder)], limit: 1 },
    },
  });
}

export async function adminBikeStats() {
  await requireAdmin();
  const db = getDb();
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);
  const [byStatus, [soldMonth], [newEnq]] = await Promise.all([
    db.select({ status: bikes.status, n: count() }).from(bikes).groupBy(bikes.status),
    db
      .select({ n: count() })
      .from(bikes)
      .where(and(eq(bikes.status, "sold"), gte(bikes.updatedAt, monthStart))),
    db.select({ n: count() }).from(enquiries).where(eq(enquiries.status, "new")),
  ]);
  const get = (s: string) => byStatus.find((r) => r.status === s)?.n ?? 0;
  return {
    available: get("available"),
    reserved: get("reserved"),
    soldThisMonth: soldMonth?.n ?? 0,
    newEnquiries: newEnq?.n ?? 0,
  };
}

export async function adminGetBike(id: number) {
  await requireAdmin();
  return getDb().query.bikes.findFirst({
    where: eq(bikes.id, id),
    with: { images: { orderBy: [asc(bikeImages.sortOrder), asc(bikeImages.id)] } },
  });
}

export async function adminTaxonomy() {
  await requireAdmin();
  const db = getDb();
  const [b, c] = await Promise.all([
    db.select().from(brands).orderBy(asc(brands.sortOrder), asc(brands.name)),
    db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.name)),
  ]);
  return { brands: b, categories: c };
}

export async function adminListEnquiries(status?: string) {
  await requireAdmin();
  const where = status === "new" || status === "handled" ? eq(enquiries.status, status) : undefined;
  return getDb().select().from(enquiries).where(where).orderBy(desc(enquiries.createdAt)).limit(200);
}

export async function adminNewEnquiryCount() {
  await requireAdmin();
  const [r] = await getDb().select({ n: count() }).from(enquiries).where(eq(enquiries.status, "new"));
  return r?.n ?? 0;
}

export async function adminListPosts() {
  await requireAdmin();
  return getDb().select().from(posts).orderBy(desc(posts.updatedAt));
}

export async function adminGetPost(id: number) {
  await requireAdmin();
  const [p] = await getDb().select().from(posts).where(eq(posts.id, id));
  return p ?? null;
}

export async function adminGetSettings(): Promise<SiteSettings> {
  await requireAdmin();
  const rows = await getDb().select().from(settings);
  const merged: SiteSettings = { ...SETTING_DEFAULTS };
  for (const r of rows) if (r.key in merged) merged[r.key as keyof SiteSettings] = r.value;
  return merged;
}

export async function adminListUsers() {
  await requireAdmin();
  return getDb()
    .select({ id: users.id, email: users.email, name: users.name, createdAt: users.createdAt })
    .from(users)
    .orderBy(asc(users.createdAt));
}
