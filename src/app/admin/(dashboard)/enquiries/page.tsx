import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Phone } from "lucide-react";
import { deleteEnquiry, setEnquiryStatus } from "@/app/actions/admin";
import { ConfirmSubmit, SubmitButton } from "@/components/admin/buttons";
import { PageHeader } from "@/components/admin/page-header";
import { WhatsAppIcon } from "@/components/icons";
import { adminListEnquiries } from "@/lib/admin-data";
import { telLink, whatsappLink } from "@/lib/format";

export const metadata: Metadata = { title: "Enquiries" };

type SP = Record<string, string | string[] | undefined>;

const TYPE_LABEL = { contact: "Message", sell: "Sell", swap: "Swap" } as const;
const DETAIL_LABEL: Record<string, string> = {
  brand: "Brand",
  model: "Model",
  year: "Year",
  mileage: "Mileage (km)",
  condition: "Condition",
  askingPrice: "Asking price (GH₵)",
  wantedBike: "Wants in exchange",
};

export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const status = sp.status === "handled" ? "handled" : sp.status === "all" ? "all" : "new";
  const list = await adminListEnquiries(status === "all" ? undefined : status);

  return (
    <>
      <PageHeader title="Enquiries" />
      <nav aria-label="Filter" className="mb-5 flex gap-1.5">
        {(["new", "handled", "all"] as const).map((t) => (
          <Link
            key={t}
            href={`/admin/enquiries?status=${t}`}
            aria-current={status === t ? "page" : undefined}
            className={`flex min-h-10 items-center border px-3.5 text-[13px] capitalize ${status === t ? "border-ink bg-ink text-white" : "border-[#bdbdbd] bg-white hover:border-ink"}`}
          >
            {t}
          </Link>
        ))}
      </nav>

      {list.length === 0 ? (
        <p className="border border-line bg-white p-10 text-center text-steel">
          {status === "new" ? "No new enquiries. You're all caught up." : "Nothing here yet."}
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {list.map((e) => {
            const details = Object.entries(e.details ?? {}).filter(([, v]) => v);
            return (
              <li key={e.id} className="border border-line bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="badge">{TYPE_LABEL[e.type]}</span>
                      {e.status === "new" && <span className="badge-outline">New</span>}
                    </div>
                    <p className="mt-1 text-lg font-semibold">{e.name}</p>
                    <p className="text-sm text-steel">
                      {e.phone} · {e.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {e.phone && (
                      <>
                        <a href={whatsappLink(e.phone, `Hi ${e.name}, this is Capitan Motorbikes. `)} className="btn-dark">
                          <WhatsAppIcon className="size-4" /> WhatsApp
                        </a>
                        <a href={telLink(e.phone)} className="btn-outline">
                          <Phone className="size-4" /> Call
                        </a>
                      </>
                    )}
                  </div>
                </div>
                {details.length > 0 && (
                  <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    {details.map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-xs text-steel">{DETAIL_LABEL[k] ?? k}</dt>
                        <dd className="font-medium">{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {e.message && <p className="mt-4 text-sm leading-relaxed whitespace-pre-line">{e.message}</p>}
                {e.photoUrls.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {e.photoUrls.map((u, i) => (
                      <li key={u}>
                        <a href={u} target="_blank" className="relative block size-24 border border-line">
                          <Image src={u} alt={`Photo ${i + 1} from ${e.name}`} fill sizes="96px" className="object-cover" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                  <form action={setEnquiryStatus.bind(null, e.id, e.status === "new" ? "handled" : "new")}>
                    <SubmitButton className="btn-outline" pendingText="Updating…">
                      {e.status === "new" ? "Mark as handled" : "Mark as new"}
                    </SubmitButton>
                  </form>
                  <form action={deleteEnquiry.bind(null, e.id)}>
                    <ConfirmSubmit message="Delete this enquiry and its photos?">Delete</ConfirmSubmit>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
