import type {RouterContextProvider} from 'react-router';

import {WISHLIST_CUSTOMER_ID_QUERY} from '~/graphql/customer-account/WishlistCustomerIdQuery';

type Context = Readonly<RouterContextProvider>;

// Wishlist by Themivo on a headless storefront: the script tag reads these
// values (https://wishlist.themivo.com/docs/headless).

export const WISHLIST_EDGE = 'https://wishlist-edge.themivo.com';

export interface WishlistScript {
  shop: string;
  storefrontToken: string;
  /** Null for guests, or when no API key is configured. */
  customerToken: string | null;
}

const SESSION_KEY = 'wishlistCustomerToken';

interface CachedToken {
  customerId: string;
  token: string;
  /** Unix ms. */
  expiresAt: number;
}

/**
 * A customer token for the signed-in customer, minted with the app's API key
 * (`WISHLIST_API_KEY`, server only) and kept in the session until an hour
 * before it expires. Null for guests.
 */
async function customerToken(context: Context): Promise<string | null> {
  const {customerAccount, session, env} = context;
  if (!env.WISHLIST_API_KEY || !(await customerAccount.isLoggedIn())) {
    if (session.get(SESSION_KEY)) session.unset(SESSION_KEY);
    return null;
  }

  const cached = session.get(SESSION_KEY) as CachedToken | undefined;
  if (cached && cached.expiresAt - 60 * 60 * 1000 > Date.now()) {
    return cached.token;
  }

  const {data} = await customerAccount.query(WISHLIST_CUSTOMER_ID_QUERY);
  // gid://shopify/Customer/7982301 → 7982301
  const customerId = data?.customer?.id?.split('/').pop();
  if (!customerId) return null;

  const response = await fetch(
    `${WISHLIST_EDGE}/api/v1/customers/${customerId}/customer-token`,
    {
      method: 'POST',
      headers: {Authorization: `Bearer ${env.WISHLIST_API_KEY}`},
    },
  );
  if (!response.ok) {
    console.error('Wishlist customer token:', response.status);
    return null; // The script then runs as a guest.
  }
  const {token, expiresAt} = (await response.json()) as {
    token: string;
    expiresAt: string;
  };
  session.set(SESSION_KEY, {
    customerId,
    token,
    expiresAt: Date.parse(expiresAt),
  } satisfies CachedToken);
  return token;
}

export async function wishlistScript(
  context: Context,
): Promise<WishlistScript> {
  const {env} = context;
  return {
    shop: env.PUBLIC_STORE_DOMAIN,
    storefrontToken: env.PUBLIC_STOREFRONT_API_TOKEN,
    customerToken: await customerToken(context).catch((error: Error) => {
      console.error(error);
      return null;
    }),
  };
}
