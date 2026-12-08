import type {
  ReviewItem as ReviewItemType,
} from '../../types/bundle';
import { useAppDispatch } from '../../hooks/useAppStore';
import {
  adjustQuantity,
} from '../../features/bundle/bundleSlice';
import { formatPrice } from '../../utils/bundle';
import ProductImage from '../common/ProductImage';
import QuantityStepper from '../common/QuantityStepper';

interface ReviewItemProps {
  item: ReviewItemType;
  showVariant?: boolean;
}

export default function ReviewItem({
  item,
  showVariant = false,
}: ReviewItemProps) {
  const dispatch = useAppDispatch();

  const label = `${item.product.name}${
    item.variant ? ` ${item.variant.name}` : ''
  }`;

  const changeQuantity = (amount: number) => {
    dispatch(
      adjustQuantity({
        productId: item.productId,
        variantId: item.variantId,
        amount,
      }),
    );
  };

  return (
    <div className="review-item">
      <ProductImage
        src={item.product.image}
        alt={label}
        className={`review-item-image variant-${item.variantId ?? 'default'}`}
      />

      <div className="review-item-name">
        {item.product.name}

        {showVariant && item.variant && (
          <span className="review-item-variant">
            {item.variant.name}
          </span>
        )}
      </div>

      <QuantityStepper
        quantity={item.quantity}
        min={item.product.minQuantity}
        max={item.product.maxQuantity}
        label={label}
        onDecrease={() => changeQuantity(-1)}
        onIncrease={() => changeQuantity(1)}
      />

      <div className="review-item-price">
        {item.originalTotal > item.total && (
          <span className="review-original-price">
            {formatPrice(item.originalTotal)}
          </span>
        )}

        <span className="review-current-price">
          {item.total === 0
            ? 'FREE'
            : formatPrice(item.total)}
        </span>
      </div>
    </div>
  );
}