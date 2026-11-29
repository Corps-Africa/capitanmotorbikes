/** Loading indicator: the rider crosses a road while content streams in. */
export function RidingLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-6">
      <div className="relative h-10 w-full max-w-[320px] overflow-hidden" aria-hidden="true">
        <span
          className="rider absolute bottom-1 h-8 text-ink"
          style={{ animation: "ride-across 1.6s linear infinite" }}
        />
        <div
          className="road-lane absolute inset-x-0 bottom-0 h-[3px]"
          style={{ backgroundImage: "repeating-linear-gradient(90deg, #1f1f1f 0 18px, transparent 18px 36px)" }}
        />
      </div>
      <span className="text-sm text-steel">{label}</span>
    </div>
  );
}
