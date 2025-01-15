import React, { useEffect } from "react";
import CalcHeader from "./OtherLayout/CalcHeader";
import PageTitle from "./OtherLayout/PageTitle";
import CalculatorGrid from "./Calculators/CalculatorGrid";
import { links, homeGrowth, homeLoan, moneyGrowth } from "../data/initialData";
import { assets } from "../assets/assets";
import { setFavicon } from "../scripts/setFavicon";
import CalcFooter from "./OtherLayout/CalcFooter";

function LandingPage() {
  useEffect(() => {
    document.title = "Investulator";
    setFavicon(assets.growth);
  }, []);

  const calculators = [homeGrowth, moneyGrowth, homeLoan];
  return (
    <div>
      <CalcHeader />
      <div class="c-mob-xs:w-[20rem] c-mob-s:w-[22rem] c-mob-lg:w-[28rem] c-xs:w-[35rem] c-sm:w-[45rem] c-md:w-[60rem] c-lg:w-[90rem] flex flex-col justify center mx-auto">
        <PageTitle
          title="Investulator"
          subtitle="Empowering your financial growth with insights that let your money work smarter, not harder."
        />
        <CalculatorGrid
          calculators={calculators}
          title="Transform Numbers into Insights: Explore our Calculators"
        />
      </div>
      <CalcFooter />
    </div>
  );
}

export default LandingPage;
