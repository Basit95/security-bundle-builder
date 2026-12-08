import type { BundleState, Category } from '../types/bundle';

export const BUNDLE_STORAGE_KEY = 'security-bundle:v1';

export interface SavedBundle {
  version: 1;
  quantities: Record<string, number>;
  activeVariants: Record<string, string | null>;
  activeStep: Category | null;
}

const categories: Category[] = [
  'cameras',
  'plan',
  'sensors',
  'accessories',
];

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

export function parseSavedBundle(
  raw: string | null,
): SavedBundle | null {
  if (!raw) {
    return null;
  }

  try {
    const data: unknown = JSON.parse(raw);

    if (
      !isRecord(data) ||
      data.version !== 1 ||
      !isRecord(data.quantities) ||
      !isRecord(data.activeVariants)
    ) {
      return null;
    }

    const quantities: Record<string, number> =
      Object.fromEntries(
        Object.entries(data.quantities).filter(
          (entry): entry is [string, number] =>
            typeof entry[1] === 'number' &&
            Number.isSafeInteger(entry[1]) &&
            entry[1] >= 0,
        ),
      );

    const activeVariants: Record<string, string | null> =
      Object.fromEntries(
        Object.entries(data.activeVariants).filter(
          (entry): entry is [string, string | null] =>
            typeof entry[1] === 'string' ||
            entry[1] === null,
        ),
      );

    const activeStep =
      data.activeStep === null
        ? null
        : categories.includes(data.activeStep as Category)
          ? (data.activeStep as Category)
          : 'cameras';

    return {
      version: 1,
      quantities,
      activeVariants,
      activeStep,
    };
  } catch {
    return null;
  }
}

export function loadSavedBundle(): SavedBundle | null {
  try {
    return parseSavedBundle(
      localStorage.getItem(BUNDLE_STORAGE_KEY),
    );
  } catch {
    return null;
  }
}

export function saveBundle(
  state: Pick<
    BundleState,
    'quantities' | 'activeVariants' | 'activeStep'
  >,
): void {
  const data: SavedBundle = {
    version: 1,
    quantities: state.quantities,
    activeVariants: state.activeVariants,
    activeStep: state.activeStep,
  };

  localStorage.setItem(
    BUNDLE_STORAGE_KEY,
    JSON.stringify(data),
  );
}