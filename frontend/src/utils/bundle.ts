import type { Product } from '../types/bundle';

export function createSelectionKey(
  productId: string,
  variantId: string | null,
): string {
  return `${productId}:${variantId ?? 'default'}`;
}

export function clampQuantity(
  quantity: number,
  min: number,
  max: number,
): number {
  if (!Number.isFinite(quantity)) {
    return min;
  }

  return Math.min(
    max,
    Math.max(min, Math.trunc(quantity)),
  );
}

export function isValidVariant(
  product: Product,
  variantId: string | null,
): boolean {
  if (product.variants.length === 0) {
    return variantId === null;
  }

  return product.variants.some(
    (variant) => variant.id === variantId,
  );
}

export function formatPrice(
  amount: number,
  currency = 'USD',
): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount / 100);
}