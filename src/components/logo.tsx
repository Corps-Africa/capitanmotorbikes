import Link from "next/link";

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="Capitan Motorbikes home">
      <span
        aria-hidden="true"
        className={`rider ${compact ? "h-9" : "h-11"} ${light ? "text-white" : "text-charcoal"} transition-transform duration-300 group-hover:-translate-x-1 group-hover:-rotate-3`}
      />
      <span className="flex flex-col leading-none">
        <span className={`display ${compact ? "text-2xl" : "text-[28px]"} tracking-[0.12em]`}>Capitan</span>
        <span className={`text-[10px] font-semibold tracking-[0.3em] ${light ? "text-[#c8c8c8]" : "text-steel"}`}>
          MOTORBIKES
        </span>
      </span>
    </Link>
  );
}
