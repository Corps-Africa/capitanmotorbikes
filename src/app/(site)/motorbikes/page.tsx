import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SlidersHorizontal } from "lucide-react";
import { BannerRider } from "@/components/banner-rider";
import { RidingLoader } from "@/components/riding-loader";
import { BikeCard } from "@/components/bike-card";
import {
  PAGE_SIZE,
  getBrands,
  getCategories,
  getSettings,
  searchBikes,
  type BikeFilters,
} from "@/lib/data";
import { whatsappLink } from "@/lib/format";

export const metadata: Metadata = {
  title: "Motorbikes for sale",
  description: "Browse new and used motorbikes for sale at Capitan Motorbikes in Tamale, Ghana.",
};

type SP = Record<string, string | string[] | undefined>;

const ENGINES = [
  { value: "small", label: "Up to 110cc" },
  { value: "125", label: "111 – 125cc" },
  { value: "150", label: "126 – 150cc" },
  { value: "big", label: "Over 150cc" },
] as const;

function one(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
}
function num(v: string | string[] | undefined) {
  const n = Number(one(v));
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : undefined;
}

function parseFilters(sp: SP): BikeFilters {
  const condition = one(sp.condition);
  const engine = one(sp.engine);
  const sort = one(sp.sort);
  return {
    q: one(sp.q)?.slice(0, 60),
    condition: condition === "new" || condition === "used" ? condition : undefined,
    brand: one(sp.brand),
    category: one(sp.category),
    minPrice: num(sp.min),
    maxPrice: num(sp.max),
    engine: ENGINES.some((e) => e.value === engine) ? (engine as BikeFilters["engine"]) : undefined,
    sort: sort === "price-asc" || sort === "price-desc" ? sort : "newest",
    page: num(sp.page) ?? 1,
  };
}

export default function MotorbikesPage({ searchParams }: { searchParams: Promise<SP> }) {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-mist">
        <BannerRider />
        <div className="container-x relative flex flex-col gap-2 py-9">
          <nav aria-label="Breadcrumb" className="text-[13px] text-steel">
            <Link href="/" className="hover:underline">
              Home
            </Link>{" "}
            / Motorbikes
          </nav>
          <h1 className="display text-5xl sm:text-[56px]">Motorbikes for sale</h1>
          <p className="text-[#444]">New and used bikes, ready to ride from Tamale.</p>
        </div>
      </section>
      <Suspense fallback={<CatalogueSkeleton />}>
        <Catalogue searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Catalogue({ searchParams }: { searchParams: Promise<SP> }) {
  const filters = parseFilters(await searchParams);
  const [{ items, total }, brands, categories, s] = await Promise.all([
    searchBikes(filters),
    getBrands(),
    getCategories(),
    getSettings(),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(filters.page ?? 1, pages);

  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    if (filters.q) params.set("q", filters.q);
    if (filters.condition) params.set("condition", filters.condition);
    if (filters.brand) params.set("brand", filters.brand);
    if (filters.category) params.set("category", filters.category);
    if (filters.minPrice) params.set("min", String(filters.minPrice));
    if (filters.maxPrice) params.set("max", String(filters.maxPrice));
    if (filters.engine) params.set("engine", filters.engine);
    if (filters.sort && filters.sort !== "newest") params.set("sort", filters.sort);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/motorbikes?${qs}` : "/motorbikes";
  };

  const activeCount = [
    filters.q,
    filters.condition,
    filters.brand,
    filters.category,
    filters.minPrice,
    filters.maxPrice,
    filters.engine,
  ].filter(Boolean).length;

  const filterForm = (
    <form action="/motorbikes" className="flex flex-col gap-6">
      <div className="field">
        <label htmlFor="q" className="text-xs font-semibold tracking-widest text-[#444] uppercase">
          Search
        </label>
        <input id="q" name="q" type="search" defaultValue={filters.q} placeholder="Brand or model" className="input" />
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-xs font-semibold tracking-widest text-[#444] uppercase">Condition</legend>
        <div className="flex gap-2">
          {[
            { v: "", l: "All" },
            { v: "new", l: "New" },
            { v: "used", l: "Used" },
          ].map((o) => (
            <label key={o.v} className="cursor-pointer">
              <input
                type="radio"
                name="condition"
                value={o.v}
                defaultChecked={(filters.condition ?? "") === o.v}
                className="peer sr-only"
              />
              <span className="flex min-h-10 items-center border border-[#bdbdbd] px-4 text-sm peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-ink">
                {o.l}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {categories.length > 0 && (
        <div className="field">
          <label htmlFor="category" className="text-xs font-semibold tracking-widest text-[#444] uppercase">
            Category
          </label>
          <select id="category" name="category" defaultValue={filters.category ?? ""} className="input">
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}
      {brands.length > 0 && (
        <div className="field">
          <label htmlFor="brand" className="text-xs font-semibold tracking-widest text-[#444] uppercase">
            Brand
          </label>
          <select id="brand" name="brand" defaultValue={filters.brand ?? ""} className="input">
            <option value="">All brands</option>
            {brands.map((b) => (
              <option key={b.id} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <fieldset>
        <legend className="mb-2 text-xs font-semibold tracking-widest text-[#444] uppercase">Price (GH₵)</legend>
        <div className="flex gap-2">
          <label className="field flex-1 text-xs text-steel">
            Min
            <input name="min" type="number" min={0} inputMode="numeric" defaultValue={filters.minPrice} placeholder="0" className="input" />
          </label>
          <label className="field flex-1 text-xs text-steel">
            Max
            <input name="max" type="number" min={0} inputMode="numeric" defaultValue={filters.maxPrice} placeholder="Any" className="input" />
          </label>
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor="engine" className="text-xs font-semibold tracking-widest text-[#444] uppercase">
          Engine size
        </label>
        <select id="engine" name="engine" defaultValue={filters.engine ?? ""} className="input">
          <option value="">Any engine size</option>
          {ENGINES.map((e) => (
            <option key={e.value} value={e.value}>
              {e.label}
            </option>
          ))}
        </select>
      </div>
      {filters.sort && filters.sort !== "newest" && <input type="hidden" name="sort" value={filters.sort} />}
      <div className="flex gap-2">
        <button type="submit" className="btn-dark flex-1">
          Apply filters
        </button>
        <Link href="/motorbikes" className="btn-outline">
          Clear
        </Link>
      </div>
    </form>
  );

  return (
    <div className="container-x flex flex-col gap-8 py-8 lg:flex-row lg:items-start">
      <aside aria-label="Filters" className="lg:w-[260px] lg:shrink-0">
        <details className="border border-line lg:hidden" open={false}>
          <summary className="flex min-h-12 cursor-pointer items-center gap-2 px-4 font-semibold">
            <SlidersHorizontal className="size-4" /> Filters
            {activeCount > 0 && <span className="badge ml-1">{activeCount}</span>}
          </summary>
          <div className="border-t border-line p-4">{filterForm}</div>
        </details>
        <div className="hidden border border-line p-5 lg:block">{filterForm}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#444]">
            {total} {total === 1 ? "bike" : "bikes"} found
          </p>
          <nav aria-label="Sort" className="flex flex-wrap gap-1.5 text-sm">
            {[
              { v: "newest", l: "Newest" },
              { v: "price-asc", l: "Price ↑" },
              { v: "price-desc", l: "Price ↓" },
            ].map((o) => {
              const active = (filters.sort ?? "newest") === o.v;
              const href = (() => {
                const u = new URL(pageHref(1), "http://x");
                if (o.v === "newest") u.searchParams.delete("sort");
                else u.searchParams.set("sort", o.v);
                return u.pathname + u.search;
              })();
              return (
                <Link
                  key={o.v}
                  href={href}
                  aria-current={active ? "true" : undefined}
                  className={`flex min-h-10 items-center border px-3 ${active ? "border-ink bg-ink text-white" : "border-[#bdbdbd] hover:border-ink"}`}
                >
                  {o.l}
                </Link>
              );
            })}
          </nav>
        </div>

        {items.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((b, i) => (
              <div key={b.id} className="reveal-ride flex [&>article]:w-full" style={{ "--d": i % 3 } as React.CSSProperties}>
                <BikeCard bike={b} whatsapp={s.whatsapp} />
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-[#9e9e9e] p-10 text-center">
            <p className="font-semibold">No bikes match those filters.</p>
            <Link href="/motorbikes" className="mt-2 inline-block text-sm underline">
              Clear filters
            </Link>
          </div>
        )}

        {pages > 1 && (
          <nav aria-label="Pages" className="flex flex-wrap justify-center gap-2 pt-3">
            {page > 1 && (
              <Link href={pageHref(page - 1)} className="flex min-h-11 items-center border border-[#bdbdbd] px-4">
                ← Prev
              </Link>
            )}
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={pageHref(p)}
                aria-current={p === page ? "page" : undefined}
                className={`flex size-11 items-center justify-center border ${p === page ? "border-ink bg-ink text-white" : "border-[#bdbdbd]"}`}
              >
                {p}
              </Link>
            ))}
            {page < pages && (
              <Link href={pageHref(page + 1)} className="flex min-h-11 items-center border border-[#bdbdbd] px-4">
                Next →
              </Link>
            )}
          </nav>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border border-dashed border-[#9e9e9e] p-5">
          <span className="font-semibold">Can&apos;t find the bike you want? Tell us and we&apos;ll look for it.</span>
          <a
            href={whatsappLink(s.whatsapp, "Hi Capitan, I'm looking for a motorbike: ")}
            className="btn-dark"
          >
            Ask on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

function CatalogueSkeleton() {
  return (
    <div className="container-x flex flex-col gap-4 py-8" aria-busy="true">
      <RidingLoader label="Loading bikes…" />
      <div className="flex flex-col gap-8 lg:flex-row">
      <div className="hidden h-[520px] w-[260px] shrink-0 animate-pulse bg-mist lg:block" />
      <div className="grid flex-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-[380px] animate-pulse bg-mist" />
        ))}
      </div>
      </div>
    </div>
  );
}
