import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { products } from "@/data/catalogue";
import { ProductDetails } from "@/components/product-details";

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = products.find((item) => item.slug === slug);
  if (!product) return {};
  const sv = locale === "sv";
  return {
    title: `${product.name[sv ? "sv" : "en"]} | MobilFix Pro`,
    description: product.description[sv ? "sv" : "en"],
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();
  const exact = products.filter((item) => item.id !== product.id && item.compatibleDevices.some((device) => product.compatibleDevices.includes(device)));
  const related = (exact.length ? exact : products.filter((item) => item.id !== product.id && item.category === product.category)).filter((item, index, items) => items.findIndex((candidate) => candidate.id === item.id) === index).slice(0, 4);
  return <ProductDetails product={product} related={related} />;
}
