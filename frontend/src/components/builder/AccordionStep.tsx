import {
  Webcam,
  Shield,
  Radar,
  Grid3X3,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { BundleStep } from '../../types/bundle';

const stepIcons = {
  cameras: Webcam,
  plan: Shield,
  sensors: Radar,
  accessories: Grid3X3,
};

interface AccordionStepProps {
  step: BundleStep;
  totalSteps: number;
  expanded: boolean;
  selectedCount: number;
  onToggle: () => void;
  children: ReactNode;
}

export default function AccordionStep({
  step,
  totalSteps,
  expanded,
  selectedCount,
  onToggle,
  children,
}: AccordionStepProps) {
  const Icon = stepIcons[step.id];

  return (
    <section
      className={`accordion-step ${
        expanded ? 'is-expanded' : ''
      }`}
    >
      <div className="step-eyebrow">
        Step {step.order} of {totalSteps}
      </div>

      <h2 className="accordion-heading">
        <button
          type="button"
          id={`step-trigger-${step.id}`}
          className="accordion-trigger"
          aria-expanded={expanded}
          aria-controls={`step-panel-${step.id}`}
          onClick={onToggle}
        >
          <span className="accordion-title">
            <Icon
              className="step-icon"
              size={25}
              strokeWidth={1.25}
            />
            <span>{step.title}</span>
          </span>

          <span className="accordion-indicator">
            <span className="selected-count">
              {selectedCount} selected
            </span>

            {expanded ? (
              <ChevronUp size={15} strokeWidth={2.5} />
            ) : (
              <ChevronDown size={15} strokeWidth={2.5} />
            )}
          </span>
        </button>
      </h2>

      <div
        id={`step-panel-${step.id}`}
        role="region"
        aria-labelledby={`step-trigger-${step.id}`}
        hidden={!expanded}
        className="accordion-content"
      >
        {expanded && children}
      </div>
    </section>
  );
}