import React, { useState } from "react";
import {
  convertToTableFormat,
  downloadTableAsCSV,
} from "../scripts/compoundInterest";
import CalcTable from "./CalcTable";
import { FaDownload } from "react-icons/fa"; // FontAwesome Download Icon

function TableDisplay({ data, convertingFunction, title, fileName }) {
  const [showTooltip, setShowTooltip] = useState(false);

  const tableData = convertingFunction(data);
  const headers = tableData[0];
  const rows = tableData[1];

  const handleDownloadCSV = () => {
    downloadTableAsCSV(headers, rows, fileName);
  };

  return (
    <div className="table-display">
      <div className="table-display-header">
        <h1 className="table-display-heading">{title}</h1>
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

export default TableDisplay;
