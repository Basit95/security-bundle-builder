export type Category = 'cameras' | 'plan' | 'sensors' | 'accessories';

export type BillingType = 'one-time' | 'monthly';

export interface ProductVariant {
  id: string;
  name: string;
  color: string;
  image: string;
}

export interface Product {
  id: string;
  category: Category;
  name: string;
  description: string;
  image: string;
  price: number;
  originalPrice: number | null;
  discount: number | null;
  billing: BillingType;
  minQuantity: number;
  maxQuantity: number;
  variants: ProductVariant[];
}

export interface BundleStep {
  id: Category;
  title: string;
  icon: string;
  order: number;
}

export interface BundleSelection {
  productId: string;
  variantId: string | null;
  quantity: number;
}

export interface Shipping {
  name: string;
  price: number;
  originalPrice: number;
  image: string;
}

export interface Guarantee {
  title: string;
  description: string;
  image: string;
}

export interface BundleCatalog {
  currency: string;
  steps: BundleStep[];
  products: Product[];
  initialSelection: BundleSelection[];
  shipping: Shipping;
  guarantee: Guarantee;
}

export interface BundleCatalogResponse {
  success: boolean;
  data: BundleCatalog;
}

export interface ReviewItem extends BundleSelection {
  key: string;
  product: Product;
  variant: ProductVariant | null;
  image: string;
  total: number;
  originalTotal: number;
}

export interface BundleTotals {
  total: number;
  originalTotal: number;
  savings: number;
  equipmentTotal: number;
  monthlyTotal: number;
  shippingTotal: number;
  shippingSavings: number;
}

export interface BundleState {
  catalog: BundleCatalog | null;
  quantities: Record<string, number>;
  activeVariants: Record<string, string | null>;
  activeStep: Category | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}