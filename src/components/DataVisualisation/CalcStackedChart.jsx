import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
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
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

const whiteBackgroundPlugin = {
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
const barHoverBackgroundPlugin = {
  id: 'barHoverBackgroundPlugin',
  afterDraw: (chart) => {
    const { ctx, chartArea } = chart;
    const active = chart.getActiveElements();
    if (chartArea && active.length && active[0].element.width) {
      // Get the active element (hovered bar)
      const activeElement = active[0];
      const barX = activeElement.element.x;
      const barWidth = activeElement.element.width;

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
}) {
  const barData = datasets.map((dataset, index) => ({
    ...dataset,
    backgroundColor: colors[index],
    borderColor: '#FFFFFF',
    borderWidth: 1.5,
    stack: 'stack1',
  }));

  const lineData = {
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

  const data = {
    labels: labels,
    datasets: [...barData, lineData], // Add lineData after barData for z-ordering
  };

  const options = {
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
            const value = context.raw;
            return `${label}: $${value.toLocaleString()}`;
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
        barPercentage: 0.6,
        categoryPercentage: 0.5,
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
          borderDash: [5, 5],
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
      <Bar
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
