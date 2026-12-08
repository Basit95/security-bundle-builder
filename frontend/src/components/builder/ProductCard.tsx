import { useRef } from 'react';
import type { Product } from '../../types/bundle';
import {
  useAppDispatch,
  useAppSelector,
} from '../../hooks/useAppStore';
import {
  adjustQuantity,
  setActiveVariant,
} from '../../features/bundle/bundleSlice';
import {
  selectActiveVariants,
  selectQuantities,
} from '../../features/bundle/bundleSelectors';
import {
  createSelectionKey,
  formatPrice,
} from '../../utils/bundle';
import ProductImage from '../common/ProductImage';
import QuantityStepper from '../common/QuantityStepper';
import VariantSelector from './VariantSelector';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({
  product,
}: ProductCardProps) {
  const dispatch = useAppDispatch();
  const quantities = useAppSelector(selectQuantities);
  const activeVariants = useAppSelector(selectActiveVariants);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const activeVariantId = activeVariants[product.id] ?? null;

  const variant = product.variants.find(
    (item) => item.id === activeVariantId,
  );

  const selectionKey = createSelectionKey(
    product.id,
    activeVariantId,
  );

  const quantity = quantities[selectionKey] ?? 0;

  const variantIds = product.variants.length
    ? product.variants.map((item) => item.id)
    : [null];

  const selected = variantIds.some(
    (variantId) =>
      (quantities[
        createSelectionKey(product.id, variantId)
      ] ?? 0) > 0,
  );

  const suffix = product.billing === 'monthly' ? '/mo' : '';

  const changeQuantity = (amount: number) => {
    dispatch(
      adjustQuantity({
        productId: product.id,
        variantId: activeVariantId,
        amount,
      }),
    );
  };

  return (
    <article
      className={`product-card ${
        selected ? 'is-selected' : ''
      }`}
    >
      {product.discount !== null && (
        <span className="discount-badge">
          Save {product.discount}%
        </span>
      )}

      <ProductImage
        src={product.image}
        alt={`${product.name}${variant ? ` - ${variant.name}` : ''}`}
        className={`product-card-image variant-${activeVariantId ?? 'default'}`}
      />

      <div className="product-card-content">
        <h3 className="product-card-title">
          {product.name}
        </h3>

        <p className="product-description">
          {product.description}{' '}
          <button
            type="button"
            className="learn-more"
            onClick={() => dialogRef.current?.showModal()}
          >
            Learn More
          </button>
        </p>

        <VariantSelector
          variants={product.variants}
          activeVariant={activeVariantId}
          productName={product.name}
          onChange={(variantId) =>
            dispatch(
              setActiveVariant({
                productId: product.id,
                variantId,
              }),
            )
          }
        />

        <div className="product-card-footer">
          <QuantityStepper
            quantity={quantity}
            min={product.minQuantity}
            max={product.maxQuantity}
            label={`${product.name}${variant ? ` ${variant.name}` : ''}`}
            onDecrease={() => changeQuantity(-1)}
            onIncrease={() => changeQuantity(1)}
          />

          <div className="product-price">
            {product.originalPrice !== null && (
              <span className="product-original-price">
                {formatPrice(product.originalPrice)}
                {suffix}
              </span>
            )}

            <span className="product-current-price">
              {product.price === 0
                ? 'FREE'
                : `${formatPrice(product.price)}${suffix}`}
            </span>
          </div>
        </div>
      </div>

      <dialog ref={dialogRef} className="product-dialog">
        <h2>{product.name}</h2>
        <ProductImage
          src={product.image}
          alt={product.name}
          className={`dialog-product-image variant-${activeVariantId ?? 'default'}`}
        />
        <p>{product.description}</p>
        <button
          type="button"
          className="primary-button"
          onClick={() => dialogRef.current?.close()}
        >
          Close
        </button>
      </dialog>
    </article>
  );
}