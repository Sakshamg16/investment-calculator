import type { Calculator } from '../../data/calculators.ts';
import CalculatorContainer from './CalculatorContainer.tsx';

function CalculatorGrid({ calculators, title }: { calculators: Calculator[]; title: string }) {
  return (
    <div className="flex flex-col items-center bg-[#f9fafb] shadow-md rounded-lg p-8">
      <h3 className="text-2xl font-bold text-black mb-16">{title}</h3>
      <div className="flex flex-row justify-evenly w-full flex-wrap">
        {calculators.map((calculator) => (
          <CalculatorContainer
            key={calculator.navigateTo}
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
