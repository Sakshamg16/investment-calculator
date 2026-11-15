import { useState, useRef, useEffect } from "react";
import MortgageRepaymentInputs from "./MortgageRepaymentInputs";
import CalcHeader from "../OtherLayout/CalcHeader";
import PageTitle from "../OtherLayout/PageTitle";
import {
  defaultMortgageData,
  links,
  moneyGrowth,
  homeLoan,
  homeGrowth,
} from "../../data/initialData";
import { convertToPIData, convertToMortgageTable } from "../../presentation/property";
import MortgageRepaymentOutputs from "./MortgageRepaymentOutputs";
import TableDisplay from "../DataVisualisation/TableDisplay";
import FAQSection from "../FAQ/FAQSection";
import CalculatorGrid from "../Calculators/CalculatorGrid";
import MortgageRepaymentFAQData from "../../data/MortgageRepaymentFAQData.json";
import { assets } from "../../assets/assets";
import { setFavicon } from "../../scripts/setFavicon";
import CalcFooter from "../OtherLayout/CalcFooter";

function MortgageRepaymentMain() {
  useEffect(() => {
    document.title = "Mortgage Repayment Calculator";
    setFavicon(assets.homeLoan);
  }, []);
  const calculateRef = useRef(null);
  const [mortgageData, setMortgageData] = useState(defaultMortgageData);
  const mortgageDetails = mortgageData["mortgageDetails"];
  const mortgageInputs = mortgageData["mortgageInputs"];
  const loanTermTaken = Number((mortgageDetails.loanTermTaken.years + mortgageDetails.loanTermTaken.months / 12).toFixed(2));
  const minimumRepayment = mortgageData["mortgageDetails"]["minimumRepayment"];
  const interestSaved = mortgageDetails["interestSaved"];
  const timeSaved = mortgageDetails["timeSaved"];

  const [repayment, setRepayment] = useState(minimumRepayment);

  const [labels, datasets] = convertToPIData(mortgageDetails);
  let colors = ["#451e70", "#f50707"];
  const calculators = [moneyGrowth, homeGrowth, homeLoan];

  const scrollToResults = () => {
    if (calculateRef.current) {
      calculateRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };


  return (
    <div>
      <CalcHeader links={links} />
      <div className="flex flex-col justify-center gap-[6rem] mx-auto c-mob-xs:w-[20rem] c-mob-s:w-[22rem] c-mob-md:w-[24rem] c-mob-lg:w-[28rem] c-xs:w-[35rem] c-sm:w-[45rem] c-md:w-[60rem] c-lg:w-[85rem]">
        <PageTitle
          title="Mortgage Repayment Calculator"
          subtitle="See how your homeownership journey can be accelerated with extra repayments."
        />
        <div className="flex c-mob-xs:flex-col c-lg:flex-row gap-8 c-mob-xs:items-center c-lg:items-start">
          <MortgageRepaymentInputs
            setMortgageData={setMortgageData}
            scrollToResults={scrollToResults}
            setRepayment={setRepayment}
          />
          <MortgageRepaymentOutputs
            minimumRepayment={minimumRepayment}
            loanTermTaken={loanTermTaken}
            interestSaved={interestSaved}
            timeSaved={timeSaved}
            setMortgageData={setMortgageData}
            mortgageInputs={mortgageInputs}
            labels={labels}
            datasets={datasets}
            colors={colors}
            calculateRef={calculateRef}
            setRepayment={setRepayment}
            repayment={repayment}
          />
        </div>
        <TableDisplay
          data={mortgageDetails}
          convertingFunction={convertToMortgageTable}
          title="Yearly Repayment Breakdown"
          fileName="mortgage_repayment_breakdown.csv"
        />
        <FAQSection data={MortgageRepaymentFAQData} />
        <CalculatorGrid
          calculators={calculators}
          title="Calculators that might interest you"
        />
      </div>
      <CalcFooter />
    </div>
  );
}

export default MortgageRepaymentMain;
