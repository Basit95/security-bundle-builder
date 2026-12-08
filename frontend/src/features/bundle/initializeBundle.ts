import type { AppDispatch } from '../../store';
import { loadSavedBundle } from '../../utils/bundlePersistence';
import {
  fetchBundleCatalog,
  restoreBundle,
} from './bundleSlice';

export async function initializeBundle(
  dispatch: AppDispatch,
): Promise<void> {
  const result = await dispatch(fetchBundleCatalog());

  if (fetchBundleCatalog.fulfilled.match(result)) {
    const savedBundle = loadSavedBundle();

    if (savedBundle) {
      dispatch(restoreBundle(savedBundle));
    }
  }
}