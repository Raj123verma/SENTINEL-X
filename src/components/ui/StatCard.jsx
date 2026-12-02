import React from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

const colorMap = {
  cyan: {
    iconBg: 'bg-cyan-500/10',
    iconColor: 'text-cyan-400',
    border: 'border-cyan-500/20',
    glow: 'hover:glow-cyan',
    trendUp: 'text-cyan-400',
  },
  green: {
    iconBg: 'bg-green-500/10',
    iconColor: 'text-green-400',
    border: 'border-green-500/20',
    glow: 'hover:glow-green',
    trendUp: 'text-green-400',
  },
  red: {
    iconBg: 'bg-red-500/10',
    iconColor: 'text-red-400',
    border: 'border-red-500/20',
    glow: 'hover:glow-red',
    trendUp: 'text-red-400',
  },
  orange: {
    iconBg: 'bg-orange-500/10',
    iconColor: 'text-orange-400',
    border: 'border-orange-500/20',
    glow: '',
    trendUp: 'text-orange-400',
  },
  purple: {
    iconBg: 'bg-purple-500/10',
    iconColor: 'text-purple-400',
    border: 'border-purple-500/20',
    glow: '',
    trendUp: 'text-purple-400',
  },
}

export function StatCard({ title, value, icon: Icon, color = 'cyan', trend }) {
  const c = colorMap[color] || colorMap.cyan
  const trendPositive = trend > 0
  const trendNegative = trend < 0

  return (
    <div
      className={`bg-cyber-card border ${c.border} rounded-xl p-5 flex items-center gap-4 transition-all duration-200 ${c.glow}`}
    >
      <div className={`${c.iconBg} rounded-lg p-3 flex-shrink-0`}>
        <Icon className={`w-6 h-6 ${c.iconColor}`} />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider truncate">
          {title}
        </p>
        <p className={`text-2xl font-bold mt-0.5 ${c.iconColor}`}>
          {value !== undefined && value !== null ? value.toLocaleString() : '—'}
        </p>

        {trend !== undefined && trend !== null && (
          <div className="flex items-center gap-1 mt-1">
            {trendPositive && (
              <>
                <TrendingUp className="w-3 h-3 text-green-400" />
                <span className="text-xs text-green-400">+{trend}%</span>
              </>
            )}
            {trendNegative && (
              <>
                <TrendingDown className="w-3 h-3 text-red-400" />
                <span className="text-xs text-red-400">{trend}%</span>
              </>
            )}
            {!trendPositive && !trendNegative && (
              <span className="text-xs text-gray-500">0%</span>
            )}
            <span className="text-xs text-gray-500">vs last 24h</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default StatCard
