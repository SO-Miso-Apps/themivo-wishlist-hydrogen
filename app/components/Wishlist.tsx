import {useEffect} from 'react';
import {useRevalidator} from 'react-router';
import {useAside} from '~/components/Aside';
import type {WishlistScript} from '~/lib/wishlist.server';

// Wishlist by Themivo (https://wishlist.themivo.com/docs/headless).

const EDGE = 'https://wishlist-edge.themivo.com';

/** The storefront script. Rendered once in the root layout. */
export function WishlistScriptTag({
  config,
  nonce,
}: {
  config: WishlistScript;
  nonce?: string;
}) {
  return (
    <script
      type="module"
      nonce={nonce}
      src={`${EDGE}/storefront/v1/wishlist.js`}
      data-wishlist-shop={config.shop}
      data-storefront-token={config.storefrontToken || undefined}
      data-customer-token={config.customerToken ?? undefined}
      data-locale="en"
      data-country="US"
      data-wishlist-url="/wishlist"
      data-login-url="/account/login"
      suppressHydrationWarning
    />
  );
}

interface CartLine {
  variantId: string;
  quantity: number;
}

interface BeforeAddToCart {
  detail: {items: CartLine[]};
  respondWith(promise: Promise<unknown>): void;
}

interface WishlistApi {
  on(
    event: 'beforeAddToCart',
    handler: (e: BeforeAddToCart) => void,
  ): () => void;
}

declare global {
  interface Window {
    Wishlist?: WishlistApi;
  }
}

/**
 * Sends the wishlist's Add to cart to the Hydrogen cart (`/api/wishlist-cart`),
 * then opens the cart drawer. Must sit inside `Aside.Provider`.
 */
export function WishlistCartBridge() {
  const revalidator = useRevalidator();
  const {open} = useAside();

  useEffect(() => {
    let off: (() => void) | undefined;
    const register = () => {
      off?.();
      off = window.Wishlist?.on('beforeAddToCart', (event) => {
        const lines = event.detail.items.map((line) => ({
          merchandiseId: `gid://shopify/ProductVariant/${line.variantId}`,
          quantity: line.quantity,
        }));
        event.respondWith(
          fetch('/api/wishlist-cart', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({lines}),
          })
            .then(
              (response) =>
                response.json() as Promise<{ok: boolean; message?: string}>,
            )
            .then(async (result) => {
              // The wishlist shows a rejection's message as its error.
              if (!result.ok) {
                throw new Error(result.message || 'Could not add to cart');
              }
              await revalidator.revalidate();
              open('cart');
            }),
        );
      });
    };
    // The module script may load before or after hydration.
    if (window.Wishlist) register();
    else document.addEventListener('wishlist:ready', register, {once: true});
    return () => {
      document.removeEventListener('wishlist:ready', register);
      off?.();
    };
    // revalidate and open are stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
