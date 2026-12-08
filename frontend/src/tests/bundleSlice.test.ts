import { beforeEach, describe, expect, it } from 'vitest';
import bundleReducer, {
  adjustQuantity,
  fetchBundleCatalog,
  nextStep,
  resetBundle,
  setActiveVariant,
  setQuantity,
  toggleStep,
  restoreBundle,
} from '../features/bundle/bundleSlice';
import {
  selectBundleTotals,
  selectReviewItems,
  selectSelectedCounts,
} from '../features/bundle/bundleSelectors';
import type {
  BundleCatalog,
  BundleState,
} from '../types/bundle';

const catalog: BundleCatalog = {
  currency: 'USD',
  steps: [
    {
      id: 'cameras',
      title: 'Choose your cameras',
      icon: 'camera',
      order: 1,
    },
    {
      id: 'plan',
      title: 'Choose your plan',
      icon: 'shield',
      order: 2,
    },
  ],
  products: [
    {
      id: 'camera',
      category: 'cameras',
      name: 'Camera',
      description: 'Test camera',
      image: '/camera.png',
      price: 2798,
      originalPrice: 3598,
      discount: 22,
      billing: 'one-time',
      minQuantity: 0,
      maxQuantity: 99,
      variants: [
        {
          id: 'white',
          name: 'White',
          color: '#ffffff',
          image: '/white.png',
        },
        {
          id: 'black',
          name: 'Black',
          color: '#000000',
          image: '/black.png',
        },
      ],
    },
    {
      id: 'hub',
      category: 'sensors',
      name: 'Required Hub',
      description: 'Required sensor hub',
      image: '/hub.png',
      price: 0,
      originalPrice: 2992,
      discount: null,
      billing: 'one-time',
      minQuantity: 1,
      maxQuantity: 1,
      variants: [],
    },
  ],
  initialSelection: [
    {
      productId: 'camera',
      variantId: 'white',
      quantity: 1,
    },
    {
      productId: 'hub',
      variantId: null,
      quantity: 1,
    },
  ],
  shipping: {
    name: 'Fast Shipping',
    price: 0,
    originalPrice: 599,
    image: '/shipping.svg',
  },
  guarantee: {
    title: '30-day returns',
    description: 'Satisfaction guaranteed',
    image: '/guarantee.png',
  },
};

describe('Bundle state management', () => {
  let state: BundleState;

  beforeEach(() => {
    state = bundleReducer(
      undefined,
      fetchBundleCatalog.fulfilled(
        catalog,
        'test-request',
        undefined,
      ),
    );
  });

  it('initializes the default selection', () => {
    expect(state.quantities['camera:white']).toBe(1);
    expect(state.quantities['hub:default']).toBe(1);
    expect(state.activeStep).toBe('cameras');
  });

  it('changes the active variant independently', () => {
    state = bundleReducer(
      state,
      setActiveVariant({
        productId: 'camera',
        variantId: 'black',
      }),
    );

    expect(state.activeVariants.camera).toBe('black');
    expect(state.quantities['camera:white']).toBe(1);
    expect(state.quantities['camera:black'] ?? 0).toBe(0);
  });

  it('maintains separate quantities for each variant', () => {
    state = bundleReducer(
      state,
      setQuantity({
        productId: 'camera',
        variantId: 'black',
        quantity: 2,
      }),
    );

    expect(state.quantities['camera:white']).toBe(1);
    expect(state.quantities['camera:black']).toBe(2);
  });

  it('returns separate review lines for selected variants', () => {
    state = bundleReducer(
      state,
      setQuantity({
        productId: 'camera',
        variantId: 'black',
        quantity: 2,
      }),
    );

    const items = selectReviewItems({ bundle: state });
    const cameras = items.filter(
      (item) => item.productId === 'camera',
    );

    expect(cameras).toHaveLength(2);
    expect(cameras[0].quantity).toBe(1);
    expect(cameras[1].quantity).toBe(2);
  });

  it('counts distinct products instead of variants', () => {
    state = bundleReducer(
      state,
      setQuantity({
        productId: 'camera',
        variantId: 'black',
        quantity: 2,
      }),
    );

    const counts = selectSelectedCounts({ bundle: state });

    expect(counts.cameras).toBe(1);
  });

  it('increments quantities correctly', () => {
    state = bundleReducer(
      state,
      adjustQuantity({
        productId: 'camera',
        variantId: 'white',
        amount: 1,
      }),
    );

    expect(state.quantities['camera:white']).toBe(2);
  });

  it('prevents negative quantities', () => {
    state = bundleReducer(
      state,
      setQuantity({
        productId: 'camera',
        variantId: 'white',
        quantity: -10,
      }),
    );

    expect(state.quantities['camera:white']).toBe(0);
  });

  it('enforces the maximum quantity', () => {
    state = bundleReducer(
      state,
      setQuantity({
        productId: 'camera',
        variantId: 'white',
        quantity: 1000,
      }),
    );

    expect(state.quantities['camera:white']).toBe(99);
  });

  it('prevents removal of the required hub', () => {
    state = bundleReducer(
      state,
      setQuantity({
        productId: 'hub',
        variantId: null,
        quantity: 0,
      }),
    );

    expect(state.quantities['hub:default']).toBe(1);
  });

  it('rejects invalid product variants', () => {
    state = bundleReducer(
      state,
      setQuantity({
        productId: 'camera',
        variantId: 'invalid',
        quantity: 5,
      }),
    );

    expect(
      state.quantities['camera:invalid'],
    ).toBeUndefined();
  });

  it('recalculates total prices and savings', () => {
    state = bundleReducer(
      state,
      setQuantity({
        productId: 'camera',
        variantId: 'white',
        quantity: 2,
      }),
    );

    const totals = selectBundleTotals({ bundle: state });

    expect(totals.total).toBe(5596);
    expect(totals.originalTotal).toBe(10188);
    expect(totals.savings).toBe(4592);
  });

  it('toggles an accordion step', () => {
    state = bundleReducer(state, toggleStep('cameras'));

    expect(state.activeStep).toBeNull();

    state = bundleReducer(state, toggleStep('plan'));

    expect(state.activeStep).toBe('plan');
  });

  it('advances to the next step', () => {
    state = bundleReducer(state, nextStep());

    expect(state.activeStep).toBe('plan');
  });

  it('restores the original bundle configuration', () => {
    state = bundleReducer(
      state,
      setQuantity({
        productId: 'camera',
        variantId: 'white',
        quantity: 10,
      }),
    );

    state = bundleReducer(state, resetBundle());

    expect(state.quantities['camera:white']).toBe(1);
    expect(state.activeStep).toBe('cameras');
  });
});

describe('Saved bundle restoration', () => {
  let state: BundleState;

  beforeEach(() => {
    state = bundleReducer(
      undefined,
      fetchBundleCatalog.fulfilled(
        catalog,
        'restore-request',
        undefined,
      ),
    );
  });

  it('restores independent variant quantities', () => {
    state = bundleReducer(
      state,
      restoreBundle({
        version: 1,
        quantities: {
          'camera:white': 2,
          'camera:black': 3,
        },
        activeVariants: {
          camera: 'black',
        },
        activeStep: 'plan',
      }),
    );

    expect(state.quantities['camera:white']).toBe(2);
    expect(state.quantities['camera:black']).toBe(3);
    expect(state.activeVariants.camera).toBe('black');
    expect(state.activeStep).toBe('plan');
  });

  it('preserves the required hub', () => {
    state = bundleReducer(
      state,
      restoreBundle({
        version: 1,
        quantities: {
          'hub:default': 0,
        },
        activeVariants: {},
        activeStep: 'cameras',
      }),
    );

    expect(state.quantities['hub:default']).toBe(1);
  });

  it('clamps saved quantities to valid limits', () => {
    state = bundleReducer(
      state,
      restoreBundle({
        version: 1,
        quantities: {
          'camera:white': 500,
        },
        activeVariants: {},
        activeStep: 'cameras',
      }),
    );

    expect(state.quantities['camera:white']).toBe(99);
  });

  it('ignores unknown products and variants', () => {
    state = bundleReducer(
      state,
      restoreBundle({
        version: 1,
        quantities: {
          'unknown:default': 5,
          'camera:invalid': 10,
        },
        activeVariants: {
          camera: 'invalid',
        },
        activeStep: 'cameras',
      }),
    );

    expect(
      state.quantities['unknown:default'],
    ).toBeUndefined();

    expect(
      state.quantities['camera:invalid'],
    ).toBeUndefined();

    expect(state.activeVariants.camera).toBe('white');
  });

  it('restores removed default products as zero', () => {
    state = bundleReducer(
      state,
      restoreBundle({
        version: 1,
        quantities: {
          'camera:white': 0,
        },
        activeVariants: {},
        activeStep: null,
      }),
    );

    expect(state.quantities['camera:white']).toBe(0);
    expect(state.activeStep).toBeNull();
  });
});