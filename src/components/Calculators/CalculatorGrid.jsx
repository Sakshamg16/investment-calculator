import React from "react";
import CalculatorContainer from "./CalculatorContainer"; // Assuming you already have this component

function CalculatorGrid({ calculators, title }) {
  return (
    <div class="flex flex-col items-center bg-[#f9fafb] shadow-md rounded-lg p-8">
      <h3 class="text-2xl font-bold text-black mb-16">{title}</h3>
      <div class="flex flex-row justify-evenly w-full flex-wrap">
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
