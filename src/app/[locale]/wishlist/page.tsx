import { StoreHeader } from "@/components/store-header";
import { WishlistPage } from "@/components/wishlist-page";

export default function Page() {
  return (
    <div className="min-h-screen bg-zinc-50">
      <StoreHeader />
      <WishlistPage />
    </div>
  );
}
