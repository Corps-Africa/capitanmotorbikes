/** Every editable site setting, with the default shown until the shop fills it in. */
export const SETTING_DEFAULTS = {
  heroEyebrow: "We make family through business",
  heroTitle: "Reliable bikes. Fair prices.",
  heroSubtitle:
    "Buy, sell or swap a motorbike for work, farm or daily rides. Durable bikes at prices that make sense.",
  heroImageUrl: "/photos/sonlink-hero.jpg",
  phone: "0542382355",
  phone2: "0507815680",
  whatsapp: "0542382355",
  email: "",
  address: "Along the Banvim Road, Tamale",
  mapQuery: "Banvim Road, Tamale, Ghana",
  hoursWeekdays: "Mon–Sat: 8:00 – 18:00",
  hoursSunday: "Sun: Closed",
  facebookUrl: "https://web.facebook.com/people/Capitan-motorbikes/100063509554890/",
  aboutTitle: "About Capitan",
  aboutText:
    "Capitan Motorbikes deals in brand new, slightly used and Ghana used motorbikes, and swapping is allowed. We buy, sell and swap at affordable prices. We make reliable, durable motorbikes accessible to farmers, dispatch riders, traders and commuters who depend on them to earn a living.\n\nBy helping people get on the road, we support livelihoods, mobility and local jobs across the Northern Region and beyond.",
  aboutImageUrl: "/photos/sonlink-portrait.jpg",
  sellSwapIntro:
    "Tell us about your bike. We'll get back to you with an offer or a swap option.",
} as const;

export type SettingKey = keyof typeof SETTING_DEFAULTS;
export type SiteSettings = Record<SettingKey, string>;

export const SETTING_KEYS = Object.keys(SETTING_DEFAULTS) as SettingKey[];
