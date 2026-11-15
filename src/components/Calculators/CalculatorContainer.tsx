import type { Calculator } from '../../data/calculators.ts';
import { Link } from 'react-router-dom';
import { assets } from '../../assets/assets.ts';

function CalculatorContainer({
  logoKey,
  name,
  description,
  navigateTo,
  bgColor,
}: Calculator & { bgColor?: string }) {
  return (
    <Link
      to={navigateTo}
      // `target="_self"` is implicit by default, so you can omit it
      className={`flex flex-col items-center text-center border-4 rounded-lg p-5 
      transition-transform ease-in-out duration-200 cursor-pointer shadow-md 
      max-w-[20rem] m-4 hover:bg-[#e6ecf2] hover:-translate-y-1 hover:shadow-lg`}
      style={{ backgroundColor: bgColor, borderColor: '#451e70' }}
    >
      <div className="mb-4 h-12 w-24">
        <img src={assets[logoKey]} alt={`${name} logo`} className="w-[70px]" />
      </div>
      <h2 className="text-[1.5rem] font-bold text-[#451e70]">{name}</h2>
      <p className="text-[1rem] text-[#64748b]">{description}</p>
    </Link>
  );
}

export default CalculatorContainer;
