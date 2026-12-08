import { useEffect } from 'react';
import { LoaderCircle, AlertCircle } from 'lucide-react';
import {
  useAppDispatch,
  useAppSelector,
} from './hooks/useAppStore';
import {
  selectBundleError,
  selectBundleStatus,
} from './features/bundle/bundleSelectors';
import {
  initializeBundle,
} from './features/bundle/initializeBundle';
import { store } from './store';
import BundleBuilder from './components/builder/BundleBuilder';
import ReviewPanel from './components/review/ReviewPanel';
import './styles/bundle.css';

export default function App() {
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectBundleStatus);
  const error = useAppSelector(selectBundleError);

  useEffect(() => {
    if (store.getState().bundle.status === 'idle') {
      void initializeBundle(dispatch);
    }
  }, [dispatch]);

  if (status === 'idle' || status === 'loading') {
    return (
      <main className="application-status" role="status">
        <LoaderCircle size={32} className="loading-spinner" />

        <h1>Loading your security system</h1>

        <p>Please wait while we prepare your bundle.</p>
      </main>
    );
  }

  if (status === 'failed') {
    return (
      <main className="application-status" role="alert">
        <AlertCircle size={36} />

        <h1>Unable to load your security system</h1>

        <p>{error}</p>

        <button
          type="button"
          className="primary-button"
          onClick={() => void initializeBundle(dispatch)}
        >
          Try again
        </button>
      </main>
    );
  }

  return (
    <main className="bundle-page">
      <h1 className="mobile-page-title">
        Let’s get started!
      </h1>

      <div className="bundle-layout">
        <BundleBuilder />
        <ReviewPanel />
      </div>
    </main>
  );
}