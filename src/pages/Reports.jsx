import { useState } from 'react'
import { FileText, Download, Table, Info } from 'lucide-react'
import { reports as reportsApi } from '../services/api'

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

export default function Reports() {
  const [pdfLoading, setPdfLoading] = useState(false)
  const [csvLoading, setCsvLoading] = useState(false)
  const [pdfDone, setPdfDone] = useState(null)
  const [csvDone, setCsvDone] = useState(null)
  const [error, setError] = useState('')

  async function downloadPDF() {
    setPdfLoading(true); setError('')
    try {
      const res = await reportsApi.downloadPDF()
      triggerDownload(res.data, 'sentinelx_report.pdf')
      setPdfDone(new Date().toLocaleString())
    } catch { setError('PDF generation failed. Ensure the backend is running.') }
    finally { setPdfLoading(false) }
  }

  async function downloadCSV() {
    setCsvLoading(true); setError('')
    try {
      const res = await reportsApi.downloadCSV()
      triggerDownload(res.data, 'sentinelx_events.csv')
      setCsvDone(new Date().toLocaleString())
    } catch { setError('CSV export failed.') }
    finally { setCsvLoading(false) }
  }

  const cards = [
    {
      title: 'Security Incident Report',
      description: 'Comprehensive PDF report covering executive summary, all active incidents, recent threat alerts, and AI-assisted analysis. Includes severity distribution and key metrics.',
      icon: FileText,
      color: 'cyan',
      action: downloadPDF,
      loading: pdfLoading,
      done: pdfDone,
      label: 'Download PDF',
      filename: 'sentinelx_report.pdf',
    },
    {
      title: 'Security Events CSV Export',
      description: 'Full export of security events including source/destination IPs, protocols, event types, severity, anomaly flags, and confidence scores. Suitable for SIEM import or offline analysis.',
      icon: Table,
      color: 'green',
      action: downloadCSV,
      loading: csvLoading,
      done: csvDone,
      label: 'Export CSV',
      filename: 'sentinelx_events.csv',
    },
  ]

  return (
    <div className="max-w-2xl space-y-6">
      <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-xl px-4 py-3 text-xs text-cyan-400 flex items-start gap-2">
        <Info size={14} className="mt-0.5 flex-shrink-0" />
        Reports are generated from live database data. PDF reports include AI-assisted analysis — all findings should be verified by a qualified security analyst before taking action.
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">{error}</div>
      )}

      {cards.map(({ title, description, icon: Icon, color, action, loading, done, label, filename }) => (
        <div key={title} className="bg-[#0d1627] border border-cyan-900/30 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className={`p-3 rounded-xl ${color === 'cyan' ? 'bg-cyan-500/10 border border-cyan-500/20' : 'bg-green-500/10 border border-green-500/20'}`}>
              <Icon size={22} className={color === 'cyan' ? 'text-cyber-cyan' : 'text-cyber-green'} />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed mb-4">{description}</p>
              <div className="flex items-center gap-4">
                <button onClick={action} disabled={loading}
                  className={`flex items-center gap-2 px-5 py-2.5 font-semibold text-sm rounded-lg transition-all disabled:opacity-50 ${
                    color === 'cyan'
                      ? 'bg-cyber-cyan text-black hover:bg-cyan-300'
                      : 'bg-cyber-green text-black hover:bg-green-300'
                  }`}>
                  {loading ? (
                    <><div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> Generating…</>
                  ) : (
                    <><Download size={16} /> {label}</>
                  )}
                </button>
                {done && <p className="text-xs text-gray-500">Last downloaded: {done}</p>}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
