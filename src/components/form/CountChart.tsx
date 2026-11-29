'use client';

import {
  RadialBarChart,
  RadialBar,
  ResponsiveContainer,
} from 'recharts';

const CountChart = ({ boys, girls }: { boys: number; girls: number }) => {
  const total = boys + girls;

  const data = [
    {
      name: 'Total',
      count: total,
      fill: '#e2e8f0', // Light slate for background
    },
    {
      name: 'Girls',
      count: girls,
      fill: '#3b82f6', // Blue for girls
    },
    {
      name: 'Boys',
      count: boys,
      fill: '#0A1F44', // Navy for boys
    },
  ];

  return (
    <div className="relative w-full h-[250px]">
      <ResponsiveContainer>
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius="40%"
          outerRadius="100%"
          barSize={32}
          data={data}
        >
          <RadialBar background dataKey="count" />
        </RadialBarChart>
      </ResponsiveContainer>
      
      {/* Replaced missing image with a CSS Circle */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-12 h-12 bg-white rounded-full shadow-sm border border-slate-100">
        <span className="text-xs font-bold text-[#0A1F44]">Total</span>
      </div>
    </div>
  );
};

export default CountChart;