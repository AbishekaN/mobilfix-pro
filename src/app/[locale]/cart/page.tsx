import { StoreHeader } from "@/components/store-header";
import { CartPage } from "@/components/cart-page";

export default function Page() {
  return (
    <div className="min-h-screen bg-zinc-50">
      <StoreHeader />
      <CartPage />
    </div>
  );
}
