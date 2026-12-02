import { useState, useEffect } from 'react'
import { Outlet, NavLink, useLocation } from 'react-router-dom'
import {
  Shield, LayoutDashboard, Radio, Cpu, Bot, Database,
  AlertTriangle, FileText, Settings, LogOut, ChevronRight,
  User, Bell, Search, Wifi
} from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const NAV = [
  { to: '/',             label: 'Overview',           icon: LayoutDashboard, end: true },
  { to: '/monitoring',   label: 'Live Monitoring',     icon: Radio },
  { to: '/detection',    label: 'Threat Detection',    icon: Cpu },
  { to: '/assistant',    label: 'AI Assistant',        icon: Bot },
  { to: '/intelligence', label: 'Threat Intelligence', icon: Database },
  { to: '/incidents',    label: 'Incident Management', icon: AlertTriangle },
  { to: '/reports',      label: 'Reports',             icon: FileText },
  { to: '/settings',     label: 'Settings',            icon: Settings },
]

const PAGE_TITLES = {
  '/':             'Security Overview',
  '/monitoring':   'Live Monitoring',
  '/detection':    'Threat Detection',
  '/assistant':    'AI Security Assistant',
  '/intelligence': 'Threat Intelligence',
  '/incidents':    'Incident Management',
  '/reports':      'Reports',
  '/settings':     'Settings',
}

const NAV_GROUPS = [
  { label: 'Main',          items: ['/', '/monitoring', '/detection'] },
  { label: 'Intelligence',  items: ['/assistant', '/intelligence'] },
  { label: 'Operations',    items: ['/incidents', '/reports'] },
  { label: 'System',        items: ['/settings'] },
]

export default function AppLayout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [time, setTime] = useState(new Date())
  const [alerts, setAlerts] = useState(3)

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const pageTitle = PAGE_TITLES[location.pathname] || 'SENTINEL-X'

  const navByGroup = NAV_GROUPS.map(group => ({
    ...group,
    items: group.items.map(to => NAV.find(n => n.to === to)).filter(Boolean),
  }))

  return (
    <div className="flex h-screen bg-[#070b15] overflow-hidden">

      {/* ── Sidebar ── */}
      <aside className="w-64 flex-shrink-0 flex flex-col border-r border-white/5" style={{ background: 'linear-gradient(180deg, #080d18 0%, #060a14 100%)' }}>

        {/* Logo */}
        <div className="p-5 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500/20 to-cyan-500/5 border border-cyan-500/30 flex items-center justify-center">
                <Shield size={18} className="text-cyan-400" />
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-[#080d18]" />
            </div>
            <div>
              <p className="font-black text-white tracking-widest text-sm">SENTINEL<span className="text-cyan-400">-X</span></p>
              <p className="text-[9px] text-gray-600 uppercase tracking-widest mt-0.5">Cyber Defense Platform</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 overflow-y-auto space-y-5">
          {navByGroup.map(group => (
            <div key={group.label}>
              <p className="text-[9px] font-bold text-gray-700 uppercase tracking-widest px-3 mb-2">{group.label}</p>
              <div className="space-y-0.5">
                {group.items.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group relative ${
                        isActive
                          ? 'text-white'
                          : 'text-gray-500 hover:text-gray-200 hover:bg-white/4'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-500/10 to-transparent border border-cyan-500/20" />
                        )}
                        {isActive && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-cyan-400 rounded-r-full" />
                        )}
                        <Icon
                          size={15}
                          className={`relative z-10 transition-colors ${isActive ? 'text-cyan-400' : 'text-gray-600 group-hover:text-gray-400'}`}
                        />
                        <span className="relative z-10 flex-1">{label}</span>
                        {isActive && <ChevronRight size={11} className="relative z-10 text-cyan-400/60" />}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* System status strip */}
        <div className="mx-3 mb-3 p-3 bg-black/30 rounded-xl border border-white/5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] font-bold text-gray-600 uppercase tracking-widest">System</span>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-[9px] text-green-500 font-medium">All Online</span>
            </div>
          </div>
          <div className="space-y-1.5">
            {[
              { label: 'API',      ok: true },
              { label: 'Database', ok: true },
              { label: 'ML Engine',ok: true },
            ].map(({ label, ok }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-[10px] text-gray-600">{label}</span>
                <span className={`text-[9px] font-semibold ${ok ? 'text-green-500' : 'text-red-400'}`}>
                  {ok ? '● Online' : '● Offline'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* User */}
        <div className="p-3 border-t border-white/5">
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl hover:bg-white/4 transition-all group cursor-pointer mb-1">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-500/20 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold text-cyan-400">
                {(user?.username || 'U')[0].toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user?.username || 'User'}</p>
              <p className="text-[9px] text-gray-500 uppercase tracking-wider">{user?.role || 'analyst'}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-gray-600 hover:text-red-400 hover:bg-red-500/5 transition-all"
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Top bar */}
        <header className="h-14 flex items-center justify-between px-6 flex-shrink-0 border-b border-white/5" style={{ background: '#080d18' }}>
          <div className="flex items-center gap-3">
            <h1 className="text-sm font-bold text-white">{pageTitle}</h1>
            <div className="hidden md:flex items-center gap-1 px-2 py-1 bg-black/30 border border-white/5 rounded-lg">
              <Wifi size={10} className="text-green-400" />
              <span className="text-[10px] text-gray-500">Live</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Clock */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-black/30 border border-white/5 rounded-lg">
              <span className="text-xs text-gray-500 font-mono">{time.toLocaleDateString()}</span>
              <div className="w-px h-3 bg-gray-700" />
              <span className="text-xs text-cyan-400 font-mono font-semibold">{time.toLocaleTimeString()}</span>
            </div>

            {/* Alerts bell */}
            <button className="relative p-2 rounded-lg bg-black/30 border border-white/5 hover:border-cyan-500/30 transition-all">
              <Bell size={14} className="text-gray-500" />
              {alerts > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center">
                  {alerts}
                </span>
              )}
            </button>

            {/* User chip */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-black/30 border border-white/5 rounded-lg">
              <div className="w-5 h-5 rounded-md bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
                <span className="text-[9px] font-bold text-cyan-400">
                  {(user?.username || 'U')[0].toUpperCase()}
                </span>
              </div>
              <span className="text-xs text-gray-400 hidden md:block">{user?.username}</span>
              <span className="text-[9px] px-1.5 py-0.5 bg-cyan-500/10 border border-cyan-500/20 rounded text-cyan-500 uppercase tracking-wider hidden md:block">
                {user?.role}
              </span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6" style={{ background: '#070b15' }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
