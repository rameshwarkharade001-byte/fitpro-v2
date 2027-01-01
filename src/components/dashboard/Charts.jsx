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
import { Flame, Activity } from 'lucide-react'
import { formatINR } from '../../lib/formatters'
import EmptyState from '../ui/EmptyState'

function GymTooltip({ active, payload, label, currency = false }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#0D0D11] border border-white/15 rounded-xl px-3 py-2 shadow-2xl text-xs">
      <p className="font-athletic text-sm font-bold text-white tracking-wider mb-1">{label}</p>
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
  const hasRealValues = data?.some((d) => d.income > 0 || d.expense > 0)
  if (!hasRealValues) {
    return (
      <EmptyState
        icon={<Flame size={20} />}
        title="No Cashflow Data Yet"
        description="Collect a membership fee or log a gym expense to plot your live revenue vs. spend chart."
      />
    )
  }

  return (
    <div className="h-60 sm:h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 8, left: -14, bottom: 0 }}>
          <defs>
            <linearGradient id="gymRevGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#A3E635" stopOpacity={0.34} />
              <stop offset="95%" stopColor="#A3E635" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gymExpGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#FF5500" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#FF5500" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis
            dataKey="label"
            stroke="#64748b"
            tick={{ fontSize: 11, fill: '#A1A1AA' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            stroke="#64748b"
            tick={{ fontSize: 10, fill: '#A1A1AA' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => (v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`)}
          />
          <Tooltip content={<GymTooltip currency />} />
          <Area
            type="monotone"
            dataKey="income"
            name="Collections"
            stroke="#A3E635"
            strokeWidth={2.6}
            fill="url(#gymRevGrad)"
            activeDot={{ r: 5, fill: '#A3E635', stroke: '#0A0A0C', strokeWidth: 2 }}
          />
          <Area
            type="monotone"
            dataKey="expense"
            name="Expenses"
            stroke="#FF5500"
            strokeWidth={2.4}
            fill="url(#gymExpGrad)"
            activeDot={{ r: 5, fill: '#FF5500', stroke: '#0A0A0C', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function BatchAttendanceChart({ data }) {
  const hasMembers = data?.some((d) => d.total > 0)
  if (!hasMembers) {
    return (
      <EmptyState
        icon={<Activity size={20} />}
        title="No Batch Data Yet"
        description="Add members to Morning, Evening, or All-Day batches to track floor heat live."
      />
    )
  }

  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }} barGap={6}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis
            dataKey="name"
            stroke="#64748b"
            tick={{ fontSize: 11, fill: '#A1A1AA' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            stroke="#64748b"
            tick={{ fontSize: 10, fill: '#A1A1AA' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<GymTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
          <Bar dataKey="total" name="Registered" fill="#27272E" radius={[6, 6, 0, 0]} maxBarSize={36} />
          <Bar dataKey="present" name="Checked In" radius={[6, 6, 0, 0]} maxBarSize={36}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
