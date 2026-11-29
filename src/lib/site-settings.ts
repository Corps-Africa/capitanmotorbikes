/** Every editable site setting, with the default shown until the shop fills it in. */
export const SETTING_DEFAULTS = {
  heroEyebrow: "New & used motorbikes · Tamale",
  heroTitle: "Reliable bikes. Fair prices.",
  heroSubtitle:
    "Buy, sell or swap a motorbike for work, farm or daily rides. Durable bikes at prices that make sense.",
  heroImageUrl: "",
  phone: "",
  whatsapp: "",
  email: "",
  address: "Tamale, Northern Region, Ghana",
  mapQuery: "Tamale, Ghana",
  hoursWeekdays: "Mon–Sat: 8:00 – 18:00",
  hoursSunday: "Sun: Closed",
  facebookUrl: "https://web.facebook.com/people/Capitan-motorbikes/100063509554890/",
  aboutTitle: "About Capitan",
  aboutText:
    "Capitan Motorbikes buys, sells and swaps new and used motorbikes at affordable prices. We make reliable, durable motorbikes accessible to farmers, dispatch riders, traders and commuters who depend on them to earn a living.\n\nBy helping people get on the road, we support livelihoods, mobility and local jobs across the Northern Region and beyond.",
  aboutImageUrl: "",
  sellSwapIntro:
    "Tell us about your bike. We'll get back to you with an offer or a swap option.",
} as const;

export type SettingKey = keyof typeof SETTING_DEFAULTS;
export type SiteSettings = Record<SettingKey, string>;

export const SETTING_KEYS = Object.keys(SETTING_DEFAULTS) as SettingKey[];
