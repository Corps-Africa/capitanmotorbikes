import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Copy, Plus, Star } from "lucide-react";
import { duplicateBike, setBikeStatus, toggleFeatured } from "@/app/actions/admin";
import { AutoSubmitSelect } from "@/components/admin/buttons";
import { PageHeader } from "@/components/admin/page-header";
import { adminBikeStats, adminListBikes } from "@/lib/admin-data";
import { formatDate, formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Bikes" };

type SP = Record<string, string | string[] | undefined>;
const TABS = ["all", "available", "reserved", "sold"] as const;

export default async function AdminBikesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "all";
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const [list, stats] = await Promise.all([adminListBikes({ status, q }), adminBikeStats()]);

  return (
    <>
      <PageHeader title="Bikes">
        <Link href="/admin/bikes/new" className="btn-dark">
          <Plus className="size-4" /> Add bike
        </Link>
      </PageHeader>

      {sp.saved && (
        <p role="status" className="mb-5 border border-ink bg-white p-3 text-sm">
          Saved. The website now shows the latest details.
        </p>
      )}

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ["Available", stats.available],
          ["Reserved", stats.reserved],
          ["Sold this month", stats.soldThisMonth],
          ["New enquiries", stats.newEnquiries],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-col gap-1 border border-line bg-white p-4">
            <span className="text-[13px] text-steel">{k}</span>
            <span className="text-[28px] font-semibold">{v}</span>
          </div>
        ))}
      </div>

      <div className="border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-3.5">
          <nav aria-label="Filter by status" className="flex flex-wrap gap-1.5">
            {TABS.map((t) => (
              <Link
                key={t}
                href={t === "all" ? "/admin/bikes" : `/admin/bikes?status=${t}`}
                aria-current={status === t ? "page" : undefined}
                className={`flex min-h-10 items-center border px-3.5 text-[13px] capitalize ${status === t ? "border-ink bg-ink text-white" : "border-[#bdbdbd] hover:border-ink"}`}
              >
                {t}
              </Link>
            ))}
          </nav>
          <form className="flex gap-2">
            {status !== "all" && <input type="hidden" name="status" value={status} />}
            <label className="sr-only" htmlFor="bike-search">
              Search bikes
            </label>
            <input id="bike-search" name="q" defaultValue={q} placeholder="Search bikes…" className="input min-h-10 w-56" />
          </form>
        </div>

        {list.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-semibold">No bikes here yet.</p>
            <Link href="/admin/bikes/new" className="btn-dark mt-4">
              <Plus className="size-4" /> Add your first bike
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs tracking-widest text-[#444] uppercase">
                  <th className="p-3 font-semibold">Photo</th>
                  <th className="p-3 font-semibold">Bike</th>
                  <th className="p-3 font-semibold">Condition</th>
                  <th className="p-3 font-semibold">Price (GH₵)</th>
                  <th className="p-3 font-semibold">Status</th>
                  <th className="p-3 font-semibold">Featured</th>
                  <th className="p-3 font-semibold">Updated</th>
                  <th className="p-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {list.map((b) => (
                  <tr key={b.id} className="border-b border-[#e6e6e6] align-middle">
                    <td className="p-3">
                      <div className="relative h-12 w-16 bg-[#ececec]">
                        {b.images[0] && (
                          <Image src={b.images[0].url} alt="" fill sizes="64px" className="object-cover" />
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      <Link href={`/admin/bikes/${b.id}`} className="font-semibold hover:underline">
                        {b.title}
                      </Link>
                      <div className="text-xs text-steel">
                        {[b.brand?.name, b.engineCc && `${b.engineCc}cc`, b.year].filter(Boolean).join(" · ")}
                      </div>
                    </td>
                    <td className="p-3 capitalize">{b.condition}</td>
                    <td className="p-3">{b.price == null ? "—" : formatNumber(b.price)}</td>
                    <td className="p-3">
                      <form action={setBikeStatus.bind(null, b.id)}>
                        <AutoSubmitSelect
                          name="status"
                          defaultValue={b.status}
                          aria-label={`Status of ${b.title}`}
                          className="min-h-9 border border-[#bdbdbd] bg-white px-2 text-[13px]"
                        >
                          <option value="available">Available</option>
                          <option value="reserved">Reserved</option>
                          <option value="sold">Sold</option>
                        </AutoSubmitSelect>
                      </form>
                    </td>
                    <td className="p-3">
                      <form action={toggleFeatured.bind(null, b.id)}>
                        <button
                          type="submit"
                          aria-pressed={b.featured}
                          aria-label={b.featured ? `Remove ${b.title} from home page` : `Feature ${b.title} on home page`}
                          className="flex size-9 items-center justify-center border border-[#bdbdbd] hover:border-ink"
                        >
                          <Star className={`size-4 ${b.featured ? "fill-ink" : ""}`} />
                        </button>
                      </form>
                    </td>
                    <td className="p-3 text-[13px] text-steel">{formatDate(b.updatedAt)}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-3 whitespace-nowrap">
                        <Link href={`/admin/bikes/${b.id}`} className="font-semibold hover:underline">
                          Edit
                        </Link>
                        <form action={duplicateBike.bind(null, b.id)}>
                          <button type="submit" className="flex items-center gap-1 text-steel hover:underline">
                            <Copy className="size-3.5" /> Duplicate
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="mt-3 text-xs text-steel">
        Sold bikes are hidden from the website but stay here for your records. ★ = shown on the home page.
      </p>
    </>
  );
}
