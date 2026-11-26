# Themivo Wishlist on Hydrogen

A Hydrogen storefront (the official skeleton template) with [Themivo Wishlist & Alerts](https://apps.shopify.com/themivo-wishlist-alerts) added. It shows how to add wishlist buttons, a header count, a wishlist page and wishlist Add to cart to a headless Shopify storefront.

**Live demo:** https://hydrogen-demo.themivo.com (Kiln and Co, a demo store)

Try it: save a product with the heart on a product card, open the wishlist from the header, then use **Add to cart** on the wishlist page.

Full guide: [Headless storefronts](https://wishlist.themivo.com/docs/headless)

## How it works

```text
Hydrogen server ──renders──► <script src=".../wishlist.js" data-wishlist-shop=…>
                             <wl-card-button> <wl-button> <wl-count> <wl-page>
Browser ──► wishlist-edge.themivo.com (wishlist data, settings, translations)
        ──► Storefront API (product titles, images, prices; public token)
```

The storefront script renders the buttons, count, drawer and wishlist page with the merchant's settings from the app, so the storefront only places the elements. Guests need nothing but the script tag. For signed-in customers, the server mints a short-lived customer token with an app API key.

## What was added to the skeleton

The integration is one commit on top of the skeleton; its diff shows every change.

| File | What it does |
|---|---|
| `app/components/Wishlist.tsx` | `WishlistScriptTag` (the script tag) and `WishlistCartBridge` (sends the wishlist's Add to cart to the Hydrogen cart and opens the cart drawer). |
| `app/lib/wishlist.server.ts` | The values for the script tag. When a customer is signed in and `WISHLIST_API_KEY` is set, mints a customer token and keeps it in the session. |
| `app/graphql/customer-account/WishlistCustomerIdQuery.ts` | Customer Account API query for the customer id. |
| `app/root.tsx` | Loads `wishlistScript()` with the header and renders the script tag in `<head>`. |
| `app/entry.server.tsx` | Content Security Policy: allows `wishlist-edge.themivo.com` in `script-src` and `connect-src`. |
| `app/components/ProductItem.tsx` | `<wl-card-button>` on product cards. |
| `app/routes/products.$handle.tsx` | `<wl-button>` on the product page, with the selected variant. |
| `app/components/Header.tsx` | `<wl-count>` in the header. |
| `app/routes/wishlist.tsx` | The wishlist page with `<wl-page>`. It also opens share and collaborator invite links. |
| `app/routes/api.wishlist-cart.tsx` | The action that adds wishlist lines to the cart. |
| `app/wishlist-elements.d.ts` | JSX types for the custom elements. |
| `app/styles/app.css` | Positions the heart on the card image. |

## Run it with your store

1. Install [Themivo Wishlist & Alerts](https://apps.shopify.com/themivo-wishlist-alerts) on your store.
2. In the app, open **Developers → Headless storefront** and add the origins that load the script, such as `http://localhost:3000` and your production domain.
3. Link this project to your Hydrogen storefront and pull its variables:

   ```bash
   npm install
   npx shopify hydrogen link
   npx shopify hydrogen env pull
   npm run dev
   ```

4. Optional, for signed-in customers: create an API key with the `write` scope under **Developers → API keys**, and set it as `WISHLIST_API_KEY` (a secret, server only). Without it, signed-in customers use the wishlist as guests.

Deploy with `npx shopify hydrogen deploy` like any Hydrogen storefront.

## Notes

- The custom elements render in the browser only, so they carry `suppressHydrationWarning`.
- The script reads product data with your public Storefront API token (`data-storefront-token`). Without it, it falls back to tokenless access, which stops working while the Online Store is password-protected.
- Product ids on the elements are the numbers at the end of the GIDs (`gid://shopify/Product/7982301` → `7982301`).
- Want to build every button yourself? Call the [REST API](https://wishlist.themivo.com/docs/rest-api) from your server instead of using the script.

## Based on

[Hydrogen skeleton template](https://github.com/Shopify/hydrogen/tree/main/templates/skeleton) (`@shopify/hydrogen` 2026.4.7, React Router 7).
