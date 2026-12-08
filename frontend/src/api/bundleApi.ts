import { apiClient } from './client';
import type {
  BundleCatalog,
  BundleCatalogResponse,
} from '../types/bundle';

export async function getBundleCatalog(): Promise<BundleCatalog> {
  const response = await apiClient.get<BundleCatalogResponse>(
    '/bundle/catalog',
  );

  if (!response.data.success || !response.data.data) {
    throw new Error('Unable to load the product catalog.');
  }

  return response.data.data;
}