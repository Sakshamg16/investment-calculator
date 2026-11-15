import type { TableData } from '../../types/presentation.ts';
interface CalcTableProps {
  headers: TableData[0];
  rows: TableData[1];
  title: string;
}
function CalcTable({ headers, rows, title }: CalcTableProps) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={title}
      className="m-5 mx-auto min-w-0 max-w-full max-h-[30rem] overflow-auto rounded-lg bg-[#e6ecf2] w-full"
    >
      <table className="table-auto border-collapse w-full rounded-lg">
        <caption className="sr-only">{title}</caption>
        <thead>
          <tr>
            {headers.map((header) => (
              <th
                scope="col"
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
            <tr key={row[0]} className="bg-[#f9fafb] hover:bg-[#e6ecf2] cursor-pointer">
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
