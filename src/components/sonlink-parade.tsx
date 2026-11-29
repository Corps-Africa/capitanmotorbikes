import Image from "next/image";
import Link from "next/link";
import { whatsappLink } from "@/lib/format";
import { SONLINK_RANGE, sonlinkPhoto } from "@/lib/sonlink-range";

/**
 * A slow parade of Sonlink models riding across the page (they face right,
 * so they ride left-to-right). Hover pauses it and pops a wheelie.
 */
export function SonlinkParade({ whatsapp }: { whatsapp: string }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 gap-5 pr-5" aria-hidden={hidden || undefined}>
      {SONLINK_RANGE.map((m) => (
        <li key={m.slug} className="w-[260px] shrink-0 sm:w-[300px]">
          <a
            href={whatsappLink(whatsapp, `Hi Capitan, do you have the ${m.name} in stock? What's the price?`)}
            tabIndex={hidden ? -1 : undefined}
            className="group flex flex-col border border-line bg-white transition-colors hover:border-ink"
          >
            <span className="speed-sweep relative block aspect-[4/3] overflow-hidden">
              <Image
                src={sonlinkPhoto(m.slug)}
                alt={hidden ? "" : m.name}
                fill
                sizes="300px"
                className="wheelie object-contain p-2"
              />
            </span>
            <span className="flex items-center justify-between gap-3 border-t border-line px-4 py-3">
              <span>
                <span className="block text-[15px] font-semibold">{m.name}</span>
                <span className="block text-xs text-steel">{m.label ?? "Sonlink motorcycle"}</span>
              </span>
              <span className="shrink-0 text-xs font-semibold underline-offset-4 group-hover:underline">
                Ask price
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <section className="pt-16">
      <div className="container-x reveal mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="display relative pb-2 text-4xl sm:text-[40px]">
            The Sonlink range
            <span aria-hidden="true" className="absolute bottom-0 left-0 h-[3px] w-12 bg-ink" />
          </h2>
          <p className="mt-3 max-w-xl text-[#444]">
            Tough, affordable Sonlink motorcycles. Ask us which models are in the shop today.
          </p>
        </div>
        <Link href="/motorbikes?brand=sonlink" className="text-sm font-semibold hover:underline">
          Sonlink bikes in stock →
        </Link>
      </div>
      <div className="parade overflow-hidden py-2">
        <div className="parade-track flex w-max">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </section>
  );
}
