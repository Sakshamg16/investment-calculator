import React, { useEffect, useState } from "react";
import PropertyInputAndResult from "./PropertyInputAndResult";
import { setFavicon } from "../../scripts/setFavicon";
import {
  calculatePropertyGrowth,
  convertToIOData,
  convertToPIData,
  convertToCashflowData,
  convertToPropertyTable,
} from "../../scripts/propertyCalculations";
import {
  initialPropertyData,
  links,
  homeGrowth,
  homeLoan,
  moneyGrowth,
} from "../../data/initialData";
import CalcSlider from "../Inputs/CalcSlider";
import CalcLineChart from "../DataVisualisation/CalcLineChart";
import CalcStackedChart from "../DataVisualisation/CalcStackedChart";
import TableDisplay from "../DataVisualisation/TableDisplay";
import PageTitle from "../OtherLayout/PageTitle";
import PropertyGrowthFAQData from "../../data/PropertyGrowthFAQData.json";
import FAQSection from "../FAQ/FAQSection";
import CalculatorGrid from "../Calculators/CalculatorGrid";
import CalcHeader from "../OtherLayout/CalcHeader";
import { assets } from "../../assets/assets";
import CalcFooter from "../OtherLayout/CalcFooter";

function PropertyMain() {
  useEffect(() => {
    document.title = "Property Growth Calculator";
    setFavicon(assets.homeGrowth);
  }, []);

  const [propertyData, setPropertyData] = useState(initialPropertyData);

  console.log(propertyData);

  let propertyInputData = propertyData["propertyInputData"];
  let propertyGrowthData = propertyData["propertyGrowthData"];

  let minRepayment = propertyGrowthData[0]["minimumRepayment"];
  let maxRepayment = Math.round((minRepayment * 4) / 1000) * 1000;

  const [timeframe, setTimeframe] = useState(10);
  const [newRepayment, setNewRepayment] = useState(minRepayment);

  let loanTermTaken = propertyGrowthData[timeframe - 1].loanTermTaken.years;

  let netProfit = propertyGrowthData[timeframe - 1].netProfit;
  let equityInProperty = propertyGrowthData[timeframe - 1].equityInProperty;
  let totalInterestPaid = propertyGrowthData[timeframe - 1].totalInterestPaid;
  let propertyPrice =
    propertyGrowthData[timeframe - 1].appreciatedPropertyPrice;

  const handleTimeframeChange = (value) => {
    setTimeframe(value);
  };
  const handleRepaymentChange = (value) => {
    setNewRepayment(value);
    let newPropertyGrowthData = calculatePropertyGrowth(
      propertyInputData,
      newRepayment
    );
    loanTermTaken = newPropertyGrowthData[0].loanTermTaken.years;
    let newPropertyData = {
      propertyInputData: propertyInputData,
      propertyGrowthData: newPropertyGrowthData,
    };
    setPropertyData(newPropertyData);
    let newTimeframe = newPropertyGrowthData.length;
    if (newTimeframe <= timeframe) {
      setTimeframe(newTimeframe);
    }
  };

  let IOData = convertToIOData(propertyData);
  let IOColors = ["#F5B041", "#451e70", "#f50707"];
  let IOLabels = ["Net Profit", "Equity in Property", "Total Cost"];

  const [PILabels, PIDatasets] = convertToPIData(propertyData);
  let PIColors = ["#451e70", "#f50707"];

  const cashflowData = convertToCashflowData(propertyData);
  const cashflowColors = ["#F5B041", "#451e70", "#f50707"];
  const cashflowLabels = ["Cashflow", "Annual Rental Income", "Annual Costs"];

  const calculators = [moneyGrowth, homeLoan, homeGrowth];

  console.log(loanTermTaken);

  return (
    <div>
      <CalcHeader links={links} />
      <div className="flex flex-col justify-center mx-auto c-mob-xs:w-[20rem] c-mob-s:w-[22rem] c-mob-md:w-[24rem] c-mob-lg:w-[28rem] c-xs:w-[35rem] c-sm:w-[45rem] c-md:w-[60rem] c-lg:w-[90rem]">
        <PageTitle
          title="Property Growth Calculator"
          subtitle="Plan smarter, invest better – understand how your property’s value can grow over time."
        />
        <PropertyInputAndResult
          setPropertyData={setPropertyData}
          timeframe={timeframe}
          netProfit={netProfit}
          equityInProperty={equityInProperty}
          totalInterestPaid={totalInterestPaid}
          propertyPrice={propertyPrice}
          setTimeframe={setTimeframe}
          currentRepayment={newRepayment}
        />
        <div className="flex c-mob-xs:flex-col c-lg:flex-row gap-12">
          <CalcSlider
            startRange={1}
            endRange={Number(loanTermTaken)}
            sliderColor="#451e70"
            title="Investment Timeframe (Years)"
            onChangeFunction={handleTimeframeChange}
            startValue={10}
          />
          <CalcSlider
            startRange={Number(minRepayment)}
            endRange={Number(maxRepayment)}
            sliderColor="#451e70"
            title={
              propertyInputData["repaymentFrequency"] +
              " Mortgage Repayment (starting at min)"
            }
            onChangeFunction={handleRepaymentChange}
            startValue={Number(minRepayment)}
          />
        </div>
        <div className="w-full mt-20">
          <CalcLineChart
            data={IOData}
            xTitle="Years"
            yTitle="Value ($)"
            colors={IOColors}
            labels={IOLabels}
            height="700px"
            title="Property Investment Overview"
          />
        </div>
        <div className="w-full mt-20">
          <CalcStackedChart
            labels={PILabels}
            datasets={PIDatasets}
            colors={PIColors}
            x_title="Years"
            height="44rem"
            title="Principal vs Interest paid over the Years"
            stacked_title=" Total Paid"
          />
        </div>
        {propertyInputData["propertyPurchaseReason"] == "Investment" && (
          <div className="w-full mt-20">
            <CalcLineChart
              data={cashflowData}
              xTitle="Years"
              yTitle="Value ($)"
              colors={cashflowColors}
              labels={cashflowLabels}
              height="700px"
              title="Yearly Cashflow"
            />
          </div>
        )}
        <div className="w-full mt-20">
          <TableDisplay
            convertingFunction={convertToPropertyTable}
            data={propertyData}
            title="Yearly Property Breakdown"
            fileName="property_breakdown.csv"
          />
        </div>
        <div className="w-full mt-20">
          <FAQSection data={PropertyGrowthFAQData} />
        </div>
        <div className="w-full mt-20">
          <CalculatorGrid
            calculators={calculators}
            title="Calculators that might interest you"
          />
        </div>
      </div>
      <CalcFooter />
    </div>
  );
}

export default PropertyMain;
