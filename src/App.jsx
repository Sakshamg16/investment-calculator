import React from "react";
import CompoundInterestDisplay from "./components/CompoundInterestDisplay";
import CalcHeader from "./components/CalcHeader";

import "./index.css";

function App() {
  return (
    <div>
      <CalcHeader link1="Home" link2="FAQ" />
      <CompoundInterestDisplay />
    </div>
  );
}
export default App;
