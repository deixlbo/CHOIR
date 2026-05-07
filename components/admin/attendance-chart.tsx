'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const data = [
  { day: 'Mon', present: 35, late: 5, absent: 10 },
  { day: 'Tue', present: 40, late: 3, absent: 7 },
  { day: 'Wed', present: 38, late: 7, absent: 5 },
  { day: 'Thu', present: 42, late: 4, absent: 4 },
  { day: 'Fri', present: 45, late: 2, absent: 3 },
  { day: 'Sat', present: 48, late: 1, absent: 1 },
  { day: 'Sun', present: 50, late: 0, absent: 0 },
];

export function AttendanceChart() {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis 
            dataKey="day" 
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
          />
          <YAxis 
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            }}
            labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 600 }}
          />
          <Legend 
            wrapperStyle={{ paddingTop: '20px' }}
            formatter={(value) => <span className="text-sm text-muted-foreground capitalize">{value}</span>}
          />
          <Bar 
            dataKey="present" 
            fill="hsl(var(--success))" 
            radius={[4, 4, 0, 0]}
            name="Present"
          />
          <Bar 
            dataKey="late" 
            fill="hsl(var(--warning))" 
            radius={[4, 4, 0, 0]}
            name="Late"
          />
          <Bar 
            dataKey="absent" 
            fill="hsl(var(--destructive))" 
            radius={[4, 4, 0, 0]}
            name="Absent"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
