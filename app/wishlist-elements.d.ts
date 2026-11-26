// JSX types for the Wishlist by Themivo custom elements.
import type {DetailedHTMLProps, HTMLAttributes} from 'react';

type WishlistElement<P = object> = DetailedHTMLProps<
  HTMLAttributes<HTMLElement>,
  HTMLElement
> &
  P;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'wl-button': WishlistElement<{
        'product-id': string;
        'variant-id'?: string;
      }>;
      'wl-card-button': WishlistElement<{
        'product-id': string;
        'variant-id'?: string;
      }>;
      'wl-count': WishlistElement;
      'wl-page': WishlistElement;
    }
  }
}
