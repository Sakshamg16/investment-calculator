import React from "react";

function CalcTable({ headers, rows }) {
  return (
    <div className="table-container">
      <table className="calctable">
        <thead>
          <tr>
            {headers.map((header, index) => (
              <th className="calcheader" key={index}>
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr className="calcrow" key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td className="calcdatacell" key={cellIndex}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CalcTable;
