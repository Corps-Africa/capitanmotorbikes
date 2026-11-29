/**
 * Sonlink models shown in the "Sonlink range" strip on the home page.
 * Photos come from sonlinkmotor.com (trimmed, in public/photos/sonlink).
 * Labels only repeat what Sonlink's own product titles say.
 */
export type RangeModel = { slug: string; name: string; label?: string };

export const SONLINK_RANGE: RangeModel[] = [
  { slug: "ace-cb110", name: "Sonlink Ace CB", label: "110cc" },
  { slug: "sl150-d", name: "Sonlink SL150-D" },
  { slug: "sl150-k4", name: "Sonlink SL150-K4", label: "150cc CGL" },
  { slug: "sl200-8", name: "Sonlink SL200-8" },
  { slug: "sl175-30", name: "Sonlink SL175-30" },
  { slug: "boxer", name: "Sonlink Boxer", label: "150/200cc off-road" },
  { slug: "sl150-kg", name: "Sonlink SL150-KG" },
  { slug: "sl200-8c", name: "Sonlink SL200-8C" },
  { slug: "sl150-3f", name: "Sonlink SL150-3F", label: "150cc dirt bike" },
  { slug: "sl170-fs", name: "Sonlink SL170-FS", label: "170cc street" },
  { slug: "nx-170-adv", name: "Sonlink NX-170 ADV", label: "170cc adventure" },
];

export const sonlinkPhoto = (slug: string) => `/photos/sonlink/${slug}.jpg`;

/** Photos for the home page category tiles, keyed by category slug. */
export const CATEGORY_PHOTOS: Record<string, string> = {
  "dispatch-and-business": sonlinkPhoto("sl150-d"),
  "farm-and-rough-roads": sonlinkPhoto("boxer"),
  "everyday-commuter": sonlinkPhoto("ace-cb110"),
};
