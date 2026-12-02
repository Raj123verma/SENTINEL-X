import { useEffect, useState, useRef } from 'react'
import { Upload, CloudUpload, Filter } from 'lucide-react'
import { monitoring } from '../services/api'
import SeverityBadge from '../components/ui/SeverityBadge'
import StatusBadge from '../components/ui/StatusBadge'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'

const SEVERITIES = ['all', 'critical', 'high', 'medium', 'low', 'info']

export default function LiveMonitoring() {
  const [events, setEvents] = useState([])
  const [alerts, setAlerts] = useState([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [severity, setSeverity] = useState('all')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadResult, setUploadResult] = useState(null)
  const [uploadError, setUploadError] = useState('')
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef()
  const LIMIT = 20

  async function fetchEvents() {
    setLoading(true)
    try {
      const params = { page, limit: LIMIT, ...(severity !== 'all' && { severity }) }
      const [ev, al] = await Promise.all([
        monitoring.getEvents(params),
        monitoring.getAlerts({ limit: 10, status: 'open' }),
      ])
      setEvents(ev.data || [])
      setTotal(ev.data?.length || 0)
      setAlerts(al.data || [])
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { fetchEvents() }, [page, severity])

  async function handleUpload(file) {
    if (!file) return
    setUploading(true); setUploadError(''); setUploadResult(null)
    const fd = new FormData()
    fd.append('file', file)
    try {
      const res = await monitoring.uploadPcap(fd)
      setUploadResult(res.data)
      fetchEvents()
    } catch (e) {
      setUploadError(e.response?.data?.detail || 'Upload failed')
    } finally { setUploading(false) }
  }

  const onDrop = (e) => {
    e.preventDefault(); setDragging(false)
    handleUpload(e.dataTransfer.files[0])
  }

  return (
    <div className="space-y-6">
      {/* Upload zone */}
      <div className="bg-[#0d1627] border border-cyan-900/30 rounded-xl p-6">
        <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Upload size={16} className="text-cyber-cyan" /> PCAP File Analysis
        </h2>
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => fileRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all ${
            dragging ? 'border-cyber-cyan bg-cyan-500/5' : 'border-gray-700 hover:border-cyan-700'
          }`}
        >
          <CloudUpload size={36} className={`mx-auto mb-3 ${dragging ? 'text-cyber-cyan' : 'text-gray-600'}`} />
          <p className="text-sm text-gray-400">Drag & drop a PCAP file, or <span className="text-cyber-cyan">browse</span></p>
          <p className="text-xs text-gray-600 mt-1">Only authorized network captures (.pcap, .pcapng)</p>
          <input ref={fileRef} type="file" accept=".pcap,.pcapng" className="hidden"
            onChange={e => handleUpload(e.target.files[0])} />
        </div>

        {uploading && <div className="mt-4"><LoadingSpinner text="Analyzing PCAP..." /></div>}

        {uploadError && (
          <div className="mt-4 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-sm text-red-400">{uploadError}</div>
        )}

        {uploadResult && (
          <div className="mt-4 bg-green-500/10 border border-green-500/20 rounded-xl p-4">
            <p className="text-sm font-semibold text-green-400 mb-2">✓ Analysis Complete</p>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="text-center"><p className="text-white font-bold text-lg">{uploadResult.total_events || 0}</p><p className="text-gray-500">Events Extracted</p></div>
              <div className="text-center"><p className="text-orange-400 font-bold text-lg">{uploadResult.anomalies_detected || 0}</p><p className="text-gray-500">Anomalies</p></div>
              <div className="text-center"><p className="text-red-400 font-bold text-lg">{uploadResult.alerts_generated || 0}</p><p className="text-gray-500">Alerts Generated</p></div>
            </div>
          </div>
        )}
      </div>

      {/* Events table */}
      <div className="bg-[#0d1627] border border-cyan-900/30 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-white">Security Events ({total})</h2>
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-gray-600" />
            <select value={severity} onChange={e => { setSeverity(e.target.value); setPage(1) }}
              className="bg-[#080d18] border border-gray-700 rounded-lg px-3 py-1.5 text-xs text-gray-300 focus:outline-none focus:border-cyber-cyan">
              {SEVERITIES.map(s => <option key={s} value={s}>{s === 'all' ? 'All Severities' : s}</option>)}
            </select>
          </div>
        </div>

        {loading ? <LoadingSpinner /> : events.length === 0 ? <EmptyState message="No events yet. Upload a PCAP file to get started." /> : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-800 text-gray-500 uppercase tracking-wider">
                  {['Time', 'Source IP', 'Dest IP', 'Protocol', 'Type', 'Severity', 'Confidence'].map(h => (
                    <th key={h} className="pb-2 text-left font-medium pr-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50">
                {events.map(e => (
                  <tr key={e.id} className="hover:bg-white/2 transition-colors">
                    <td className="py-2.5 pr-4 text-gray-500 font-mono whitespace-nowrap">{new Date(e.created_at).toLocaleTimeString()}</td>
                    <td className="py-2.5 pr-4 font-mono text-cyber-cyan">{e.source_ip || '—'}</td>
                    <td className="py-2.5 pr-4 font-mono text-gray-400">{e.destination_ip || '—'}</td>
                    <td className="py-2.5 pr-4 text-gray-400 uppercase">{e.protocol || '—'}</td>
                    <td className="py-2.5 pr-4 text-gray-300">{e.event_type?.replace(/_/g, ' ') || '—'}</td>
                    <td className="py-2.5 pr-4"><SeverityBadge severity={e.severity} /></td>
                    <td className="py-2.5 text-gray-400">{((e.confidence_score || 0) * 100).toFixed(0)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {total > LIMIT && (
          <div className="flex items-center justify-between mt-4 text-xs text-gray-500">
            <span>Page {page} of {Math.ceil(total / LIMIT)}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1 bg-gray-800 hover:bg-gray-700 disabled:opacity-30 rounded transition-colors">Prev</button>
              <button onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(total / LIMIT)}
                className="px-3 py-1 bg-gray-800 hover:bg-gray-700 disabled:opacity-30 rounded transition-colors">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
