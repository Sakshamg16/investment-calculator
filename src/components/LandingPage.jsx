import React, { useEffect } from "react";
import CalcHeader from "./CalcHeader";
import PageTitle from "./PageTitle";
import CalculatorGrid from "./CalculatorGrid";
import { links, homeGrowth, homeLoan, moneyGrowth } from "../data/initialData";
import { assets } from "../assets/assets";
import { setFavicon } from "../scripts/setFavicon";

function LandingPage() {
  useEffect(() => {
    document.title = "Investulator";
    setFavicon(assets.growth);
  }, []);

  const calculators = [homeGrowth, moneyGrowth, homeLoan];
  return (
    <div>
      <CalcHeader links={links} />
      <div className="landing-page">
        <PageTitle
          title="Investulator"
          subtitle=" Empowering your financial growth with insights that let your money work smarter, not harder."
        />
        <CalculatorGrid
          calculators={calculators}
          title="Transform Numbers into Insights: Explore our Calculators"
        />
      </div>
    </div>
  );
}

export default LandingPage;
