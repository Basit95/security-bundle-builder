import {
  useAppDispatch,
  useAppSelector,
} from '../../hooks/useAppStore';
import {
  selectActiveStep,
  selectCatalog,
  selectSelectedCounts,
} from '../../features/bundle/bundleSelectors';
import {
  nextStep,
  toggleStep,
} from '../../features/bundle/bundleSlice';
import AccordionStep from './AccordionStep';
import ProductCard from './ProductCard';

export default function BundleBuilder() {
  const dispatch = useAppDispatch();
  const catalog = useAppSelector(selectCatalog);
  const activeStep = useAppSelector(selectActiveStep);
  const selectedCounts = useAppSelector(selectSelectedCounts);

  if (!catalog) {
    return null;
  }

  const steps = [...catalog.steps].sort(
    (first, second) => first.order - second.order,
  );

  return (
    <div className="bundle-builder">
      {steps.map((step, index) => {
        const products = catalog.products.filter(
          (product) => product.category === step.id,
        );

        const followingStep = steps[index + 1];

        return (
          <AccordionStep
            key={step.id}
            step={step}
            totalSteps={steps.length}
            expanded={activeStep === step.id}
            selectedCount={selectedCounts[step.id]}
            onToggle={() => dispatch(toggleStep(step.id))}
          >
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>

            <div className="accordion-footer">
              <button
                type="button"
                className="next-step-button"
                onClick={() => dispatch(nextStep())}
              >
                {followingStep
                  ? `Next: ${followingStep.title}`
                  : 'Review your system'}
              </button>
            </div>
          </AccordionStep>
        );
      })}
    </div>
  );
}