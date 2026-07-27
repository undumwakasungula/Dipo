'use client'

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

interface LineChartProps {
  data: Array<{ name: string; value: number }> 
  color?: string
}

interface PieChartProps {
  data: Array<{ name: string; value: number }> 
  colors?: string[]
}

export function DipoLineChart({ data, color = '#c28b12' }: LineChartProps) {
  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid stroke="#e9e4d8" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
          <Tooltip
            contentStyle={{ borderRadius: '12px', borderColor: '#e9e4d8' }}
            formatter={(value: number | string | readonly (number | string)[] | undefined) => [`MWK ${Number(Array.isArray(value) ? value[0] ?? 0 : value ?? 0).toLocaleString()}`, 'Value']}
          />
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={3} dot={{ r: 4, fill: color }} activeDot={{ r: 6 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function DipoPieChart({ data, colors = ['#143b59', '#c28b12', '#2f7d5b'] }: PieChartProps) {
  return (
    <div className="h-44 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={3}>
            {data.map((entry, index) => (
              <Cell key={`${entry.name}-${index}`} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value: number | string | readonly (number | string)[] | undefined) => [`${Number(Array.isArray(value) ? value[0] ?? 0 : value ?? 0)}%`, 'Share']} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
