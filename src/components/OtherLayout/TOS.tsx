import type { NavigationLink } from '../../data/calculators.ts';
import { useEffect } from 'react';
import termsData from '../../data/TOS.json';
import { assets } from '../../assets/assets.ts';
import { setFavicon } from '../../scripts/setFavicon.ts';
import CalcHeader from './CalcHeader.tsx';

function TOS() {
  const renderAnswer = (text: string) => <span className="whitespace-pre-line">{text}</span>;

  useEffect(() => {
    document.title = 'Terms of Service';
    setFavicon(assets.growth);
  }, []);

  const links: NavigationLink[] = [{ name: 'Home', href: '/', type: 'external' }];

  return (
    <div>
      <CalcHeader links={links} />
      <div className="p-6 max-w-4xl mx-auto">
        <h1 className="text-[#451e70] text-4xl font-bold text-center mb-8">Terms of Service</h1>
        <div className="space-y-8">
          {termsData.map((section) => (
            <div key={section.heading}>
              <h2 className="text-[#451e70] text-2xl font-semibold mb-4 text-center c-md:text-left">
                {section.heading}
              </h2>
              <p className="text-black text-base leading-relaxed">{renderAnswer(section.text)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default TOS;
