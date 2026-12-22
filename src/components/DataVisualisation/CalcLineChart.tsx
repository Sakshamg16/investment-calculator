import type { CSSProperties } from 'react';
import type { ChartOptions } from 'chart.js';
interface CalcLineChartProps {
  data: number[][];
  xTitle?: string;
  yTitle?: string;
  colors: string[];
  labels: string[];
  height: CSSProperties['height'];
  title?: string;
}
// Import required libraries
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  Title,
  Tooltip,
  Legend,
  CategoryScale,
} from 'chart.js';

ChartJS.register(LineElement, PointElement, LinearScale, Title, Tooltip, Legend, CategoryScale);

function CalcLineChart({
  data,
  xTitle,
  yTitle,
  colors,
  labels,
  height,
  title,
}: CalcLineChartProps) {
  // Prepare datasets dynamically based on provided data and properties
  const datasets = data.map((lineData, index) => ({
    label: labels[index],
    data: lineData,
    borderColor: colors[index],
    backgroundColor: colors[index],
    borderWidth: 2,
    pointRadius: 3,
    pointHoverRadius: 5,
    tension: 0.3, // Smooth lines
  }));

  const chartData = {
    labels: Array.from({ length: data[0]?.length ?? 0 }, (_, i) => `Year ${i + 1}`), // X-axis labels
    datasets: datasets,
  };

  const options: ChartOptions<'line'> = {
    // A pending opening animation can overwrite a rapid recalculation.
    animation: false,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: {
            size: 14,
          },
        },
      },
      title: {
        display: !!title,
        text: title,
        font: {
          size: 16,
          weight: 'bold',
        },
        padding: 15,
      },
      tooltip: {
        callbacks: {
          label: (context) =>
            `${context.dataset.label}: ${typeof context.raw === 'number' ? context.raw.toLocaleString() : ''}`,
        },
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        titleColor: '#fff',
        bodyColor: '#fff',
        cornerRadius: 5,
        padding: 10,
      },
    },
    scales: {
      x: {
        title: {
          display: !!xTitle,
          text: xTitle,
          font: {
            size: 14,
            weight: 'bold',
          },
        },
        grid: {
          display: false,
        },
      },
      y: {
        title: {
          display: !!yTitle,
          text: yTitle,
          font: {
            size: 14,
            weight: 'bold',
          },
        },
        grid: {
          color: 'rgba(200, 200, 200, 0.3)',
        },
      },
    },
  };

  return (
    <div
      style={{
        height: height,
        padding: '20px',
        backgroundColor: '#f9fafb',
        borderRadius: '8px',
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
      }}
    >
      <Line
        data={chartData}
        options={options}
        role="img"
        aria-label={title || 'Investment projection chart'}
        fallbackContent="The values in this chart are available in the yearly breakdown table below."
      />
    </div>
  );
}

export default CalcLineChart;
