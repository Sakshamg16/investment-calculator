import type { TableData } from '../../types/presentation.ts';
interface TableDisplayProps<T> {
  data: T;
  convertingFunction: (data: T) => TableData;
  title: string;
  fileName: string;
}
import { downloadTableAsCSV } from '../../browser/downloadCsv.ts';
import CalcTable from './CalcTable.tsx';
import { FaDownload } from 'react-icons/fa'; // FontAwesome Download Icon

function TableDisplay<T>({ data, convertingFunction, title, fileName }: TableDisplayProps<T>) {
  const tableData = convertingFunction(data);
  const headers = tableData[0];
  const rows = tableData[1];

  const handleDownloadCSV = () => {
    downloadTableAsCSV(headers, rows, fileName);
  };

  return (
    <div className="flex min-w-0 w-full flex-col p-4 sm:p-6 rounded-lg bg-[#f9fafb] pb-10">
      <div className="flex justify-between items-center gap-3 mb-4 relative">
        <h1 className="min-w-0 text-2xl font-bold text-black my-4 sm:m-4">{title}</h1>
        <div className="relative shrink-0 group">
          <button
            className="bg-[#451e70] text-white border-none rounded-lg p-2 text-lg cursor-pointer transition-opacity ease-in-out duration-300 flex items-center justify-center hover:opacity-50"
            onClick={handleDownloadCSV}
            aria-label="Download CSV"
          >
            <FaDownload />
          </button>
          <span
            aria-hidden="true"
            className="hidden group-hover:block group-focus-within:block absolute top-[85%] -translate-x-1/2 mt-3 bg-black text-white text-sm px-2 py-1 rounded-xs whitespace-nowrap opacity-90 shadow-md"
          >
            Download to CSV
          </span>
        </div>
      </div>
      <CalcTable title={title} headers={headers} rows={rows} />
    </div>
  );
}

export default TableDisplay;
