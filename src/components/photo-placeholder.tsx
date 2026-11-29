export function PhotoPlaceholder({ dark = false, label }: { dark?: boolean; label?: string }) {
  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-2 ${dark ? "bg-graphite" : "bg-[#ececec]"}`}
    >
      <span aria-hidden="true" className={`rider h-1/3 max-h-24 ${dark ? "text-white/25" : "text-ink/20"}`} />
      {label && <span className={`text-xs ${dark ? "text-[#bdbdbd]" : "text-steel"}`}>{label}</span>}
    </div>
  );
}
