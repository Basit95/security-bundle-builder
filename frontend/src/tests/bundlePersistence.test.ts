import { describe, expect, it } from 'vitest';
import {
  parseSavedBundle,
} from '../utils/bundlePersistence';

describe('Bundle persistence', () => {
  const savedBundle = {
    version: 1,
    quantities: {
      'camera:white': 2,
      'camera:black': 3,
      'hub:default': 1,
    },
    activeVariants: {
      camera: 'black',
      hub: null,
    },
    activeStep: 'sensors',
  };

  it('restores a valid saved configuration', () => {
    expect(
      parseSavedBundle(JSON.stringify(savedBundle)),
    ).toEqual(savedBundle);
  });

  it('handles missing saved data', () => {
    expect(parseSavedBundle(null)).toBeNull();
  });

  it('handles corrupted JSON', () => {
    expect(parseSavedBundle('{invalid')).toBeNull();
  });

  it('rejects unsupported storage versions', () => {
    expect(
      parseSavedBundle(
        JSON.stringify({
          ...savedBundle,
          version: 2,
        }),
      ),
    ).toBeNull();
  });

  it('ignores invalid quantities', () => {
    const result = parseSavedBundle(
      JSON.stringify({
        ...savedBundle,
        quantities: {
          valid: 2,
          negative: -5,
          decimal: 1.5,
          invalid: 'three',
        },
      }),
    );

    expect(result?.quantities).toEqual({
      valid: 2,
    });
  });

  it('ignores invalid active variants', () => {
    const result = parseSavedBundle(
      JSON.stringify({
        ...savedBundle,
        activeVariants: {
          camera: 'black',
          invalid: 123,
        },
      }),
    );

    expect(result?.activeVariants).toEqual({
      camera: 'black',
    });
  });

  it('preserves a collapsed accordion', () => {
    const result = parseSavedBundle(
      JSON.stringify({
        ...savedBundle,
        activeStep: null,
      }),
    );

    expect(result?.activeStep).toBeNull();
  });

  it('falls back to cameras for an invalid step', () => {
    const result = parseSavedBundle(
      JSON.stringify({
        ...savedBundle,
        activeStep: 'invalid',
      }),
    );

    expect(result?.activeStep).toBe('cameras');
  });
});