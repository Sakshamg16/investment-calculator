import type { CSSProperties } from 'react';
import type { ChartData, ChartDataset, ChartOptions, Plugin } from 'chart.js';
import type { ChartSeries } from '../../types/presentation.ts';
type MixedChart = 'bar' | 'line';
interface CalcStackedChartProps {
  labels: string[];
  datasets: ChartSeries[];
  colors: string[];
  x_title?: string;
  y_title?: string;
  title?: string;
  stacked_title: string;
  height?: CSSProperties['height'];
}
import { Chart } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  BarController,
  LineController,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  BarController,
  LineController,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

const whiteBackgroundPlugin: Plugin<MixedChart> = {
  id: 'whiteBackgroundPlugin',
  beforeDraw: (chart) => {
    const { ctx, chartArea } = chart;
    if (!chartArea) return;
    ctx.save();
    ctx.fillStyle = '#f9fafb';
    ctx.fillRect(chartArea.left, chartArea.top, chartArea.width, chartArea.height);
    ctx.restore();
  },
};

// Improved hover background plugin
const barHoverBackgroundPlugin: Plugin<MixedChart> = {
  id: 'barHoverBackgroundPlugin',
  afterDraw: (chart) => {
    const { ctx, chartArea } = chart;
    const active = chart.getActiveElements();
    if (chartArea && active.length && active[0].element instanceof BarElement) {
      // Get the active element (hovered bar)
      const barX = active[0].element.x;
      const { width: barWidth } = active[0].element.getProps(['width']);

      // Draw background hover effect
      ctx.save();
      ctx.fillStyle = 'rgba(208, 179, 225, 0.15)'; // Semi-transparent hover color
      ctx.fillRect(
        barX - barWidth / 2, // Center the background on the bar
        chartArea.top,
        barWidth,
        chartArea.height
      );
      ctx.restore();
    }
  },
};

function CalcStackedChart({
  labels,
  datasets,
  colors,
  x_title,
  y_title,
  title,
  stacked_title,
  height = 500,
}: CalcStackedChartProps) {
  const barData = datasets.map((dataset, index) => ({
    ...dataset,
    type: 'bar' as const,
    backgroundColor: colors[index],
    borderColor: '#FFFFFF',
    borderWidth: 1.5,
    stack: 'stack1',
  }));

  const lineData: ChartDataset<'line', number[]> = {
    label: stacked_title,
    data: labels.map((_, i) => datasets.reduce((sum, dataset) => sum + dataset.data[i], 0)),
    borderColor: '#008000',
    borderWidth: 2,
    pointBackgroundColor: '#FFFFFF',
    pointBorderColor: '#333',
    pointRadius: 5,
    pointHoverRadius: 7,
    fill: false,
    tension: 0.2,
    type: 'line',
    stack: 'total',
    order: 1, // Ensures the line and its points appear on top of the bars
  };

  const data: ChartData<MixedChart, number[], string> = {
    labels: labels,
    datasets: [...barData, lineData], // Add lineData after barData for z-ordering
  };

  const options: ChartOptions<MixedChart> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: { size: 12 },
          padding: 15,
          boxWidth: 15,
          boxHeight: 15,
        },
      },
      title: {
        display: true,
        text: title,
        font: { size: 16, weight: 'bold' },
        color: '#333',
        padding: 15,
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        titleColor: '#333',
        bodyColor: '#333',
        borderColor: '#ccc',
        borderWidth: 1,
        cornerRadius: 4,
        padding: 10,
        displayColors: true,
        callbacks: {
          title: (tooltipItems) => `${tooltipItems[0].label}`,
          label: (context) => {
            const label = context.dataset.label || '';
            const value = typeof context.raw === 'number' ? context.raw.toLocaleString() : '';
            return `${label}: $${value}`;
          },
        },
      },
    },
    scales: {
      x: {
        stacked: true,
        title: {
          display: true,
          text: x_title,
          font: { size: 14, weight: 'bold' },
          color: '#666',
        },
        grid: {
          display: false,
        },
      },
      y: {
        stacked: true,
        title: {
          display: true,
          text: y_title,
          font: { size: 14, weight: 'bold' },
          color: '#666',
        },
        grid: {
          color: 'rgba(200, 200, 200, 0.3)',
        },
        ticks: {
          callback: (value) => `$${value.toLocaleString()}`,
        },
      },
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuad',
    },
    hover: {
      mode: 'nearest',
      intersect: true,
    },
  };

  return (
    <div
      className="flex items-center justify-center p-3 rounded-lg bg-[#f9fafb]"
      style={{
        height: height,
      }}
    >
      <Chart
        updateMode="none"
        type="bar"
        data={data}
        options={options}
        plugins={[whiteBackgroundPlugin, barHoverBackgroundPlugin]}
        role="img"
        aria-label={title || 'Investment breakdown chart'}
        fallbackContent="The values in this chart are available in the yearly breakdown table below."
      />
    </div>
  );
}

export default CalcStackedChart;
