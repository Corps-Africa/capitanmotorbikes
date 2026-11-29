import Image from "next/image";

export function PhotoPlaceholder({ dark = false, label }: { dark?: boolean; label?: string }) {
  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-2 ${dark ? "bg-graphite" : "bg-[#ececec]"}`}
    >
      <Image
        src={dark ? "/brand/rider-light.png" : "/brand/rider-dark.png"}
        alt=""
        width={119}
        height={135}
        className="h-1/3 max-h-24 w-auto opacity-25"
      />
      {label && <span className={`text-xs ${dark ? "text-[#bdbdbd]" : "text-steel"}`}>{label}</span>}
    </div>
  );
}
