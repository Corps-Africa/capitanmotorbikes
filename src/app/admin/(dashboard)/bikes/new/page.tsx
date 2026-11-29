import type { Metadata } from "next";
import Link from "next/link";
import { BikeForm } from "@/components/admin/bike-form";
import { PageHeader } from "@/components/admin/page-header";
import { adminTaxonomy } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Add bike" };

export default async function NewBikePage() {
  const { brands, categories } = await adminTaxonomy();
  return (
    <>
      <Link href="/admin/bikes" className="text-[13px] text-steel hover:underline">
        ← All bikes
      </Link>
      <PageHeader title="Add bike" />
      <BikeForm images={[]} brands={brands} categories={categories} />
    </>
  );
}
