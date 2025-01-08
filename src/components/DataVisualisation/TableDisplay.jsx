import React, { useState } from "react";
import {
  convertToTableFormat,
  downloadTableAsCSV,
} from "../../scripts/compoundInterest";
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
    <div className="flex flex-col p-6 rounded-lg bg-[#f9fafb] pb-10">
      <div className="flex justify-between items-center mb-4 relative">
        <h1 className="text-2xl font-bold text-black m-4">{title}</h1>
        <div
          className="relative group"
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
        >
          <button
            className="bg-[#451e70] text-white border-none rounded-lg p-2 text-lg cursor-pointer transition-opacity ease-in-out duration-300 flex items-center justify-center hover:opacity-50"
            onClick={handleDownloadCSV}
            aria-label="Download CSV"
          >
            <FaDownload />
          </button>
          {showTooltip && (
            <span className="absolute top-[85%] -translate-x-1/2 mt-3 bg-black text-white text-sm px-2 py-1 rounded-sm whitespace-nowrap opacity-90 shadow-md">
              Download to CSV
            </span>
          )}
        </div>
      </div>
      <CalcTable headers={headers} rows={rows} />
    </div>
  );
}

export default TableDisplay;
