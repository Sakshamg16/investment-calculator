function CalcTable({ headers, rows }) {
  return (
    <div className="m-5 mx-auto max-h-[30rem] overflow-y-auto rounded-lg bg-[#e6ecf2] w-full">
      <table className="table-auto border-collapse w-full rounded-lg">
        <thead>
          <tr>
            {headers.map((header) => (
              <th
                key={header}
                className="bg-[#451e70] text-white font-bold p-5 text-center sticky top-0 z-10"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row[0]}
              className="bg-[#f9fafb] hover:bg-[#e6ecf2] cursor-pointer"
            >
              {row.map((cell, cellIndex) => (
                <td
                  key={headers[cellIndex]}
                  className="p-4 text-center border border-[#ddd] text-base font-mono font-bold"
                >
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
