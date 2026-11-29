'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const AttendanceChart = ({
  data,
}: {
  data: { name: string; present: number; absent: number }[];
}) => {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart width={500} height={300} data={data} barSize={20}>
        {/* Changed grid color to match your slate theme */}
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        
        <XAxis
          dataKey="name"
          axisLine={false}
          tick={{ fill: '#64748b', fontSize: 12 }}
          tickLine={false}
          dy={10}
        />
        
        <YAxis 
          axisLine={false} 
          tick={{ fill: '#64748b', fontSize: 12 }} 
          tickLine={false} 
        />
        
        {/* Styled tooltip to match standard shadcn/card designs */}
        <Tooltip
          cursor={{ fill: '#f8fafc' }}
          contentStyle={{ 
            borderRadius: '12px', 
            borderColor: '#e2e8f0',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            fontSize: '12px',
            fontWeight: 500
          }}
        />
        
        <Legend
          align="right"
          verticalAlign="top"
          iconType="circle"
          wrapperStyle={{ paddingTop: '0px', paddingBottom: '24px', fontSize: '12px', fontWeight: 500, color: '#64748b' }}
        />
        
        {/* Bar colors matching your deep navy theme with soft accents */}
        <Bar
          dataKey="present"
          fill="#0A1F44"
          legendType="circle"
          radius={[4, 4, 0, 0]}
        />
        <Bar
          dataKey="absent"
          fill="#3b82f6"
          legendType="circle"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default AttendanceChart;