"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { saveBike, type ActionState } from "@/app/actions/admin";
import type { Bike, Brand, Category } from "@/db/schema";
import { FormMessage } from "./form-message";
import { ImageUploader } from "./image-uploader";
import { SubmitButton } from "./buttons";

export function BikeForm({
  bike,
  images,
  brands,
  categories,
}: {
  bike?: Bike;
  images: string[];
  brands: Brand[];
  categories: Category[];
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(saveBike, null);
  const [condition, setCondition] = useState<"new" | "used">(bike?.condition ?? "used");

  const cond = (v: "new" | "used", label: string) => (
    <button
      type="button"
      aria-pressed={condition === v}
      onClick={() => setCondition(v)}
      className={`min-h-11 border border-ink font-semibold ${condition === v ? "bg-ink text-white" : "bg-white"}`}
    >
      {label}
    </button>
  );

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {bike && <input type="hidden" name="id" value={bike.id} />}
      <input type="hidden" name="condition" value={condition} />

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-[2] flex-col gap-5">
          <section className="flex flex-col gap-4 border border-line bg-white p-5">
            <h2 className="font-semibold">Photos</h2>
            <ImageUploader name="images" folder="bikes" initial={images} max={10} />
          </section>

          <section className="flex flex-col gap-4 border border-line bg-white p-5">
            <h2 className="font-semibold">Details</h2>
            <label className="field">
              Title shown on the website *
              <input
                name="title"
                required
                defaultValue={bike?.title}
                placeholder="e.g. Haojue HJ125 2021"
                className="input"
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="field">
                Brand
                <select name="brandId" defaultValue={bike?.brandId ?? ""} className="input">
                  <option value="">Choose…</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                Model
                <input name="model" defaultValue={bike?.model} className="input" />
              </label>
              <label className="field">
                Category
                <select name="categoryId" defaultValue={bike?.categoryId ?? ""} className="input">
                  <option value="">Choose…</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                Year
                <input name="year" type="number" inputMode="numeric" defaultValue={bike?.year ?? ""} className="input" />
              </label>
              <label className="field">
                Engine (cc)
                <input name="engineCc" type="number" inputMode="numeric" defaultValue={bike?.engineCc ?? ""} className="input" />
              </label>
              <label className="field">
                Mileage (km)
                <input name="mileageKm" type="number" inputMode="numeric" defaultValue={bike?.mileageKm ?? ""} className="input" />
              </label>
              <label className="field">
                Colour
                <input name="colour" defaultValue={bike?.colour} className="input" />
              </label>
              <label className="field">
                Papers
                <input
                  name="papers"
                  defaultValue={bike?.papers}
                  placeholder="e.g. Registered, DVLA documents"
                  className="input"
                />
              </label>
            </div>
            <label className="field">
              Description
              <textarea
                name="description"
                rows={6}
                defaultValue={bike?.description}
                placeholder="Condition, history, what it's good for (dispatch, farm, commuting), recent repairs…"
                className="input py-2.5"
              />
            </label>
            {brands.length === 0 && (
              <p className="text-xs text-steel">
                Tip: add brands and categories under{" "}
                <Link href="/admin/taxonomy" className="underline">
                  Categories &amp; brands
                </Link>
                .
              </p>
            )}
          </section>
        </div>

        <aside className="flex flex-1 flex-col gap-5 lg:sticky lg:top-6">
          <section className="flex flex-col gap-4 border border-line bg-white p-5">
            <h2 className="font-semibold">Price &amp; status</h2>
            <label className="field">
              Price (GH₵)
              <input
                name="price"
                type="number"
                inputMode="numeric"
                min={0}
                defaultValue={bike?.price ?? ""}
                placeholder="Leave empty for “Call for price”"
                className="input"
              />
            </label>
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Condition</span>
              <div role="group" aria-label="Condition" className="grid grid-cols-2">
                {cond("new", "New")}
                {cond("used", "Used")}
              </div>
            </div>
            <label className="field">
              Status
              <select name="status" defaultValue={bike?.status ?? "available"} className="input">
                <option value="available">Available</option>
                <option value="reserved">Reserved</option>
                <option value="sold">Sold (hidden from website)</option>
              </select>
            </label>
            <label className="flex min-h-8 items-center gap-2.5 text-sm">
              <input type="checkbox" name="featured" defaultChecked={bike?.featured ?? false} className="size-[18px]" />
              Feature on home page
            </label>
            <label className="flex min-h-8 items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                name="swapAccepted"
                defaultChecked={bike?.swapAccepted ?? true}
                className="size-[18px]"
              />
              Swap accepted
            </label>
          </section>
          <FormMessage state={state} />
          <div className="flex gap-2.5">
            <SubmitButton className="btn-dark min-h-12 flex-1">Save bike</SubmitButton>
            <Link href="/admin/bikes" className="btn-outline min-h-12">
              Cancel
            </Link>
          </div>
        </aside>
      </div>
    </form>
  );
}
