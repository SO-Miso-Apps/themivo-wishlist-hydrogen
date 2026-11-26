import {data} from 'react-router';
import type {Route} from './+types/api.wishlist-cart';

/**
 * Adds the lines of a wishlist Add to cart (JSON `{lines}`) to the cart.
 * A separate action from `/cart` so `useOptimisticCart`, which reads every
 * `/cart` form submission, doesn't look for a selected variant.
 */
export async function action({request, context}: Route.ActionArgs) {
  const {lines} = (await request.json()) as {
    lines: {merchandiseId: string; quantity: number}[];
  };
  const result = await context.cart.addLines(lines);
  const cartId = result?.cart?.id;
  const headers = cartId ? context.cart.setCartId(cartId) : new Headers();
  const message = result.errors?.[0]?.message ?? result.warnings?.[0]?.message;
  return data(
    {ok: !result.errors?.length, message},
    {status: result.errors?.length ? 400 : 200, headers},
  );
}
