import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { BannerRider } from "@/components/banner-rider";
import { RidingLoader } from "@/components/riding-loader";
import { PhotoPlaceholder } from "@/components/photo-placeholder";
import { SellSwapForm } from "@/components/sell-swap-form";
import { getSettings } from "@/lib/data";
import { whatsappLink } from "@/lib/format";

export const metadata: Metadata = {
  title: "Sell or swap your motorbike",
  description: "Sell your motorbike or swap it for a better one at Capitan Motorbikes, Tamale.",
};

type SP = Record<string, string | string[] | undefined>;

const STEPS = [
  { n: "1", t: "Send your details", d: "Fill in the form or WhatsApp us photos." },
  { n: "2", t: "Get an offer", d: "We reply with a price or a swap option." },
  { n: "3", t: "Visit the shop", d: "Bring the bike to Tamale and close the deal." },
];

export default async function SellSwapPage({ searchParams }: { searchParams: Promise<SP> }) {
  const s = await getSettings();
  return (
    <>
      <section className="relative overflow-hidden bg-charcoal text-white">
        <BannerRider dark />
        <div className="container-x relative flex flex-col gap-3 py-12">
          <h1 className="anim-rise display text-5xl sm:text-6xl">Sell or swap your motorbike</h1>
          <p className="max-w-[620px] text-[17px] leading-relaxed text-[#d4d4d4]">{s.sellSwapIntro}</p>
        </div>
      </section>

      <section className="container-x pt-10">
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((st, i) => (
            <li
              key={st.n}
              className="reveal-ride flex items-start gap-3.5 border border-line p-5"
              style={{ "--d": i } as React.CSSProperties}
            >
              <span className="font-display text-4xl leading-none font-bold">{st.n}</span>
              <span className="flex flex-col gap-1">
                <span className="font-semibold">{st.t}</span>
                <span className="text-[13px] text-steel">{st.d}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="container-x grid gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Suspense fallback={<RidingLoader label="Loading form…" />}>
          <FormWithParams searchParams={searchParams} whatsapp={s.whatsapp} />
        </Suspense>
        <aside className="flex flex-col gap-4">
          <div className="relative aspect-[4/3]">
            {s.aboutImageUrl ? (
              <Image src={s.aboutImageUrl} alt="" fill sizes="320px" className="object-cover" />
            ) : (
              <PhotoPlaceholder />
            )}
          </div>
          <div className="flex flex-col gap-2.5 border border-line p-5">
            <h2 className="display text-2xl">What to bring</h2>
            <ul className="list-disc pl-5 text-sm leading-relaxed text-[#444]">
              <li>The motorbike</li>
              <li>Ownership papers</li>
              <li>Your Ghana Card or other ID</li>
            </ul>
          </div>
        </aside>
      </section>
    </>
  );
}

async function FormWithParams({
  searchParams,
  whatsapp,
}: {
  searchParams: Promise<SP>;
  whatsapp: string;
}) {
  const sp = await searchParams;
  const mode = sp.mode === "swap" ? "swap" : "sell";
  const wanted = typeof sp.want === "string" ? sp.want.slice(0, 120) : "";
  return (
    <SellSwapForm
      key={`${mode}-${wanted}`}
      initialMode={mode}
      wanted={wanted}
      whatsappHref={whatsappLink(
        whatsapp,
        mode === "swap"
          ? "Hi Capitan, I'd like to swap my motorbike. Here are the details and photos:"
          : "Hi Capitan, I'd like to sell my motorbike. Here are the details and photos:",
      )}
    />
  );
}
