import { useEffect, useState } from 'react'
import { Plus, X, ChevronRight, AlertTriangle } from 'lucide-react'
import { incidents as incidentsApi } from '../services/api'
import SeverityBadge from '../components/ui/SeverityBadge'
import StatusBadge from '../components/ui/StatusBadge'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const COLUMNS = ['open', 'investigating', 'contained', 'resolved']
const SEVERITIES = ['critical', 'high', 'medium', 'low']

export default function IncidentManagement() {
  const [all, setAll] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [showCreate, setShowCreate] = useState(false)
  const [noteText, setNoteText] = useState('')
  const [addingNote, setAddingNote] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', severity: 'medium', source_ip: '', affected_systems: '', attack_vector: '' })
  const [creating, setCreating] = useState(false)

  async function fetchAll() {
    setLoading(true)
    try { const r = await incidentsApi.list({ limit: 100 }); setAll(r.data || []) }
    catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { fetchAll() }, [])

  async function handleCreate(e) {
    e.preventDefault(); setCreating(true)
    try { await incidentsApi.create(form); setShowCreate(false); fetchAll() }
    catch {} finally { setCreating(false) }
  }

  async function updateStatus(id, status) {
    try {
      await incidentsApi.update(id, { status })
      setAll(p => p.map(i => i.id === id ? { ...i, status } : i))
      if (selected?.id === id) setSelected(p => ({ ...p, status }))
    } catch {}
  }

  async function addNote(id) {
    if (!noteText.trim()) return
    setAddingNote(true)
    try {
      await incidentsApi.addNote(id, noteText)
      const r = await incidentsApi.get(id)
      setSelected(r.data)
      setNoteText('')
    } catch {} finally { setAddingNote(false) }
  }

  const byStatus = (status) => all.filter(i => i.status === status)

  const COLUMN_STYLES = {
    open:          'border-red-500/20 bg-red-500/5',
    investigating: 'border-orange-500/20 bg-orange-500/5',
    contained:     'border-yellow-500/20 bg-yellow-500/5',
    resolved:      'border-green-500/20 bg-green-500/5',
  }

  return (
    <div className="h-[calc(100vh-10rem)] flex gap-5">
      {/* Kanban board */}
      <div className="flex-1 overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-white">Incident Board</h2>
          <button onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-cyber-cyan text-black text-xs font-semibold rounded-lg hover:bg-cyan-300 transition-all">
            <Plus size={14} /> New Incident
          </button>
        </div>

        {loading ? <LoadingSpinner /> : (
          <div className="grid grid-cols-4 gap-3 h-[calc(100%-3rem)] overflow-hidden">
            {COLUMNS.map(col => (
              <div key={col} className={`rounded-xl border p-3 overflow-y-auto ${COLUMN_STYLES[col]}`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider">{col}</span>
                  <span className="text-xs bg-gray-800 text-gray-400 rounded-full px-2 py-0.5">{byStatus(col).length}</span>
                </div>
                <div className="space-y-2">
                  {byStatus(col).map(inc => (
                    <button key={inc.id} onClick={() => setSelected(inc)}
                      className="w-full text-left bg-[#0d1627] border border-gray-800 rounded-lg p-3 hover:border-cyber-cyan/30 transition-all group">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="text-xs font-medium text-white leading-snug line-clamp-2">{inc.title}</p>
                        <ChevronRight size={12} className="text-gray-600 group-hover:text-cyber-cyan flex-shrink-0 mt-0.5" />
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <SeverityBadge severity={inc.severity} />
                        {inc.source_ip && <span className="text-[10px] text-gray-600 font-mono">{inc.source_ip}</span>}
                      </div>
                      <p className="text-[10px] text-gray-600 mt-2">{new Date(inc.created_at).toLocaleDateString()}</p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detail panel */}
      {selected && (
        <div className="w-96 flex-shrink-0 bg-[#0d1627] border border-cyan-900/30 rounded-xl p-5 overflow-y-auto">
          <div className="flex items-start justify-between mb-4">
            <h3 className="text-sm font-semibold text-white leading-snug pr-4">{selected.title}</h3>
            <button onClick={() => setSelected(null)} className="text-gray-600 hover:text-white flex-shrink-0"><X size={16} /></button>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            <SeverityBadge severity={selected.severity} />
            <StatusBadge status={selected.status} />
          </div>

          {selected.description && <p className="text-xs text-gray-400 mb-4 leading-relaxed">{selected.description}</p>}

          {[['Source IP', selected.source_ip], ['Attack Vector', selected.attack_vector], ['Affected Systems', selected.affected_systems]].map(([label, val]) =>
            val ? <div key={label} className="mb-2"><p className="text-[10px] text-gray-600 uppercase tracking-wider">{label}</p><p className="text-xs text-gray-300 font-mono">{val}</p></div> : null
          )}

          {/* Status changer */}
          <div className="mt-4 mb-5">
            <p className="text-[10px] text-gray-600 uppercase tracking-wider mb-2">Update Status</p>
            <div className="grid grid-cols-2 gap-1.5">
              {COLUMNS.map(s => (
                <button key={s} onClick={() => updateStatus(selected.id, s)}
                  className={`py-1.5 text-xs rounded-lg border transition-all ${selected.status === s ? 'bg-cyan-500/10 border-cyan-500/30 text-cyber-cyan' : 'border-gray-700 text-gray-500 hover:border-gray-600 hover:text-gray-300'}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <p className="text-[10px] text-gray-600 uppercase tracking-wider mb-2">Investigation Notes</p>
            <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
              {(selected.notes || []).length === 0
                ? <p className="text-xs text-gray-600">No notes yet.</p>
                : selected.notes.map(n => (
                  <div key={n.id} className="bg-black/20 rounded-lg p-2.5">
                    <p className="text-xs text-gray-300 leading-relaxed">{n.content}</p>
                    <p className="text-[10px] text-gray-600 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                  </div>
                ))
              }
            </div>
            <div className="flex gap-2">
              <input value={noteText} onChange={e => setNoteText(e.target.value)}
                placeholder="Add investigation note..."
                className="flex-1 bg-[#080d18] border border-gray-700 rounded-lg px-3 py-2 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-cyber-cyan transition-all" />
              <button onClick={() => addNote(selected.id)} disabled={addingNote || !noteText.trim()}
                className="px-3 py-2 bg-cyber-cyan text-black text-xs font-semibold rounded-lg disabled:opacity-40 hover:bg-cyan-300 transition-all">
                {addingNote ? '…' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-[#0d1627] border border-cyan-900/30 rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-white flex items-center gap-2"><AlertTriangle size={16} className="text-orange-400" /> New Incident</h3>
              <button onClick={() => setShowCreate(false)}><X size={16} className="text-gray-500 hover:text-white" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              {[
                { label: 'Title', key: 'title', required: true },
                { label: 'Source IP', key: 'source_ip' },
                { label: 'Affected Systems', key: 'affected_systems' },
                { label: 'Attack Vector', key: 'attack_vector' },
              ].map(({ label, key, required }) => (
                <div key={key}>
                  <label className="block text-xs text-gray-500 mb-1">{label}</label>
                  <input value={form[key]} required={required} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    className="w-full bg-[#080d18] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyber-cyan transition-all" />
                </div>
              ))}
              <div>
                <label className="block text-xs text-gray-500 mb-1">Description</label>
                <textarea value={form.description} rows={3} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                  className="w-full bg-[#080d18] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyber-cyan transition-all resize-none" />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Severity</label>
                <select value={form.severity} onChange={e => setForm(p => ({ ...p, severity: e.target.value }))}
                  className="w-full bg-[#080d18] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyber-cyan transition-all">
                  {SEVERITIES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" disabled={creating} className="flex-1 py-2.5 bg-cyber-cyan text-black font-semibold text-sm rounded-lg disabled:opacity-50 hover:bg-cyan-300 transition-all">{creating ? 'Creating…' : 'Create'}</button>
                <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2.5 bg-gray-800 text-gray-300 text-sm rounded-lg hover:bg-gray-700 transition-all">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
