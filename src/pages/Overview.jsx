import { useEffect, useState, useCallback } from 'react'
import {
  Activity, AlertTriangle, Globe, Shield, RefreshCw,
  TrendingUp, Zap, Eye, Clock, ArrowUpRight, ArrowDownRight,
  Radio, CheckCircle2
} from 'lucide-react'
import { dashboard } from '../services/api'
import NetworkActivityChart from '../components/charts/NetworkActivityChart'
import SeverityPieChart from '../components/charts/SeverityPieChart'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const THREAT_FEED = [
  { type: 'Brute Force',   ip: '45.142.212.100', severity: 'critical', time: '2m ago',  country: 'RU' },
  { type: 'Port Scan',     ip: '91.219.236.14',  severity: 'high',     time: '7m ago',  country: 'KP' },
  { type: 'DDoS',          ip: '185.220.101.47', severity: 'critical', time: '12m ago', country: 'TOR' },
  { type: 'Malware C2',    ip: '10.0.1.55',      severity: 'critical', time: '18m ago', country: 'INT' },
  { type: 'Intrusion',     ip: '203.0.113.212',  severity: 'high',     time: '25m ago', country: 'CN' },
  { type: 'Anomaly',       ip: '192.168.1.105',  severity: 'medium',   time: '31m ago', country: 'INT' },
]

const SEV_DOT = {
  critical: 'bg-red-500',
  high:     'bg-orange-400',
  medium:   'bg-yellow-400',
  low:      'bg-green-400',
  info:     'bg-blue-400',
}

const SEV_TEXT = {
  critical: 'text-red-400',
  high:     'text-orange-400',
  medium:   'text-yellow-400',
  low:      'text-green-400',
}

const SEV_BG = {
  critical: 'bg-red-500/10 border-red-500/20',
  high:     'bg-orange-500/10 border-orange-500/20',
  medium:   'bg-yellow-500/10 border-yellow-500/20',
  low:      'bg-green-500/10 border-green-500/20',
}

export default function Overview() {
  const [stats, setStats]       = useState(null)
  const [activity, setActivity] = useState([])
  const [loading, setLoading]   = useState(true)
  const [lastRefresh, setLastRefresh] = useState(new Date())
  const [tick, setTick]         = useState(0)

  const load = useCallback(async () => {
    try {
      const [s, a] = await Promise.all([dashboard.getStats(), dashboard.getActivity()])
      setStats(s.data)
      setActivity(a.data || [])
      setLastRefresh(new Date())
    } catch {}
    finally { setLoading(false) }
  }, [])

  useEffect(() => {
    load()
    const refresh = setInterval(load, 30000)
    const ticker  = setInterval(() => setTick(t => t + 1), 1000)
    return () => { clearInterval(refresh); clearInterval(ticker) }
  }, [load])

  if (loading) return <LoadingSpinner text="Initializing SENTINEL-X..." />

  const severityData = {
    critical: stats?.critical_threats || 0,
    high:     Math.floor((stats?.total_events || 0) * 0.15),
    medium:   Math.floor((stats?.total_events || 0) * 0.30),
    low:      Math.floor((stats?.total_events || 0) * 0.40),
  }

  const kpis = [
    {
      title: 'Total Events',
      value: (stats?.total_events || 0).toLocaleString(),
      icon: Activity,
      color: 'cyan',
      border: 'border-cyan-500/20',
      bg: 'bg-cyan-500/8',
      iconColor: 'text-cyan-400',
      glow: 'shadow-cyan-500/10',
      trend: '+12%',
      up: true,
    },
    {
      title: 'Critical Threats',
      value: stats?.critical_threats || 0,
      icon: AlertTriangle,
      color: 'red',
      border: 'border-red-500/20',
      bg: 'bg-red-500/8',
      iconColor: 'text-red-400',
      glow: 'shadow-red-500/10',
      trend: '+3',
      up: true,
      bad: true,
    },
    {
      title: 'Suspicious IPs',
      value: stats?.suspicious_ips || 0,
      icon: Globe,
      color: 'orange',
      border: 'border-orange-500/20',
      bg: 'bg-orange-500/8',
      iconColor: 'text-orange-400',
      glow: 'shadow-orange-500/10',
      trend: '14 blocked',
      up: false,
    },
    {
      title: 'Active Incidents',
      value: stats?.active_incidents || 0,
      icon: Shield,
      color: 'purple',
      border: 'border-purple-500/20',
      bg: 'bg-purple-500/8',
      iconColor: 'text-purple-400',
      glow: 'shadow-purple-500/10',
      trend: `${stats?.resolved_today || 0} resolved today`,
      up: false,
    },
  ]

  return (
    <div className="space-y-5">

      {/* ── Page header ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-white tracking-wide">Security Overview</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Last updated {lastRefresh.toLocaleTimeString()} &nbsp;·&nbsp; Auto-refresh every 30s
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-lg">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs font-medium text-green-400">Systems Operational</span>
          </div>
          <button
            onClick={load}
            className="p-2 rounded-lg bg-[#0d1627] border border-cyan-900/30 text-gray-500 hover:text-cyan-400 hover:border-cyan-500/40 transition-all"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map(({ title, value, icon: Icon, border, bg, iconColor, glow, trend, up, bad }) => (
          <div
            key={title}
            className={`relative overflow-hidden bg-[#0d1627] border ${border} rounded-2xl p-5 shadow-lg ${glow} group hover:scale-[1.02] transition-all duration-200`}
          >
            {/* Subtle gradient blob */}
            <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full ${bg} blur-2xl opacity-60 group-hover:opacity-100 transition-opacity`} />

            <div className="relative">
              <div className="flex items-start justify-between mb-4">
                <div className={`p-2.5 rounded-xl ${bg} border ${border}`}>
                  <Icon size={18} className={iconColor} />
                </div>
                <div className={`flex items-center gap-1 text-xs font-medium ${bad ? (up ? 'text-red-400' : 'text-green-400') : 'text-gray-500'}`}>
                  {up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                  <span>{trend}</span>
                </div>
              </div>
              <p className="text-2xl font-bold text-white mb-1">{value}</p>
              <p className="text-xs text-gray-500 font-medium">{title}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts + Feed row ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">

        {/* Activity Chart */}
        <div className="xl:col-span-2 bg-[#0d1627] border border-cyan-900/30 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-semibold text-white">Network Activity</h2>
              <p className="text-xs text-gray-500 mt-0.5">Last 24 hours — events, threats & anomalies</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-cyan-400 inline-block rounded" />Events</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-red-400 inline-block rounded" />Threats</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-green-400 inline-block rounded" />Anomalies</span>
            </div>
          </div>
          <NetworkActivityChart data={activity} />
        </div>

        {/* Severity Distribution */}
        <div className="bg-[#0d1627] border border-cyan-900/30 rounded-2xl p-5 flex flex-col">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-white">Severity Distribution</h2>
            <p className="text-xs text-gray-500 mt-0.5">Threat breakdown by level</p>
          </div>
          <SeverityPieChart data={severityData} />
          <div className="mt-4 space-y-2">
            {[
              { label: 'Critical', val: severityData.critical, color: 'bg-red-500',    pct: Math.round(severityData.critical / Math.max(stats?.total_events,1) * 100) },
              { label: 'High',     val: severityData.high,     color: 'bg-orange-400', pct: Math.round(severityData.high     / Math.max(stats?.total_events,1) * 100) },
              { label: 'Medium',   val: severityData.medium,   color: 'bg-yellow-400', pct: Math.round(severityData.medium   / Math.max(stats?.total_events,1) * 100) },
              { label: 'Low',      val: severityData.low,      color: 'bg-green-400',  pct: Math.round(severityData.low      / Math.max(stats?.total_events,1) * 100) },
            ].map(({ label, val, color, pct }) => (
              <div key={label}>
                <div className="flex justify-between text-xs mb-1">
                  <div className="flex items-center gap-1.5">
                    <div className={`w-2 h-2 rounded-full ${color}`} />
                    <span className="text-gray-400">{label}</span>
                  </div>
                  <span className="text-gray-300 font-medium">{val}</span>
                </div>
                <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
                  <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom row ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">

        {/* Secondary KPIs */}
        <div className="bg-[#0d1627] border border-cyan-900/30 rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Zap size={14} className="text-cyan-400" /> Quick Stats
          </h2>
          <div className="space-y-3">
            {[
              { label: 'Detection Rate',  value: `${stats?.detection_rate?.toFixed(1) || 0}%`, color: 'text-green-400',  icon: CheckCircle2 },
              { label: 'Events (24h)',    value: (stats?.events_last_24h || 0).toLocaleString(), color: 'text-cyan-400',   icon: Activity },
              { label: 'Open Alerts',     value: stats?.alerts_open || 0,                       color: 'text-orange-400', icon: Radio },
              { label: 'Resolved Today',  value: stats?.resolved_today || 0,                    color: 'text-purple-400', icon: CheckCircle2 },
            ].map(({ label, value, color, icon: Icon }) => (
              <div key={label} className="flex items-center justify-between p-3 bg-black/20 rounded-xl border border-white/5 hover:border-cyan-900/40 transition-all">
                <div className="flex items-center gap-2.5">
                  <Icon size={14} className={color} />
                  <span className="text-xs text-gray-400">{label}</span>
                </div>
                <span className={`text-sm font-bold ${color}`}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Live Threat Feed */}
        <div className="xl:col-span-2 bg-[#0d1627] border border-cyan-900/30 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              Live Threat Feed
            </h2>
            <span className="text-xs text-gray-500">{THREAT_FEED.length} recent events</span>
          </div>
          <div className="space-y-2">
            {THREAT_FEED.map((t, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-black/20 rounded-xl border border-white/5 hover:border-cyan-900/40 transition-all group">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${SEV_DOT[t.severity]} ${t.severity === 'critical' ? 'animate-pulse' : ''}`} />
                <div className={`text-xs font-semibold w-28 flex-shrink-0 ${SEV_TEXT[t.severity]}`}>{t.type}</div>
                <code className="text-xs text-gray-300 font-mono flex-1">{t.ip}</code>
                <span className={`text-xs px-2 py-0.5 rounded border font-medium ${SEV_BG[t.severity]} ${SEV_TEXT[t.severity]}`}>{t.severity}</span>
                <div className="flex items-center gap-1 text-xs text-gray-600 w-16 text-right">
                  <Clock size={10} />
                  {t.time}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
