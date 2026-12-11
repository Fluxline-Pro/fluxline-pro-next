/**
 * Visitor-facing prices for catalog items. The one rule this adds on top of
 * `describePrice`: items sold on the Fluxline Store never show a figure on
 * this site. The store owns their prices, so they always read "See price on
 * the Fluxline Store" with a link to the store page.
 */

import { describePrice, formatPrice } from './price';
import type { AddOn, Offering, Tier } from './types';

export interface ItemPriceDisplay {
  price: string;
  note?: string;
  /** The store page, for store items. */
  href?: string;
}

/** The store item's page: the store origin plus the item's path. */
export function storeHref(storeOrigin: string, storePath = '/'): string {
  const origin = storeOrigin.replace(/\/+$/, '');
  const path = storePath.startsWith('/') ? storePath : `/${storePath}`;
  return `${origin}${path}`;
}

/**
 * How a tier or add-on's price reads to a visitor on `at`.
 *
 * @param storeOrigin The Fluxline Store origin (e.g. from
 *   `getStorefrontUrl()`), passed in so this module stays free of
 *   environment reads.
 */
export function describeItemPrice(
  offering: Offering,
  item: Tier | AddOn,
  storeOrigin: string,
  at: Date = new Date()
): ItemPriceDisplay {
  if (offering.channel === 'store') {
    const storePath = 'storePath' in item ? item.storePath : undefined;
    return {
      price: formatPrice({ kind: 'see-store' }),
      href: storeHref(storeOrigin, storePath),
    };
  }
  const display = 'display' in item ? item.display : undefined;
  return describePrice(item.price, display, at);
}
