/**
 * Thin "road" under the header with a tiny rider that moves as you scroll.
 * Pure CSS (scroll-driven animation); hidden in browsers that don't support it.
 */
export function ScrollRider() {
  return (
    <div aria-hidden="true" className="scroll-progress relative h-[3px] bg-[#e6e6e6]">
      <span className="scroll-rider absolute -top-[19px] left-0 h-[22px] w-[28px]">
        <span className="rider block h-full -scale-x-100 text-ink" />
      </span>
    </div>
  );
}
