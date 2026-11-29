/** Decorative rider that rides into the right side of a page banner. */
export function BannerRider({ dark = false }: { dark?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute right-6 bottom-0 hidden h-[78%] md:block lg:right-[max(1.5rem,calc((100vw-1200px)/2+1.5rem))]"
    >
      <div className="anim-ride-in h-full">
        <div className="anim-idle h-full">
          <span className={`rider block h-full ${dark ? "text-white/15" : "text-ink/10"}`} />
        </div>
      </div>
    </div>
  );
}
