const WORDS = ["Buy", "Sell", "Swap", "New & used", "Dispatch bikes", "Farm bikes", "Tamale, Ghana"];

/** A road-like ticker strip that rolls under the hero. */
export function Marquee() {
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {WORDS.map((w) => (
        <span key={w} className="flex items-center">
          <span className="display px-6 text-xl whitespace-nowrap sm:text-2xl">{w}</span>
          <span className="rider h-6 text-white/60" aria-hidden="true" />
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee overflow-hidden border-y border-[#474747] bg-ink py-3 text-white">
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
