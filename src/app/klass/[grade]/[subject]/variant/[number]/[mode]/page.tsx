import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VariantPlayer } from "@/components/VariantPlayer";
import { findVariant } from "@/data/variants";
import { modeFromSlug } from "@/lib/modes";
import { currentStudent } from "@/server/student";

type Props = PageProps<"/klass/[grade]/[subject]/variant/[number]/[mode]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { number } = await params;
  return { title: `Вариант ${number}` };
}

export default async function VariantPage({ params }: Props) {
  const { grade, subject, number, mode: slug } = await params;
  const variant = findVariant(subject, Number(number));
  const mode = modeFromSlug(slug);
  if (grade !== "4" || !variant || !mode) notFound();
  return <VariantPlayer variant={variant} mode={mode} signedIn={(await currentStudent()) !== undefined} />;
}
