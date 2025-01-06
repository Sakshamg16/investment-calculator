import React from "react";
import CalculatorContainer from "./CalculatorContainer"; // Assuming you already have this component

function CalculatorGrid({ calculators, title }) {
  return (
    <div className="calculators-section">
      <h3 className="calculator-section-title">{title}</h3>
      <div className="calculator-grid">
        {calculators.map((calculator, index) => (
          <CalculatorContainer
            key={index}
            logoKey={calculator.logoKey}
            name={calculator.name}
            description={calculator.description}
            navigateTo={calculator.navigateTo}
          />
        ))}
      </div>
    </div>
  );
}

export default CalculatorGrid;
