import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../store';
import type {
  BundleTotals,
  Category,
  ReviewItem,
} from '../../types/bundle';
import { createSelectionKey } from '../../utils/bundle';

export const selectBundle = (state: RootState) =>
  state.bundle;

export const selectCatalog = (state: RootState) =>
  state.bundle.catalog;

export const selectQuantities = (state: RootState) =>
  state.bundle.quantities;

export const selectActiveVariants = (state: RootState) =>
  state.bundle.activeVariants;

export const selectActiveStep = (state: RootState) =>
  state.bundle.activeStep;

export const selectBundleStatus = (state: RootState) =>
  state.bundle.status;

export const selectBundleError = (state: RootState) =>
  state.bundle.error;

export const selectReviewItems = createSelector(
  [selectCatalog, selectQuantities],
  (catalog, quantities): ReviewItem[] => {
    if (!catalog) {
      return [];
    }

    const items: ReviewItem[] = [];

    for (const product of catalog.products) {
      const variants =
        product.variants.length > 0
          ? product.variants
          : [null];

      for (const variant of variants) {
        const variantId = variant?.id ?? null;

        const key = createSelectionKey(
          product.id,
          variantId,
        );

        const quantity = quantities[key] ?? 0;

        if (quantity <= 0) {
          continue;
        }

        items.push({
          key,
          productId: product.id,
          variantId,
          quantity,
          product,
          variant,
          image: variant?.image ?? product.image,
          total: product.price * quantity,
          originalTotal:
            (product.originalPrice ?? product.price) *
            quantity,
        });
      }
    }

    return items;
  },
);

export const selectSelectedCounts = createSelector(
  [selectReviewItems],
  (items): Record<Category, number> => {
    const categories: Record<Category, Set<string>> = {
      cameras: new Set(),
      plan: new Set(),
      sensors: new Set(),
      accessories: new Set(),
    };

    for (const item of items) {
      categories[item.product.category].add(
        item.productId,
      );
    }

    return {
      cameras: categories.cameras.size,
      plan: categories.plan.size,
      sensors: categories.sensors.size,
      accessories: categories.accessories.size,
    };
  },
);

export const selectGroupedReviewItems = createSelector(
  [selectReviewItems],
  (items): Record<Category, ReviewItem[]> => {
    const groups: Record<Category, ReviewItem[]> = {
      cameras: [],
      plan: [],
      sensors: [],
      accessories: [],
    };

    for (const item of items) {
      groups[item.product.category].push(item);
    }

    return groups;
  },
);

export const selectBundleTotals = createSelector(
  [selectReviewItems, selectCatalog],
  (items, catalog): BundleTotals => {
    let equipmentTotal = 0;
    let monthlyTotal = 0;
    let originalTotal = 0;

    for (const item of items) {
      if (item.product.billing === 'monthly') {
        monthlyTotal += item.total;
      } else {
        equipmentTotal += item.total;
      }

      originalTotal += item.originalTotal;
    }

    const shippingTotal = catalog?.shipping.price ?? 0;

    const shippingSavings =
      (catalog?.shipping.originalPrice ?? 0) -
      shippingTotal;

    const total =
      equipmentTotal + monthlyTotal + shippingTotal;

    originalTotal += shippingTotal;

    return {
      total,
      originalTotal,
      savings: originalTotal - total,
      equipmentTotal,
      monthlyTotal,
      shippingTotal,
      shippingSavings,
    };
  },
);