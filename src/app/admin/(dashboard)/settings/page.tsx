import type { Metadata } from "next";
import { ImageUploader } from "@/components/admin/image-uploader";
import { PageHeader } from "@/components/admin/page-header";
import { SettingsForm } from "@/components/admin/simple-forms";
import { adminGetSettings } from "@/lib/admin-data";
import type { SettingKey } from "@/lib/site-settings";

export const metadata: Metadata = { title: "Site settings" };

type Field = { key: SettingKey; label: string; hint?: string; long?: boolean; type?: string };

const GROUPS: { title: string; fields: Field[] }[] = [
  {
    title: "Contact details",
    fields: [
      { key: "whatsapp", label: "WhatsApp number", hint: "e.g. 024 000 0000 or +233 24 000 0000", type: "tel" },
      { key: "phone", label: "Phone number", type: "tel" },
      { key: "phone2", label: "Second phone number (optional)", type: "tel" },
      { key: "email", label: "Email", type: "email" },
      { key: "address", label: "Address", hint: "Street or landmark, Tamale" },
      { key: "mapQuery", label: "Google Maps location", hint: "Shop address or coordinates, e.g. 9.4008,-0.8393" },
      { key: "hoursWeekdays", label: "Opening hours (weekdays)" },
      { key: "hoursSunday", label: "Opening hours (Sunday)" },
      { key: "facebookUrl", label: "Facebook page link", type: "url" },
    ],
  },
  {
    title: "Home page",
    fields: [
      { key: "heroEyebrow", label: "Small line above the headline" },
      { key: "heroTitle", label: "Headline" },
      { key: "heroSubtitle", label: "Text under the headline", long: true },
    ],
  },
  {
    title: "About & sell/swap",
    fields: [
      { key: "aboutTitle", label: "About title" },
      { key: "aboutText", label: "About text", hint: "Leave an empty line between paragraphs.", long: true },
      { key: "sellSwapIntro", label: "Sell / swap page intro", long: true },
    ],
  },
];

export default async function SettingsPage() {
  const s = await adminGetSettings();
  return (
    <>
      <PageHeader title="Site settings" />
      <SettingsForm>
        {GROUPS.map((g) => (
          <section key={g.title} className="flex flex-col gap-4 border border-line bg-white p-5">
            <h2 className="font-semibold">{g.title}</h2>
            {g.fields.map((f) => (
              <label key={f.key} className="field">
                {f.label}
                {f.long ? (
                  <textarea name={f.key} defaultValue={s[f.key]} rows={f.key === "aboutText" ? 7 : 3} className="input py-2.5" />
                ) : (
                  <input name={f.key} type={f.type ?? "text"} defaultValue={s[f.key]} className="input" />
                )}
                {f.hint && <span className="text-xs font-normal text-steel">{f.hint}</span>}
              </label>
            ))}
            {g.title === "Home page" && (
              <ImageUploader name="heroImageUrl" folder="site" initial={[s.heroImageUrl]} single label="Hero photo" />
            )}
            {g.title === "About & sell/swap" && (
              <ImageUploader name="aboutImageUrl" folder="site" initial={[s.aboutImageUrl]} single label="About / shop photo" />
            )}
          </section>
        ))}
      </SettingsForm>
    </>
  );
}
