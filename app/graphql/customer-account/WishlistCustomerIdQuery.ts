// The signed-in customer's id, used to mint a wishlist customer token.
// NOTE: https://shopify.dev/docs/api/customer/latest/queries/customer
export const WISHLIST_CUSTOMER_ID_QUERY = `#graphql
  query WishlistCustomerId {
    customer {
      id
    }
  }
` as const;
