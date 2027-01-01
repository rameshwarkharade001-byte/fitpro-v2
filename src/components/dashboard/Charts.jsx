import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts'
import { formatINR } from '../../lib/formatters'

function DarkTooltip({ active, payload, label, currency = false }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#0e131e]/95 border border-white/15 rounded-xl px-3 py-2 shadow-2xl backdrop-blur-md text-xs">
      <p className="font-bold text-white mb-1">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey || entry.name} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-zinc-300">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color || entry.fill }} />
            {entry.name}
          </span>
          <span className="font-mono font-bold text-white tabular-nums">
            {currency ? formatINR(entry.value) : entry.value}
          </span>
        </div>
      ))}
    </div>
  )
}

export function RevenueExpenseChart({ data }) {
  if (!data?.length) {
    return (
      <div className="h-56 flex items-center justify-center text-xs text-zinc-500">
        Record payments or expenses to unlock monthly trend analytics.
      </div>
    )
  }

  return (
    <div className="h-60 sm:h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 8, left: -14, bottom: 0 }}>
          <defs>
            <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis
            dataKey="label"
            stroke="#64748b"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            stroke="#64748b"
            tick={{ fontSize: 10, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => (v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`)}
          />
          <Tooltip content={<DarkTooltip currency />} />
          <Area
            type="monotone"
            dataKey="income"
            name="Revenue"
            stroke="#22d3ee"
            strokeWidth={2.4}
            fill="url(#revGrad)"
            activeDot={{ r: 5, fill: '#22d3ee', stroke: '#090b10', strokeWidth: 2 }}
          />
          <Area
            type="monotone"
            dataKey="expense"
            name="Expenses"
            stroke="#fb923c"
            strokeWidth={2.2}
            fill="url(#expGrad)"
            activeDot={{ r: 5, fill: '#fb923c', stroke: '#090b10', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function BatchAttendanceChart({ data }) {
  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }} barGap={6}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis
            dataKey="name"
            stroke="#64748b"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            stroke="#64748b"
            tick={{ fontSize: 10, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<DarkTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="total" name="Total Members" fill="#334155" radius={[8, 8, 0, 0]} maxBarSize={36} />
          <Bar dataKey="present" name="Present Today" radius={[8, 8, 0, 0]} maxBarSize={36}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
