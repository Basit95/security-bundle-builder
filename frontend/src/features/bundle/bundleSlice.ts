import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { getBundleCatalog } from '../../api/bundleApi';
import type {
  BundleCatalog,
  BundleState,
  Category,
} from '../../types/bundle';
import {
  clampQuantity,
  createSelectionKey,
  isValidVariant,
} from '../../utils/bundle';
import type { SavedBundle } from '../../utils/bundlePersistence';

interface QuantityPayload {
  productId: string;
  variantId: string | null;
  quantity: number;
}

interface VariantPayload {
  productId: string;
  variantId: string;
}

interface AdjustmentPayload {
  productId: string;
  variantId: string | null;
  amount: number;
}

export const initialState: BundleState = {
  catalog: null,
  quantities: {},
  activeVariants: {},
  activeStep: 'cameras',
  status: 'idle',
  error: null,
};

export const fetchBundleCatalog = createAsyncThunk<
  BundleCatalog,
  void,
  { rejectValue: string }
>(
  'bundle/fetchCatalog',
  async (_, { rejectWithValue }) => {
    try {
      return await getBundleCatalog();
    } catch (error) {
      return rejectWithValue(
        error instanceof Error
          ? error.message
          : 'Failed to load the product catalog.',
      );
    }
  },
);

function initializeSelections(
  state: BundleState,
  catalog: BundleCatalog,
): void {
  state.quantities = {};
  state.activeVariants = {};

  for (const product of catalog.products) {
    state.activeVariants[product.id] =
      product.variants[0]?.id ?? null;

    if (product.variants.length === 0) {
      const key = createSelectionKey(product.id, null);
      state.quantities[key] = product.minQuantity;
    }
  }

  for (const selection of catalog.initialSelection) {
    const product = catalog.products.find(
      (item) => item.id === selection.productId,
    );

    if (
      !product ||
      !isValidVariant(product, selection.variantId)
    ) {
      continue;
    }

    const key = createSelectionKey(
      selection.productId,
      selection.variantId,
    );

    state.quantities[key] = clampQuantity(
      selection.quantity,
      product.minQuantity,
      product.maxQuantity,
    );
  }
}

function updateQuantity(
  state: BundleState,
  payload: QuantityPayload,
): void {
  const { productId, variantId, quantity } = payload;

  const product = state.catalog?.products.find(
    (item) => item.id === productId,
  );

  if (!product || !isValidVariant(product, variantId)) {
    return;
  }

  const key = createSelectionKey(productId, variantId);

  state.quantities[key] = clampQuantity(
    quantity,
    product.minQuantity,
    product.maxQuantity,
  );
}

const bundleSlice = createSlice({
  name: 'bundle',
  initialState,
  reducers: {
    setQuantity(
      state,
      action: PayloadAction<QuantityPayload>,
    ) {
      updateQuantity(state, action.payload);
    },

    adjustQuantity(
      state,
      action: PayloadAction<AdjustmentPayload>,
    ) {
      const { productId, variantId, amount } =
        action.payload;

      const key = createSelectionKey(productId, variantId);
      const currentQuantity = state.quantities[key] ?? 0;

      updateQuantity(state, {
        productId,
        variantId,
        quantity: currentQuantity + amount,
      });
    },

    setActiveVariant(
      state,
      action: PayloadAction<VariantPayload>,
    ) {
      const { productId, variantId } = action.payload;

      const product = state.catalog?.products.find(
        (item) => item.id === productId,
      );

      if (product && isValidVariant(product, variantId)) {
        state.activeVariants[productId] = variantId;
      }
    },

    toggleStep(state, action: PayloadAction<Category>) {
      state.activeStep =
        state.activeStep === action.payload
          ? null
          : action.payload;
    },

    setActiveStep(
      state,
      action: PayloadAction<Category | null>,
    ) {
      state.activeStep = action.payload;
    },

    nextStep(state) {
      const steps = [...(state.catalog?.steps ?? [])].sort(
        (first, second) => first.order - second.order,
      );

      const currentIndex = steps.findIndex(
        (step) => step.id === state.activeStep,
      );

      state.activeStep = steps[currentIndex + 1]?.id ?? null;
    },

    restoreBundle(
      state,
      action: PayloadAction<SavedBundle>,
    ) {
      if (!state.catalog) {
        return;
      }

      const saved = action.payload;

      for (const product of state.catalog.products) {
        const variantIds = product.variants.length
          ? product.variants.map((variant) => variant.id)
          : [null];

        for (const variantId of variantIds) {
          const key = createSelectionKey(
            product.id,
            variantId,
          );

          const quantity = saved.quantities[key] ?? 0;

          state.quantities[key] = clampQuantity(
            quantity,
            product.minQuantity,
            product.maxQuantity,
          );
        }

        const savedVariant = saved.activeVariants[product.id];

        if (
          savedVariant !== undefined &&
          isValidVariant(product, savedVariant)
        ) {
          state.activeVariants[product.id] = savedVariant;
        }
      }

      if (
        saved.activeStep === null ||
        state.catalog.steps.some(
          (step) => step.id === saved.activeStep,
        )
      ) {
        state.activeStep = saved.activeStep;
      }
    },

    resetBundle(state) {
      if (!state.catalog) {
        return;
      }

      initializeSelections(state, state.catalog);
      state.activeStep = 'cameras';
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchBundleCatalog.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(
        fetchBundleCatalog.fulfilled,
        (state, action) => {
          state.catalog = action.payload;
          state.status = 'succeeded';
          state.error = null;

          initializeSelections(state, action.payload);
        },
      )
      .addCase(
        fetchBundleCatalog.rejected,
        (state, action) => {
          state.status = 'failed';
          state.error =
            action.payload ?? 'Something went wrong.';
        },
      );
  },
});

export const {
  setQuantity,
  adjustQuantity,
  setActiveVariant,
  toggleStep,
  setActiveStep,
  nextStep,
  resetBundle,
  restoreBundle,
} = bundleSlice.actions;

export default bundleSlice.reducer;