import { Suspense } from "react";
import { Catalogue } from "@/components/catalogue";

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-zinc-50" />}>
      <Catalogue />
    </Suspense>
  );
}
