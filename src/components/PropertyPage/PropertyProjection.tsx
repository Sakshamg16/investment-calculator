import { memo } from 'react';
import type { PropertyScenario } from '../../types/calculations.ts';
import {
  convertToIOData,
  convertToPIData,
  convertToCashflowData,
  convertToPropertyTable,
} from '../../presentation/property.ts';
import CalcLineChart from '../DataVisualisation/CalcLineChart.tsx';
import CalcStackedChart from '../DataVisualisation/CalcStackedChart.tsx';
import TableDisplay from '../DataVisualisation/TableDisplay.tsx';

// Changing the summary timeframe does not change the full projection or its charts.
const PropertyProjection = memo(function PropertyProjection({
  propertyData,
}: {
  propertyData: PropertyScenario;
}) {
  const propertyInputData = propertyData.propertyInputData;
  const IOData = convertToIOData(propertyData);
  const IOColors = ['#F5B041', '#451e70', '#f50707'];
  const IOLabels = ['Net Profit', 'Equity in Property', 'Total Cost'];

  const [PILabels, PIDatasets] = convertToPIData(propertyData);
  const PIColors = ['#451e70', '#f50707'];

  const cashflowData = convertToCashflowData(propertyData);
  const cashflowColors = ['#F5B041', '#451e70', '#f50707'];
  const cashflowLabels = ['Cashflow', 'Annual Rental Income', 'Annual Costs'];

  return (
    <>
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
    </>
  );
});

export default PropertyProjection;
