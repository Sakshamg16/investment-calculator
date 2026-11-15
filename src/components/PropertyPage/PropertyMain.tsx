import { useEffect, useState } from 'react';
import PropertyInputAndResult from './PropertyInputAndResult.tsx';
import { setFavicon } from '../../scripts/setFavicon.ts';
import { calculatePropertyGrowth } from '../../scripts/propertyCalculations.ts';
import {
  convertToIOData,
  convertToPIData,
  convertToCashflowData,
  convertToPropertyTable,
} from '../../presentation/property.ts';
import {
  initialPropertyData,
  links,
  homeGrowth,
  homeLoan,
  moneyGrowth,
} from '../../data/initialData.ts';
import CalcSlider from '../Inputs/CalcSlider.tsx';
import CalcLineChart from '../DataVisualisation/CalcLineChart.tsx';
import CalcStackedChart from '../DataVisualisation/CalcStackedChart.tsx';
import TableDisplay from '../DataVisualisation/TableDisplay.tsx';
import PageTitle from '../OtherLayout/PageTitle.tsx';
import PropertyGrowthFAQData from '../../data/PropertyGrowthFAQData.json';
import FAQSection from '../FAQ/FAQSection.tsx';
import CalculatorGrid from '../Calculators/CalculatorGrid.tsx';
import CalcHeader from '../OtherLayout/CalcHeader.tsx';
import { assets } from '../../assets/assets.ts';
import CalcFooter from '../OtherLayout/CalcFooter.tsx';

function PropertyMain() {
  useEffect(() => {
    document.title = 'Property Growth Calculator';
    setFavicon(assets.homeGrowth);
  }, []);

  const [propertyData, setPropertyData] = useState(initialPropertyData);

  const propertyInputData = propertyData['propertyInputData'];
  const propertyGrowthData = propertyData['propertyGrowthData'];

  const minRepayment = propertyGrowthData[0]['minimumRepayment'];
  const maxRepayment = Math.max(minRepayment, Math.ceil((minRepayment * 4) / 1000) * 1000);

  const [timeframe, setTimeframe] = useState(10);
  const [newRepayment, setNewRepayment] = useState(minRepayment);

  const loanTermTaken = propertyGrowthData.length;

  const netProfit = propertyGrowthData[timeframe - 1].netProfit;
  const equityInProperty = propertyGrowthData[timeframe - 1].equityInProperty;
  const totalInterestPaid = propertyGrowthData[timeframe - 1].totalInterestPaid;
  const propertyPrice = propertyGrowthData[timeframe - 1].appreciatedPropertyPrice;

  const handleTimeframeChange = (value: number) => {
    setTimeframe(value);
  };
  const handleRepaymentChange = (value: number) => {
    setNewRepayment(value);
    const newPropertyGrowthData = calculatePropertyGrowth(propertyInputData, value);
    const newPropertyData = {
      propertyInputData: propertyInputData,
      propertyGrowthData: newPropertyGrowthData,
    };
    setPropertyData(newPropertyData);
    const newTimeframe = newPropertyGrowthData.length;
    if (newTimeframe <= timeframe) {
      setTimeframe(newTimeframe);
    }
  };

  const IOData = convertToIOData(propertyData);
  const IOColors = ['#F5B041', '#451e70', '#f50707'];
  const IOLabels = ['Net Profit', 'Equity in Property', 'Total Cost'];

  const [PILabels, PIDatasets] = convertToPIData(propertyData);
  const PIColors = ['#451e70', '#f50707'];

  const cashflowData = convertToCashflowData(propertyData);
  const cashflowColors = ['#F5B041', '#451e70', '#f50707'];
  const cashflowLabels = ['Cashflow', 'Annual Rental Income', 'Annual Costs'];

  const calculators = [moneyGrowth, homeLoan, homeGrowth];

  return (
    <div>
      <CalcHeader links={links} />
      <div className="flex flex-col justify-center mx-auto max-w-full c-mob-xs:w-[20rem] c-mob-s:w-[22rem] c-mob-md:w-[24rem] c-mob-lg:w-[28rem] c-xs:w-[35rem] c-sm:w-[45rem] c-md:w-[60rem] c-lg:w-[90rem]">
        <PageTitle
          title="Property Growth Calculator"
          subtitle="Plan smarter, invest better – understand how your property’s value can grow over time."
        />
        <PropertyInputAndResult
          setPropertyData={(data) => {
            setPropertyData(data);
            setNewRepayment(data.propertyGrowthData[0].minimumRepayment);
          }}
          timeframe={timeframe}
          netProfit={netProfit}
          equityInProperty={equityInProperty}
          totalInterestPaid={totalInterestPaid}
          propertyPrice={propertyPrice}
          setTimeframe={setTimeframe}
        />
        <div className="flex c-mob-xs:flex-col c-lg:flex-row gap-12">
          <CalcSlider
            startRange={1}
            endRange={Number(loanTermTaken)}
            sliderColor="#451e70"
            title="Investment Timeframe (Years)"
            onChangeFunction={handleTimeframeChange}
            startValue={timeframe}
          />
          <CalcSlider
            startRange={Number(minRepayment)}
            endRange={Number(maxRepayment)}
            sliderColor="#451e70"
            title={
              propertyInputData['repaymentFrequency'] + ' Mortgage Repayment (starting at min)'
            }
            onChangeFunction={handleRepaymentChange}
            startValue={Math.max(minRepayment, newRepayment)}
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
        {propertyInputData['propertyPurchaseReason'] == 'Investment' && (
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
          <CalculatorGrid calculators={calculators} title="Calculators that might interest you" />
        </div>
      </div>
      <CalcFooter />
    </div>
  );
}

export default PropertyMain;
