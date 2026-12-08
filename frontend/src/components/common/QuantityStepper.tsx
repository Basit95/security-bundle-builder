import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  quantity: number;
  min?: number;
  max?: number;
  label: string;
  onDecrease: () => void;
  onIncrease: () => void;
}

export default function QuantityStepper({
  quantity,
  min = 0,
  max = 99,
  label,
  onDecrease,
  onIncrease,
}: QuantityStepperProps) {
  return (
    <div
      className="quantity-stepper"
      role="group"
      aria-label={`${label} quantity`}
    >
      <button
        type="button"
        className="quantity-button"
        disabled={quantity <= min}
        onClick={onDecrease}
        aria-label={`Decrease ${label} quantity`}
      >
        <Minus size={12} strokeWidth={1.8} />
      </button>

      <span className="quantity-value" aria-live="polite">
        {quantity}
      </span>

      <button
        type="button"
        className="quantity-button"
        disabled={quantity >= max}
        onClick={onIncrease}
        aria-label={`Increase ${label} quantity`}
      >
        <Plus size={12} strokeWidth={1.8} />
      </button>
    </div>
  );
}