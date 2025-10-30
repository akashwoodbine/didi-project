import React from 'react';

interface AnalyticsChartProps {
  data: number[];
  labels: string[];
}

const AnalyticsChart: React.FC<AnalyticsChartProps> = ({ data, labels }) => {
  if (!data || data.length === 0) {
    return <div className="text-center text-gray-500">No data to display.</div>;
  }

  const maxValue = Math.max(...data);
  const chartHeight = 300;
  const barWidth = 40;
  const barMargin = 20;
  const chartWidth = labels.length * (barWidth + barMargin);

  return (
    <div className="flex justify-center p-4 overflow-x-auto">
      <svg width={chartWidth} height={chartHeight + 40} >
        {data.map((value, index) => {
          const barHeight = (value / maxValue) * chartHeight;
          const x = index * (barWidth + barMargin);
          return (
            <g key={index}>
              <rect
                x={x}
                y={chartHeight - barHeight}
                width={barWidth}
                height={barHeight}
                fill="#D9232D"
                className="transition-all duration-300 hover:opacity-80"
              />
              <text
                x={x + barWidth / 2}
                y={chartHeight - barHeight - 5}
                textAnchor="middle"
                fontSize="12"
                fontWeight="bold"
                fill="#374151"
              >
                {value}
              </text>
              <text
                x={x + barWidth / 2}
                y={chartHeight + 15}
                textAnchor="middle"
                fontSize="12"
                fill="#6B7280"
              >
                {labels[index].length > 15 ? `${labels[index].substring(0, 12)}...` : labels[index]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default AnalyticsChart;
