import Image from "next/image";
import Link from "next/link";

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Capitan Motorbikes home">
      <Image
        src={light ? "/brand/rider-light.png" : "/brand/rider-dark.png"}
        alt=""
        width={119}
        height={135}
        priority
        className={compact ? "h-9 w-auto" : "h-11 w-auto"}
      />
      <span className="flex flex-col leading-none">
        <span className={`display ${compact ? "text-2xl" : "text-[28px]"} tracking-[0.12em]`}>
          Capitan
        </span>
        <span
          className={`text-[10px] font-semibold tracking-[0.3em] ${light ? "text-[#c8c8c8]" : "text-steel"}`}
        >
          MOTORBIKES
        </span>
      </span>
    </Link>
  );
}
