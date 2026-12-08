import { useAppSelector } from '../../hooks/useAppStore';
import {
  selectCatalog,
  selectGroupedReviewItems,
} from '../../features/bundle/bundleSelectors';
import type { Category } from '../../types/bundle';
import { formatPrice } from '../../utils/bundle';
import ProductImage from '../common/ProductImage';
import ReviewItem from './ReviewItem';
import ReviewSummary from './ReviewSummary';

const reviewCategories: {
  id: Category;
  title: string;
}[] = [
  { id: 'cameras', title: 'Cameras' },
  { id: 'sensors', title: 'Sensors' },
  { id: 'accessories', title: 'Accessories' },
  { id: 'plan', title: 'Plan' },
];

export default function ReviewPanel() {
  const catalog = useAppSelector(selectCatalog);
  const groups = useAppSelector(selectGroupedReviewItems);

  if (!catalog) {
    return null;
  }

  return (
    <aside className="review-panel" aria-label="Bundle review">
      <div className="review-details">
        <div className="review-eyebrow">Review</div>

        <header className="review-header">
          <h2>Your security system</h2>
          <p>
            Review your personalized protection system designed to
            keep what matters most safe.
          </p>
        </header>

        <div className="review-groups">
          {reviewCategories.map((category) => {
            const items = groups[category.id];

            if (items.length === 0) {
              return null;
            }

            return (
              <section
                className={`review-group review-group-${category.id}`}
                key={category.id}
              >
                <h3 className="review-category-title">
                  {category.title}
                </h3>

                {items.map((item) =>
                  category.id === 'plan' ? (
                    <div className="review-plan" key={item.key}>
                      <div className="review-plan-name">
                        <ProductImage
                          src={item.image}
                          alt=""
                          className="plan-image"
                        />
                      </div>

                      <div className="review-item-price">
                        {item.originalTotal > item.total && (
                          <span className="review-original-price">
                            {formatPrice(item.originalTotal)}/mo
                          </span>
                        )}

                        <span className="review-current-price">
                          {formatPrice(item.total)}/mo
                        </span>
                      </div>
                    </div>
                  ) : (
                    <ReviewItem
                      key={item.key}
                      item={item}
                      showVariant={
                        items.filter(
                          (line) => line.productId === item.productId,
                        ).length > 1 ||
                        item.variantId !== (
                          item.product.variants[0]?.id ?? null
                        )
                      }
                    />
                  ),
                )}
              </section>
            );
          })}
        </div>

        <div className="review-shipping">
          <ProductImage
            src={catalog.shipping.image}
            alt=""
            className="review-item-image"
          />

          <span>{catalog.shipping.name}</span>

          <div className="review-item-price">
            {catalog.shipping.originalPrice > catalog.shipping.price && (
              <span className="review-original-price">
                {formatPrice(catalog.shipping.originalPrice)}
              </span>
            )}

            <span className="review-current-price">
              {catalog.shipping.price === 0
                ? 'FREE'
                : formatPrice(catalog.shipping.price)}
            </span>
          </div>
        </div>
      </div>

      <ReviewSummary />
    </aside>
  );
}