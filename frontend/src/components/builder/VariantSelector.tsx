import type { ProductVariant } from '../../types/bundle';
import ProductImage from '../common/ProductImage';

interface VariantSelectorProps {
  variants: ProductVariant[];
  activeVariant: string | null;
  productName: string;
  onChange: (variantId: string) => void;
}

export default function VariantSelector({
  variants,
  activeVariant,
  productName,
  onChange,
}: VariantSelectorProps) {
  if (variants.length === 0) {
    return null;
  }

  return (
    <div
      className="variant-selector"
      role="group"
      aria-label={`${productName} colors`}
    >
      {variants.map((variant) => (
        <button
          key={variant.id}
          type="button"
          className={`variant-chip ${
            activeVariant === variant.id ? 'is-active' : ''
          }`}
          aria-pressed={activeVariant === variant.id}
          aria-label={`${productName} ${variant.name}`}
          onClick={() => onChange(variant.id)}
        >
          <ProductImage
            src={variant.image}
            alt=""
            className={`variant-image variant-${variant.id}`}
          />

          <span>{variant.name}</span>
        </button>
      ))}
    </div>
  );
}