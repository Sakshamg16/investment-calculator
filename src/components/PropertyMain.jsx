import React, { useEffect, useState } from "react";
import PropertyInputAndResult from "./PropertyInputAndResult";
import { setFavicon } from "../scripts/setFavicon";
import {
  calculatePropertyGrowth,
  convertToIOData,
  convertToPIData,
  convertToCashflowData,
  convertToPropertyTable,
} from "../scripts/propertyCalculations";
import {
  initialPropertyData,
  links,
  homeGrowth,
  homeLoan,
  moneyGrowth,
} from "../data/initialData";
import CalcSlider from "./CalcSlider";
import CalcLineChart from "./CalcLineChart";
import CalcStackedChart from "./CalcStackedChart";
import TableDisplay from "./TableDisplay";
import PageTitle from "./PageTitle";
import PropertyGrowthFAQData from "../data/PropertyGrowthFAQData.json";
import FAQSection from "./FAQSection";
import CalculatorGrid from "./CalculatorGrid";
import CalcHeader from "./CalcHeader";
import { assets } from "../assets/assets";

function PropertyMain() {
  useEffect(() => {
    document.title = "Property Growth Calculator";
    setFavicon(assets.homeGrowth);
  }, []);

  const [propertyData, setPropertyData] = useState(initialPropertyData);

  let propertyInputData = propertyData["propertyInputData"];
  let propertyGrowthData = propertyData["propertyGrowthData"];

  let minRepayment = propertyGrowthData[0]["minimumRepayment"];
  let maxRepayment = Math.round((minRepayment * 5) / 1000) * 1000;

  const [timeframe, setTimeframe] = useState(10);
  const [newRepayment, setNewRepayment] = useState(minRepayment);

  let loanTermTaken = propertyGrowthData[timeframe - 1]["loanTermTaken"];

  let netProfit = propertyGrowthData[timeframe - 1]["netProfit"];
  let equityInProperty = propertyGrowthData[timeframe - 1]["equityInProperty"];
  let totalInterestPaid =
    propertyGrowthData[timeframe - 1]["totalInterestPaid"];
  let propertyPrice =
    propertyGrowthData[timeframe - 1]["appreciatedPropertyPrice"];

  const handleTimeframeChange = (value) => {
    setTimeframe(value);
  };
  const handleRepaymentChange = (value) => {
    setNewRepayment(value);
    let newPropertyGrowthData = calculatePropertyGrowth(
      propertyInputData,
      newRepayment
    );
    loanTermTaken = newPropertyGrowthData[0]["loanTermTaken"];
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

  return (
    <div>
      <CalcHeader links={links} />
      <div className="property-main">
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
        />
        <div className="property-sliders">
          <CalcSlider
            startRange={1}
            endRange={Number(loanTermTaken)}
            sliderColor="#451e70"
            title="Investment Timeframe (Years)"
            onChangeFunction={handleTimeframeChange}
          />
          <CalcSlider
            startRange={Number(minRepayment)}
            endRange={Number(maxRepayment)}
            sliderColor="#451e70"
            title="Monthly Mortgage Repayment (starting at min)"
            onChangeFunction={handleRepaymentChange}
          />
        </div>
        <div className="io-property-graph">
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
        <div className="pi-property-graph">
          <CalcStackedChart
            labels={PILabels}
            datasets={PIDatasets}
            colors={PIColors}
            x_title="Years"
            height="44rem"
            title="Principal vs Interest paid over the Years"
          />
        </div>
        {propertyInputData["propertyPurchaseReason"] == "Investment" && (
          <div className="cashflow-property-graph">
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
        <div className="property-table">
          <TableDisplay
            convertingFunction={convertToPropertyTable}
            data={propertyData}
            title="Yearly Property Breakdown"
            fileName="property_breakdown.csv"
          />
        </div>
        <div className="property-faq">
          <FAQSection data={PropertyGrowthFAQData} />
        </div>
        <div className="calculators-section-full">
          <CalculatorGrid
            calculators={calculators}
            title="Calculators that might interest you"
          />
        </div>
      </div>
    </div>
  );
}

export default PropertyMain;
