"use server";

import bcrypt from "bcryptjs";
import { and, count, eq, inArray, ne } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { TAGS } from "@/lib/data";
import { slugify } from "@/lib/format";
import { SETTING_KEYS } from "@/lib/site-settings";
import { deleteImages } from "@/lib/storage";

const { bikes, bikeImages, brands, categories, enquiries, posts, settings, users } = schema;

export type ActionState = { ok?: boolean; error?: string; message?: string } | null;

function str(fd: FormData, key: string) {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim() : "";
}
function optInt(fd: FormData, key: string) {
  const v = str(fd, key).replace(/[, ]/g, "");
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
}
function optId(fd: FormData, key: string) {
  const n = optInt(fd, key);
  return n && n > 0 ? n : null;
}

async function uniqueSlug(
  table: typeof bikes | typeof posts,
  base: string,
  excludeId?: number,
): Promise<string> {
  const root = base || "item";
  let slug = root;
  for (let i = 2; i < 200; i++) {
    const rows = await getDb()
      .select({ id: table.id })
      .from(table)
      .where(excludeId ? and(eq(table.slug, slug), ne(table.id, excludeId)) : eq(table.slug, slug));
    if (rows.length === 0) return slug;
    slug = `${root}-${i}`;
  }
  return `${root}-${Date.now()}`;
}

/* ------------------------------ Bikes ----------------------------- */

const bikeSchema = z.object({
  title: z.string().min(2, "Give the bike a title, e.g. “Haojue HJ125 2021”.").max(120),
  condition: z.enum(["new", "used"]),
  status: z.enum(["available", "reserved", "sold"]),
});

export async function saveBike(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = optId(fd, "id");
  const parsed = bikeSchema.safeParse({
    title: str(fd, "title"),
    condition: str(fd, "condition") || "used",
    status: str(fd, "status") || "available",
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  let imageUrls: string[] = [];
  try {
    const raw = JSON.parse(str(fd, "images") || "[]");
    imageUrls = Array.isArray(raw) ? raw.filter((u): u is string => typeof u === "string").slice(0, 12) : [];
  } catch {
    return { error: "Photo list was invalid. Reload the page and try again." };
  }

  const year = optInt(fd, "year");
  const values = {
    title: parsed.data.title,
    condition: parsed.data.condition,
    status: parsed.data.status,
    brandId: optId(fd, "brandId"),
    categoryId: optId(fd, "categoryId"),
    model: str(fd, "model"),
    year: year && year > 1950 && year < 2100 ? year : null,
    engineCc: optInt(fd, "engineCc"),
    mileageKm: optInt(fd, "mileageKm"),
    colour: str(fd, "colour"),
    papers: str(fd, "papers"),
    price: optInt(fd, "price"),
    featured: fd.get("featured") === "on",
    swapAccepted: fd.get("swapAccepted") === "on",
    description: str(fd, "description"),
    updatedAt: new Date(),
  };

  const db = getDb();
  let bikeId = id;
  let removed: string[] = [];

  if (id) {
    const existing = await db.select({ url: bikeImages.url }).from(bikeImages).where(eq(bikeImages.bikeId, id));
    removed = existing.map((e) => e.url).filter((u) => !imageUrls.includes(u));
    const slug = await uniqueSlug(bikes, slugify(values.title), id);
    await db.update(bikes).set({ ...values, slug }).where(eq(bikes.id, id));
    await db.delete(bikeImages).where(eq(bikeImages.bikeId, id));
  } else {
    const slug = await uniqueSlug(bikes, slugify(values.title));
    const [row] = await db.insert(bikes).values({ ...values, slug }).returning({ id: bikes.id });
    bikeId = row.id;
  }

  if (imageUrls.length && bikeId) {
    await db
      .insert(bikeImages)
      .values(imageUrls.map((url, i) => ({ bikeId: bikeId!, url, sortOrder: i })));
  }
  if (removed.length) await deleteImages(removed);

  updateTag(TAGS.bikes);
  redirect(`/admin/bikes?saved=${bikeId}`);
}

export async function setBikeStatus(id: number, fd: FormData) {
  await requireAdmin();
  const status = str(fd, "status");
  if (status !== "available" && status !== "reserved" && status !== "sold") return;
  await getDb().update(bikes).set({ status, updatedAt: new Date() }).where(eq(bikes.id, id));
  updateTag(TAGS.bikes);
}

export async function toggleFeatured(id: number) {
  await requireAdmin();
  const db = getDb();
  const [b] = await db.select({ featured: bikes.featured }).from(bikes).where(eq(bikes.id, id));
  if (!b) return;
  await db.update(bikes).set({ featured: !b.featured }).where(eq(bikes.id, id));
  updateTag(TAGS.bikes);
}

export async function duplicateBike(id: number) {
  await requireAdmin();
  const db = getDb();
  const [b] = await db.select().from(bikes).where(eq(bikes.id, id));
  if (!b) return;
  const title = `${b.title} (copy)`;
  const slug = await uniqueSlug(bikes, slugify(title));
  const { id: _omit, createdAt: _c, updatedAt: _u, ...rest } = b;
  void _omit; void _c; void _u;
  const [row] = await db
    .insert(bikes)
    .values({ ...rest, title, slug, featured: false, status: "available" })
    .returning({ id: bikes.id });
  updateTag(TAGS.bikes);
  redirect(`/admin/bikes/${row.id}`);
}

export async function deleteBike(id: number) {
  await requireAdmin();
  const db = getDb();
  const imgs = await db.select({ url: bikeImages.url }).from(bikeImages).where(eq(bikeImages.bikeId, id));
  await db.delete(bikes).where(eq(bikes.id, id));
  await deleteImages(imgs.map((i) => i.url));
  updateTag(TAGS.bikes);
  redirect("/admin/bikes");
}

/* ---------------------------- Taxonomy ---------------------------- */

export async function addBrand(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = str(fd, "name");
  if (name.length < 2) return { error: "Enter a brand name." };
  const slug = slugify(name);
  const db = getDb();
  const exists = await db.select({ id: brands.id }).from(brands).where(eq(brands.slug, slug));
  if (exists.length) return { error: `“${name}” already exists.` };
  await db.insert(brands).values({ name, slug, sortOrder: optInt(fd, "sortOrder") ?? 0 });
  updateTag(TAGS.taxonomy);
  updateTag(TAGS.bikes);
  return { ok: true, message: `Added ${name}.` };
}

export async function deleteBrand(id: number) {
  await requireAdmin();
  await getDb().delete(brands).where(eq(brands.id, id));
  updateTag(TAGS.taxonomy);
  updateTag(TAGS.bikes);
}

export async function addCategory(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = str(fd, "name");
  if (name.length < 2) return { error: "Enter a category name." };
  const slug = slugify(name);
  const db = getDb();
  const exists = await db.select({ id: categories.id }).from(categories).where(eq(categories.slug, slug));
  if (exists.length) return { error: `“${name}” already exists.` };
  await db.insert(categories).values({
    name,
    slug,
    description: str(fd, "description"),
    sortOrder: optInt(fd, "sortOrder") ?? 0,
  });
  updateTag(TAGS.taxonomy);
  return { ok: true, message: `Added ${name}.` };
}

export async function deleteCategory(id: number) {
  await requireAdmin();
  await getDb().delete(categories).where(eq(categories.id, id));
  updateTag(TAGS.taxonomy);
  updateTag(TAGS.bikes);
}

/* ------------------------------ Posts ----------------------------- */

export async function savePost(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = optId(fd, "id");
  const title = str(fd, "title");
  if (title.length < 3) return { error: "Give the post a title." };
  const published = fd.get("published") === "on";
  const db = getDb();
  const coverUrl = str(fd, "coverUrl") || null;

  let previousCover: string | null = null;
  let publishedAt: Date | null = published ? new Date() : null;
  if (id) {
    const [old] = await db.select().from(posts).where(eq(posts.id, id));
    previousCover = old?.coverUrl ?? null;
    if (old?.publishedAt && published) publishedAt = old.publishedAt;
  }
  const values = {
    title,
    excerpt: str(fd, "excerpt"),
    body: str(fd, "body"),
    coverUrl,
    published,
    publishedAt,
    updatedAt: new Date(),
  };
  if (id) {
    const slug = await uniqueSlug(posts, slugify(title), id);
    await db.update(posts).set({ ...values, slug }).where(eq(posts.id, id));
  } else {
    const slug = await uniqueSlug(posts, slugify(title));
    await db.insert(posts).values({ ...values, slug });
  }
  if (previousCover && previousCover !== coverUrl) await deleteImages([previousCover]);
  updateTag(TAGS.posts);
  redirect("/admin/posts");
}

export async function deletePost(id: number) {
  await requireAdmin();
  const db = getDb();
  const [p] = await db.select({ coverUrl: posts.coverUrl }).from(posts).where(eq(posts.id, id));
  await db.delete(posts).where(eq(posts.id, id));
  if (p?.coverUrl) await deleteImages([p.coverUrl]);
  updateTag(TAGS.posts);
  redirect("/admin/posts");
}

/* ---------------------------- Enquiries --------------------------- */

export async function setEnquiryStatus(id: number, status: "new" | "handled") {
  await requireAdmin();
  await getDb().update(enquiries).set({ status }).where(eq(enquiries.id, id));
}

export async function deleteEnquiry(id: number) {
  await requireAdmin();
  const db = getDb();
  const [e] = await db.select({ photoUrls: enquiries.photoUrls }).from(enquiries).where(eq(enquiries.id, id));
  await db.delete(enquiries).where(eq(enquiries.id, id));
  if (e?.photoUrls?.length) await deleteImages(e.photoUrls);
}

/* ----------------------------- Settings --------------------------- */

export async function saveSettings(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const db = getDb();
  const rows = SETTING_KEYS.map((key) => ({ key, value: str(fd, key) }));
  const before = await db.select().from(settings).where(inArray(settings.key, ["heroImageUrl", "aboutImageUrl"]));
  for (const row of rows) {
    await db
      .insert(settings)
      .values(row)
      .onConflictDoUpdate({ target: settings.key, set: { value: row.value } });
  }
  const replaced = before
    .filter((b) => b.value && rows.find((r) => r.key === b.key)?.value !== b.value)
    .map((b) => b.value);
  if (replaced.length) await deleteImages(replaced);
  updateTag(TAGS.settings);
  return { ok: true, message: "Settings saved. The website is updated." };
}

/* ------------------------------ Users ----------------------------- */

export async function addUser(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const email = str(fd, "email").toLowerCase();
  const name = str(fd, "name");
  const password = String(fd.get("password") ?? "");
  if (!z.email().safeParse(email).success) return { error: "Enter a valid email." };
  if (password.length < 10) return { error: "Password must be at least 10 characters." };
  const db = getDb();
  const exists = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
  if (exists.length) return { error: "That email already has an account." };
  await db.insert(users).values({ email, name, passwordHash: await bcrypt.hash(password, 10) });
  return { ok: true, message: `Added ${email}. Share the password with them privately.` };
}

export async function changePassword(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const session = await requireAdmin();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  if (next.length < 10) return { error: "New password must be at least 10 characters." };
  const db = getDb();
  const [u] = await db.select().from(users).where(eq(users.id, session.userId));
  if (!u || !(await bcrypt.compare(current, u.passwordHash))) return { error: "Current password is wrong." };
  await db.update(users).set({ passwordHash: await bcrypt.hash(next, 10) }).where(eq(users.id, u.id));
  return { ok: true, message: "Password changed." };
}

export async function deleteUser(id: number) {
  const session = await requireAdmin();
  if (id === session.userId) return;
  const db = getDb();
  const [{ n }] = await db.select({ n: count() }).from(users);
  if (n <= 1) return;
  await db.delete(users).where(eq(users.id, id));
}
