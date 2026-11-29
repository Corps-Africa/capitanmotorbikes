import type { Metadata } from "next";
import { Trash2 } from "lucide-react";
import { deleteBrand, deleteCategory } from "@/app/actions/admin";
import { ConfirmSubmit } from "@/components/admin/buttons";
import { PageHeader } from "@/components/admin/page-header";
import { AddBrandForm, AddCategoryForm } from "@/components/admin/simple-forms";
import { adminTaxonomy } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Categories & brands" };

export default async function TaxonomyPage() {
  const { brands, categories } = await adminTaxonomy();
  return (
    <>
      <PageHeader title="Categories & brands" />
      <p className="mb-6 max-w-2xl text-sm text-steel">
        These power the filters on the Motorbikes page and the shortcuts on the home page. Deleting one
        doesn&apos;t delete any bikes; they just lose that label.
      </p>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="flex flex-col gap-4 border border-line bg-white p-5">
          <h2 className="font-semibold">Categories</h2>
          <ul className="divide-y divide-line border border-line">
            {categories.length === 0 && <li className="p-3 text-sm text-steel">No categories yet.</li>}
            {categories.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 p-3">
                <div>
                  <p className="font-medium">{c.name}</p>
                  {c.description && <p className="text-xs text-steel">{c.description}</p>}
                </div>
                <form action={deleteCategory.bind(null, c.id)}>
                  <ConfirmSubmit
                    message={`Delete the category “${c.name}”?`}
                    className="flex size-10 items-center justify-center text-[#9b1c1c] hover:bg-mist"
                  >
                    <Trash2 className="size-4" aria-label={`Delete ${c.name}`} />
                  </ConfirmSubmit>
                </form>
              </li>
            ))}
          </ul>
          <h3 className="pt-2 text-sm font-semibold">Add a category</h3>
          <AddCategoryForm />
        </section>
        <section className="flex flex-col gap-4 border border-line bg-white p-5">
          <h2 className="font-semibold">Brands</h2>
          <ul className="divide-y divide-line border border-line">
            {brands.length === 0 && <li className="p-3 text-sm text-steel">No brands yet.</li>}
            {brands.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 p-3">
                <p className="font-medium">{b.name}</p>
                <form action={deleteBrand.bind(null, b.id)}>
                  <ConfirmSubmit
                    message={`Delete the brand “${b.name}”?`}
                    className="flex size-10 items-center justify-center text-[#9b1c1c] hover:bg-mist"
                  >
                    <Trash2 className="size-4" aria-label={`Delete ${b.name}`} />
                  </ConfirmSubmit>
                </form>
              </li>
            ))}
          </ul>
          <h3 className="pt-2 text-sm font-semibold">Add a brand</h3>
          <AddBrandForm />
        </section>
      </div>
    </>
  );
}
