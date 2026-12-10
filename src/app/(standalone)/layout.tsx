import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart/cart-provider";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { getSiteContent } from "@/lib/data";

// Same site chrome as (site), but without a loading boundary. That lets the
// order confirmation page return a real 404 status for an unknown token.
export default async function StandaloneLayout({
  children,
}: {
  children: ReactNode;
}) {
  const content = await getSiteContent();

  return (
    <CartProvider>
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-rice transition focus:translate-y-0"
      >
        Skip to content
      </a>
      <SiteHeader content={content} />
      <main id="main-content">{children}</main>
      <SiteFooter content={content} />
      <CartDrawer
        deliveryFee={content.deliveryFee}
        freeDeliveryThreshold={content.freeDeliveryThreshold}
      />
    </CartProvider>
  );
}
