import React, { useState } from "react";
import {
  convertToTableFormat,
  downloadTableAsCSV,
} from "../scripts/compoundInterest";
import CalcTable from "./CalcTable";
import { FaDownload } from "react-icons/fa"; // FontAwesome Download Icon

function CompoundInterestTableDisplay({ compoundInterestYears }) {
  const [showTooltip, setShowTooltip] = useState(false);

  const tableData = convertToTableFormat(compoundInterestYears);
  const headers = tableData[0];
  const rows = tableData[1];
  console.log(rows);

  const handleDownloadCSV = () => {
    downloadTableAsCSV(headers, rows, "compound_interest_breakdown.csv");
  };

  return (
    <div className="table-display">
      <div className="table-display-header">
        <h1 className="table-display-heading">Yearly Investment Breakdown</h1>
        <div
          className="download-button-container"
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          <button
            className="download-button"
            onClick={handleDownloadCSV}
            aria-label="Download CSV"
          >
            <FaDownload />
          </button>
          {showTooltip && (
            <span className="download-tooltip">Download to CSV</span>
          )}
        </div>
      </div>
      <CalcTable headers={headers} rows={rows} />
    </div>
  );
}

export default CompoundInterestTableDisplay;
