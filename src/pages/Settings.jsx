import { useEffect, useState } from 'react'
import { User, Server, CheckCircle, XCircle, RefreshCw } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const SERVICES = [
  { label: 'Backend API', url: '/health' },
  { label: 'AI Service', url: '/api/ai/model-performance' },
]

export default function Settings() {
  const { user } = useAuth()
  const [statuses, setStatuses] = useState({})
  const [checking, setChecking] = useState(false)

  async function checkServices() {
    setChecking(true)
    const results = {}
    for (const { label, url } of SERVICES) {
      try {
        const token = localStorage.getItem('sentinel_token')
        const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } })
        results[label] = r.ok ? 'up' : 'down'
      } catch { results[label] = 'down' }
    }
    // Check DB via stats endpoint
    try {
      const token = localStorage.getItem('sentinel_token')
      const r = await fetch('/api/dashboard/stats', { headers: { Authorization: `Bearer ${token}` } })
      results['Database'] = r.ok ? 'up' : 'down'
    } catch { results['Database'] = 'down' }
    setStatuses(results)
    setChecking(false)
  }

  useEffect(() => {
    checkServices()
    const id = setInterval(checkServices, 10000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="max-w-2xl space-y-6">
      {/* Profile */}
      <div className="bg-[#0d1627] border border-cyan-900/30 rounded-xl p-6">
        <h2 className="text-sm font-semibold text-white mb-5 flex items-center gap-2">
          <User size={16} className="text-cyber-cyan" /> Profile
        </h2>
        <div className="grid grid-cols-2 gap-4 mb-6">
          {[
            ['Username', user?.username],
            ['Email', user?.email],
            ['Full Name', user?.full_name || '—'],
            ['Role', user?.role],
          ].map(([label, val]) => (
            <div key={label}>
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">{label}</p>
              <p className="text-sm text-white font-medium">{val}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-800 pt-5">
          <h3 className="text-sm text-white mb-3">Change Password</h3>
          <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-lg px-4 py-3 text-xs text-cyan-400">
            Password change via the UI is coming soon. Use the API endpoint PUT /api/auth/password directly in the meantime.
          </div>
        </div>
      </div>

      {/* System status */}
      <div className="bg-[#0d1627] border border-cyan-900/30 rounded-xl p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Server size={16} className="text-cyber-cyan" /> System Status
          </h2>
          <button onClick={checkServices} disabled={checking}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-200 transition-colors disabled:opacity-40">
            <RefreshCw size={13} className={checking ? 'animate-spin' : ''} /> Recheck
          </button>
        </div>

        <div className="space-y-3">
          {['Backend API', 'Database', 'AI Service'].map(svc => {
            const status = statuses[svc]
            const isUp = status === 'up'
            const unknown = !status
            return (
              <div key={svc} className="flex items-center justify-between p-3 bg-black/20 rounded-lg">
                <span className="text-sm text-gray-300">{svc}</span>
                <div className="flex items-center gap-2">
                  {unknown ? (
                    <div className="w-4 h-4 border-2 border-gray-600 border-t-gray-400 rounded-full animate-spin" />
                  ) : isUp ? (
                    <><CheckCircle size={16} className="text-cyber-green" /><span className="text-xs text-green-400">Operational</span></>
                  ) : (
                    <><XCircle size={16} className="text-red-400" /><span className="text-xs text-red-400">Unavailable</span></>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Version info */}
      <div className="bg-[#0d1627] border border-cyan-900/30 rounded-xl p-5">
        <h2 className="text-xs text-gray-500 uppercase tracking-wider mb-3">Platform Info</h2>
        <div className="grid grid-cols-2 gap-3 text-xs">
          {[['Platform', 'SENTINEL-X'], ['Version', '1.0.0'], ['ML Models', 'Isolation Forest + Random Forest'], ['Database', 'PostgreSQL 16']].map(([k, v]) => (
            <div key={k}><p className="text-gray-600">{k}</p><p className="text-gray-300 font-medium">{v}</p></div>
          ))}
        </div>
      </div>
    </div>
  )
}
