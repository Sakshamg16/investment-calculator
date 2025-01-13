import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import CompoundInterestDisplay from "./components/CompoundInterestPage/CompoundInterestDisplay";
import PropertyMain from "./components/PropertyPage/PropertyMain";
import ScrollToTop from "./components/OtherLayout/ScrollToTop";
import MortgageRepaymentMain from "./components/MortgageRepaymentPage/MortgageRepaymentMain";
import LandingPage from "./components/LandingPage";
import TOS from "./components/OtherLayout/TOS";
import "./index.css";

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/compound-interest-calculator"
          element={<CompoundInterestDisplay />}
        />
        <Route path="/property-growth-calculator" element={<PropertyMain />} />
        <Route
          path="/mortgage-repayment-calculator"
          element={<MortgageRepaymentMain />}
        />
        <Route path="/tos" element={<TOS />} />
      </Routes>
    </Router>
  );
}
export default App;
