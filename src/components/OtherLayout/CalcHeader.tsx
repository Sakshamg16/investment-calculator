import type { NavigationLink } from '../../data/calculators.ts';
import { Link } from 'react-router-dom';
import { assets } from '../../assets/assets.ts';

function CalcHeader({ links }: { links?: NavigationLink[] }) {
  return (
    <div className="bg-[#e6ecf2] text-[#451e70] flex flex-wrap justify-between items-center gap-y-2 px-1 compact:px-7 py-4 font-bold font-sans">
      {/* Logo and Title - wrapped in Link to home ("/") */}
      <Link to="/" className="flex items-center gap-2">
        <img src={assets.growth} alt="Investulator Logo" className="h-10 w-10" />
        <div className="text-xl compact:text-2xl text-[#451e70]">Investulator</div>
      </Link>

      {links && links.length > 0 && (
        <div className="flex gap-1 compact:gap-5">
          {links.map((link) =>
            link.type === 'external' ? (
              <Link
                key={link.href}
                to={link.href}
                className="text-[#451e70] text-sm compact:text-lg px-3 py-2 rounded-md hover:bg-[#d0b3e1] transition ease-in-out duration-300"
              >
                {link.name}
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                className="text-[#451e70] text-sm compact:text-lg px-3 py-2 rounded-md hover:bg-[#d0b3e1] transition ease-in-out duration-300"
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
