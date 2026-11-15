import { lazy, Suspense } from 'react';
import RouteErrorBoundary from './components/OtherLayout/RouteErrorBoundary.tsx';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ScrollToTop from './components/OtherLayout/ScrollToTop.tsx';
import LandingPage from './components/LandingPage.tsx';
import './index.css';

const CompoundInterestDisplay = lazy(
  () => import('./components/CompoundInterestPage/CompoundInterestDisplay.tsx')
);
const PropertyMain = lazy(() => import('./components/PropertyPage/PropertyMain.tsx'));
const MortgageRepaymentMain = lazy(
  () => import('./components/MortgageRepaymentPage/MortgageRepaymentMain.tsx')
);
const TOS = lazy(() => import('./components/OtherLayout/TOS.tsx'));

function App() {
  return (
    <Router>
      <ScrollToTop />
      <RouteErrorBoundary>
        <Suspense
          fallback={
            <p role="status" className="p-8 text-center text-[#451e70]">
              Loading calculator…
            </p>
          }
        >
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/compound-interest-calculator" element={<CompoundInterestDisplay />} />
            <Route path="/property-growth-calculator" element={<PropertyMain />} />
            <Route path="/mortgage-repayment-calculator" element={<MortgageRepaymentMain />} />
            <Route path="/tos" element={<TOS />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </RouteErrorBoundary>
    </Router>
  );
}
export default App;
