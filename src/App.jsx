import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import CompoundInterestDisplay from "./components/CompoundInterestDisplay";
import PropertyMain from "./components/PropertyMain";
import ScrollToTop from "./components/ScrollToTop";
import MortgageRepaymentMain from "./components/MortgageRepaymentMain";

import "./index.css";

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<PropertyMain />} />
        <Route
          path="/compound-interest-calculator"
          element={<CompoundInterestDisplay />}
        />
        <Route
          path="/mortgage-repayment-calculator"
          element={<MortgageRepaymentMain />}
        />
      </Routes>
    </Router>
  );
}
export default App;
