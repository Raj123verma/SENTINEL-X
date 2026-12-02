import React from 'react'

const severityConfig = {
  critical: {
    label: 'CRITICAL',
    classes: 'bg-red-500/15 text-red-400 border border-red-500/40',
    dot: 'bg-red-400',
    pulse: true,
  },
  high: {
    label: 'HIGH',
    classes: 'bg-orange-500/15 text-orange-400 border border-orange-500/40',
    dot: 'bg-orange-400',
    pulse: false,
  },
  medium: {
    label: 'MEDIUM',
    classes: 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/40',
    dot: 'bg-yellow-400',
    pulse: false,
  },
  low: {
    label: 'LOW',
    classes: 'bg-green-500/15 text-green-400 border border-green-500/40',
    dot: 'bg-green-400',
    pulse: false,
  },
  info: {
    label: 'INFO',
    classes: 'bg-blue-500/15 text-blue-400 border border-blue-500/40',
    dot: 'bg-blue-400',
    pulse: false,
  },
}

export default function SeverityBadge({ severity }) {
  const key = (severity || 'info').toLowerCase()
  const config = severityConfig[key] || severityConfig.info

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-semibold tracking-wide ${config.classes}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${config.dot} ${
          config.pulse ? 'pulse-dot' : ''
        }`}
      />
      {config.label}
    </span>
  )
}
