import { useRef, useState } from 'react';
import { useAppSelector } from '../../hooks/useAppStore';
import {
  selectBundleTotals,
  selectCatalog,
  selectQuantities,
  selectActiveVariants,
  selectActiveStep,
} from '../../features/bundle/bundleSelectors';
import { formatPrice } from '../../utils/bundle';
import ProductImage from '../common/ProductImage';
import { saveBundle } from '../../utils/bundlePersistence';

export default function ReviewSummary() {
  const catalog = useAppSelector(selectCatalog);
  const totals = useAppSelector(selectBundleTotals);
  const quantities = useAppSelector(selectQuantities);
  const activeVariants = useAppSelector(selectActiveVariants);
  const activeStep = useAppSelector(selectActiveStep);

  const checkoutRef = useRef<HTMLDialogElement>(null);
  const [saveMessage, setSaveMessage] = useState('');

  if (!catalog) {
    return null;
  }

  const handleSave = () => {
    try {
      saveBundle({
        quantities,
        activeVariants,
        activeStep,
      });

      setSaveMessage('Your system has been saved.');
    } catch {
      setSaveMessage(
        'Unable to save your system. Please try again.',
      );
    }
  };

  return (
    <div className="review-summary">
      <div className="summary-top">
        <div className="guarantee">
          <ProductImage
            src={catalog.guarantee.image}
            alt="100% Wyze satisfaction guarantee"
            className="guarantee-image"
          />

          <div className="guarantee-copy">
            <h3>{catalog.guarantee.title}</h3>
            <p>{catalog.guarantee.description}</p>
          </div>
        </div>

        <div className="summary-pricing">
          <span
            className="financing-badge"
            title="Illustrative financing estimate"
          >
            Est. {formatPrice(Math.round(totals.total * 1919 / 18789))}/mo
          </span>

          <div className="summary-totals">
            {totals.savings > 0 && (
              <span className="summary-original-total">
                {formatPrice(totals.originalTotal)}
              </span>
            )}

            <strong className="summary-current-total">
              {formatPrice(totals.total)}
            </strong>
          </div>
        </div>
      </div>

      {totals.savings > 0 && (
        <p className="savings-message">
          Congrats! You’re saving {formatPrice(totals.savings)} on
          your security bundle!
        </p>
      )}

      <button
        type="button"
        className="primary-button checkout-button"
        onClick={() => checkoutRef.current?.showModal()}
      >
        Checkout
      </button>

      <button
        type="button"
        className="save-system-button"
        onClick={handleSave}
      >
        Save my system for later
      </button>

      <p className="save-status" role="status">
        {saveMessage}
      </p>

      <dialog ref={checkoutRef} className="checkout-dialog">
        <h2>Your security system is ready!</h2>

        <p>
          Equipment: {formatPrice(totals.equipmentTotal)}
        </p>

        <p>
          Monthly plan: {formatPrice(totals.monthlyTotal)}/mo
        </p>

        <p>
          Bundle total: <strong>{formatPrice(totals.total)}</strong>
        </p>

        <p>
          This is a checkout prototype. No payment will be collected.
        </p>

        <button
          type="button"
          className="primary-button"
          onClick={() => checkoutRef.current?.close()}
        >
          Continue building
        </button>
      </dialog>
    </div>
  );
}