import type { NavigationLink } from '../../data/calculators.ts';
import { Link } from 'react-router-dom';
import { assets } from '../../assets/assets.ts';

function CalcHeader({ links }: { links?: NavigationLink[] }) {
  return (
    <div className="bg-[#e6ecf2] text-[#451e70] flex justify-between items-center c-mob-xs:px-1 c-mob-lg:px-7 py-4 font-bold font-sans">
      {/* Logo and Title - wrapped in Link to home ("/") */}
      <Link to="/" className="flex items-center gap-2">
        <img src={assets.growth} alt="Investulator Logo" className="h-10 w-10" />
        <div className="c-mob-xs:text-xl c-mob-lg:text-2xl text-[#451e70]">Investulator</div>
      </Link>

      {links && links.length > 0 && (
        <div className="flex c-mob-xs:gap-1 c-mob-lg:gap-5">
          {links.map((link) =>
            link.type === 'external' ? (
              <Link
                key={link.href}
                to={link.href}
                className="text-[#451e70] c-mob-xs:text-sm c-mob-lg:text-lg px-3 py-2 rounded-md hover:bg-[#d0b3e1] transition ease-in-out duration-300"
              >
                {link.name}
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                className="text-[#451e70] c-mob-xs:text-sm c-mob-lg:text-lg px-3 py-2 rounded-md hover:bg-[#d0b3e1] transition ease-in-out duration-300"
              >
                {link.name}
              </a>
            )
          )}
        </div>
      )}
    </div>
  );
}

export default CalcHeader;
