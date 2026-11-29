import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye } from "lucide-react";
import { deleteBike } from "@/app/actions/admin";
import { BikeForm } from "@/components/admin/bike-form";
import { ConfirmSubmit } from "@/components/admin/buttons";
import { PageHeader } from "@/components/admin/page-header";
import { adminGetBike, adminTaxonomy } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Edit bike" };

export default async function EditBikePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const bikeId = Number(id);
  if (!Number.isInteger(bikeId)) notFound();
  const [bike, { brands, categories }] = await Promise.all([adminGetBike(bikeId), adminTaxonomy()]);
  if (!bike) notFound();

  return (
    <>
      <Link href="/admin/bikes" className="text-[13px] text-steel hover:underline">
        ← All bikes
      </Link>
      <PageHeader title={`Edit: ${bike.title}`}>
        <Link href={`/motorbikes/${bike.slug}`} target="_blank" className="btn-outline">
          <Eye className="size-4" /> View on website
        </Link>
      </PageHeader>
      <BikeForm bike={bike} images={bike.images.map((i) => i.url)} brands={brands} categories={categories} />
      <section className="mt-8 flex flex-wrap items-center justify-between gap-3 border border-line bg-white p-5">
        <div>
          <h2 className="font-semibold">Delete this bike</h2>
          <p className="text-sm text-steel">Removes it and its photos for good. To just hide it, set status to Sold.</p>
        </div>
        <form action={deleteBike.bind(null, bike.id)}>
          <ConfirmSubmit message={`Delete “${bike.title}” and all its photos? This can't be undone.`}>
            Delete bike
          </ConfirmSubmit>
        </form>
      </section>
    </>
  );
}
