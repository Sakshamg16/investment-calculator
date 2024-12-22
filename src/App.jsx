import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import CompoundInterestDisplay from "./components/CompoundInterestDisplay";
import CalcHeader from "./components/CalcHeader";
import PropertyMain from "./components/PropertyMain";

import "./index.css";
/* <CalcHeader link1="Home" link2="FAQ" */

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<PropertyMain />} />
        <Route
          path="/compound-interest-calculator"
          element={<CompoundInterestDisplay />}
        />
      </Routes>
    </Router>
  );
}
export default App;
