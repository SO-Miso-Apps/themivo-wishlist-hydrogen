import type {Route} from './+types/wishlist';

export const meta: Route.MetaFunction = () => [{title: 'Hydrogen | Wishlist'}];

/** The wishlist page (`data-wishlist-url`); also opens share and invite links. */
export default function Wishlist() {
  return (
    <div className="wishlist">
      <h1>Wishlist</h1>
      <wl-page />
    </div>
  );
}
