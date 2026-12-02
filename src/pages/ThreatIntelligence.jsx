import { useEffect, useState } from 'react'
import { Plus, Trash2, Shield, Database } from 'lucide-react'
import { intelligence } from '../services/api'
import SeverityBadge from '../components/ui/SeverityBadge'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'
import { useAuth } from '../hooks/useAuth'

const IOC_TYPES = ['ip', 'domain', 'url', 'hash_md5', 'hash_sha256', 'email', 'cve']

export default function ThreatIntelligence() {
  const { user } = useAuth()
  const [tab, setTab] = useState('iocs')
  const [iocs, setIocs] = useState([])
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ value: '', ioc_type: 'ip', threat_name: '', severity: 'medium', confidence: 0.7, description: '', source: '' })
  const [submitting, setSubmitting] = useState(false)

  async function fetchData() {
    setLoading(true)
    try {
      const [i, r] = await Promise.all([intelligence.getIOCs(), intelligence.getReports()])
      setIocs(i.data || [])
      setReports(r.data || [])
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [])

  async function handleCreate(e) {
    e.preventDefault(); setSubmitting(true)
    try {
      await intelligence.createIOC({ ...form, confidence: parseFloat(form.confidence) })
      setShowForm(false); setForm({ value: '', ioc_type: 'ip', threat_name: '', severity: 'medium', confidence: 0.7, description: '', source: '' })
      fetchData()
    } catch {}
    finally { setSubmitting(false) }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this IOC?')) return
    await intelligence.deleteIOC(id)
    setIocs(p => p.filter(i => i.id !== id))
  }

  const TYPE_COLORS = { ip: 'text-red-400', domain: 'text-orange-400', url: 'text-yellow-400', hash_md5: 'text-blue-400', hash_sha256: 'text-blue-400', email: 'text-purple-400', cve: 'text-cyan-400' }

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="flex gap-1 bg-[#0d1627] border border-cyan-900/30 rounded-xl p-1 w-fit">
        {[['iocs', 'IOCs', Shield], ['reports', 'Threat Reports', Database]].map(([id, label, Icon]) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === id ? 'bg-cyan-500/10 text-cyber-cyan border border-cyan-500/20' : 'text-gray-500 hover:text-gray-200'}`}>
            <Icon size={14} />{label}
          </button>
        ))}
      </div>

      {/* IOCs Tab */}
      {tab === 'iocs' && (
        <div className="bg-[#0d1627] border border-cyan-900/30 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-white">Indicators of Compromise</h2>
            {user?.role === 'admin' && (
              <button onClick={() => setShowForm(p => !p)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-cyber-cyan text-black text-xs font-semibold rounded-lg hover:bg-cyan-300 transition-all">
                <Plus size={14} /> Add IOC
              </button>
            )}
          </div>

          {showForm && (
            <form onSubmit={handleCreate} className="bg-black/20 rounded-xl p-4 mb-5 grid grid-cols-2 gap-3">
              {[
                { label: 'Value', key: 'value', type: 'text', span: 2 },
                { label: 'Threat Name', key: 'threat_name', type: 'text' },
                { label: 'Source', key: 'source', type: 'text' },
                { label: 'Confidence (0-1)', key: 'confidence', type: 'number' },
              ].map(({ label, key, type, span }) => (
                <div key={key} className={span === 2 ? 'col-span-2' : ''}>
                  <label className="block text-xs text-gray-500 mb-1">{label}</label>
                  <input type={type} value={form[key]} step={type === 'number' ? 0.1 : undefined} min={type === 'number' ? 0 : undefined} max={type === 'number' ? 1 : undefined}
                    onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    className="w-full bg-[#080d18] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyber-cyan transition-all" />
                </div>
              ))}
              <div>
                <label className="block text-xs text-gray-500 mb-1">Type</label>
                <select value={form.ioc_type} onChange={e => setForm(p => ({ ...p, ioc_type: e.target.value }))}
                  className="w-full bg-[#080d18] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyber-cyan transition-all">
                  {IOC_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Severity</label>
                <select value={form.severity} onChange={e => setForm(p => ({ ...p, severity: e.target.value }))}
                  className="w-full bg-[#080d18] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyber-cyan transition-all">
                  {['critical','high','medium','low'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="col-span-2 flex gap-2">
                <button type="submit" disabled={submitting} className="px-4 py-1.5 bg-cyber-cyan text-black text-xs font-semibold rounded-lg disabled:opacity-50">{submitting ? 'Saving…' : 'Save IOC'}</button>
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-1.5 bg-gray-700 text-gray-300 text-xs rounded-lg hover:bg-gray-600">Cancel</button>
              </div>
            </form>
          )}

          {loading ? <LoadingSpinner /> : iocs.length === 0 ? <EmptyState message="No IOCs found." /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-500 uppercase tracking-wider">
                    {['Value', 'Type', 'Threat', 'Severity', 'Confidence', 'Source', ''].map(h => <th key={h} className="pb-2 text-left font-medium pr-4">{h}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/50">
                  {iocs.map(ioc => (
                    <tr key={ioc.id} className="hover:bg-white/2">
                      <td className="py-2.5 pr-4 font-mono text-gray-300 max-w-[180px] truncate">{ioc.value}</td>
                      <td className="py-2.5 pr-4"><span className={`font-medium ${TYPE_COLORS[ioc.ioc_type] || 'text-gray-400'}`}>{ioc.ioc_type}</span></td>
                      <td className="py-2.5 pr-4 text-gray-400">{ioc.threat_name || '—'}</td>
                      <td className="py-2.5 pr-4"><SeverityBadge severity={ioc.severity} /></td>
                      <td className="py-2.5 pr-4 text-gray-400">{((ioc.confidence || 0) * 100).toFixed(0)}%</td>
                      <td className="py-2.5 pr-4 text-gray-500">{ioc.source || '—'}</td>
                      <td className="py-2.5">
                        {user?.role === 'admin' && (
                          <button onClick={() => handleDelete(ioc.id)} className="text-gray-600 hover:text-red-400 transition-colors"><Trash2 size={13} /></button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Reports Tab */}
      {tab === 'reports' && (
        <div className="space-y-3">
          {loading ? <LoadingSpinner /> : reports.length === 0 ? <EmptyState message="No threat reports." /> :
            reports.map(r => (
              <div key={r.id} className="bg-[#0d1627] border border-cyan-900/30 rounded-xl p-5">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <h3 className="text-sm font-semibold text-white">{r.title}</h3>
                  <SeverityBadge severity={r.severity} />
                </div>
                {r.threat_actor && <p className="text-xs text-orange-400 mb-2">Threat Actor: {r.threat_actor}</p>}
                {r.summary && <p className="text-xs text-gray-400 mb-3 leading-relaxed">{r.summary}</p>}
                <div className="flex flex-wrap gap-2">
                  {r.tags?.split(',').map(t => t.trim()).filter(Boolean).map(tag => (
                    <span key={tag} className="text-[10px] px-2 py-0.5 bg-gray-800 text-gray-400 rounded-full">{tag}</span>
                  ))}
                  {r.cve_ids && <span className="text-[10px] px-2 py-0.5 bg-cyan-500/10 text-cyan-400 rounded-full border border-cyan-500/20">{r.cve_ids}</span>}
                </div>
              </div>
            ))
          }
        </div>
      )}
    </div>
  )
}
