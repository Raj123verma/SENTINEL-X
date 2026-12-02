import { useState } from 'react'
import { Cpu, AlertCircle, CheckCircle, Info } from 'lucide-react'
import { ai } from '../services/api'
import SeverityBadge from '../components/ui/SeverityBadge'
import LoadingSpinner from '../components/ui/LoadingSpinner'

const PROTOCOLS = ['tcp', 'udp', 'icmp', 'other']

export default function ThreatDetection() {
  const [form, setForm] = useState({
    source_ip: '', destination_ip: '', protocol: 'tcp',
    source_port: 54321, destination_port: 80,
    bytes_transferred: 1024, packet_count: 10, duration_ms: 500,
  })
  const [result, setResult] = useState(null)
  const [perf, setPerf] = useState(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [loadingPerf, setLoadingPerf] = useState(false)
  const [error, setError] = useState('')

  const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }))

  async function handleAnalyze(e) {
    e.preventDefault(); setError(''); setResult(null); setAnalyzing(true)
    try {
      // Build 13-dim feature vector matching feature_extractor.py
      const proto_map = { tcp: 6, udp: 17, icmp: 1, other: 0 }
      const proto_num = proto_map[form.protocol] ?? 0
      const src_port = parseInt(form.source_port) || 0
      const dst_port = parseInt(form.destination_port) || 0
      const bytes_tx = parseFloat(form.bytes_transferred) || 0
      const pkt_cnt = parseFloat(form.packet_count) || 1
      const dur_ms = parseFloat(form.duration_ms) || 0
      const bpp = bytes_tx / Math.max(pkt_cnt, 1)
      const log1p = x => Math.log1p(Math.max(x, 0))
      const features = [
        proto_num,
        src_port / 65535,
        dst_port / 65535,
        log1p(bytes_tx),
        log1p(pkt_cnt),
        log1p(dur_ms),
        dst_port < 1024 ? 1.0 : 0.0,
        src_port > 49151 ? 1.0 : 0.0,
        log1p(bpp),
        form.protocol === 'icmp' ? 1.0 : 0.0,
        form.protocol === 'tcp' ? 1.0 : 0.0,
        form.protocol === 'udp' ? 1.0 : 0.0,
        [22, 23, 3389, 445, 1433, 3306, 5900, 8080, 8443].includes(dst_port) ? 1.0 : 0.0,
      ]
      const res = await ai.analyze({
        features,
        source_ip: form.source_ip || null,
        destination_ip: form.destination_ip || null,
        protocol: form.protocol,
      })
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed')
    } finally { setAnalyzing(false) }
  }

  async function loadPerf() {
    setLoadingPerf(true)
    try { const r = await ai.getModelPerformance(); setPerf(r.data) }
    catch {} finally { setLoadingPerf(false) }
  }

  const fields = [
    { label: 'Source IP', key: 'source_ip', type: 'text', placeholder: '192.168.1.100' },
    { label: 'Destination IP', key: 'destination_ip', type: 'text', placeholder: '10.0.0.1' },
    { label: 'Source Port', key: 'source_port', type: 'number', placeholder: '54321' },
    { label: 'Destination Port', key: 'destination_port', type: 'number', placeholder: '80' },
    { label: 'Bytes Transferred', key: 'bytes_transferred', type: 'number', placeholder: '1024' },
    { label: 'Packet Count', key: 'packet_count', type: 'number', placeholder: '10' },
    { label: 'Duration (ms)', key: 'duration_ms', type: 'number', placeholder: '500' },
  ]

  const severityGradient = { critical: 'from-red-900/20', high: 'from-orange-900/20', medium: 'from-yellow-900/20', low: 'from-green-900/20', info: 'from-blue-900/20' }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Analysis form */}
      <div className="bg-[#0d1627] border border-cyan-900/30 rounded-xl p-6">
        <h2 className="text-sm font-semibold text-white mb-5 flex items-center gap-2">
          <Cpu size={16} className="text-cyber-cyan" /> Manual Traffic Analysis
        </h2>

        <form onSubmit={handleAnalyze} className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {fields.map(({ label, key, type, placeholder }) => (
              <div key={key}>
                <label className="block text-xs text-gray-500 mb-1.5 uppercase tracking-wider">{label}</label>
                <input type={type} value={form[key]} onChange={set(key)} placeholder={placeholder}
                  className="w-full bg-[#080d18] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan/20 transition-all" />
              </div>
            ))}
            <div>
              <label className="block text-xs text-gray-500 mb-1.5 uppercase tracking-wider">Protocol</label>
              <select value={form.protocol} onChange={set('protocol')}
                className="w-full bg-[#080d18] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyber-cyan transition-all">
                {PROTOCOLS.map(p => <option key={p} value={p}>{p.toUpperCase()}</option>)}
              </select>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 text-sm text-red-400">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <button type="submit" disabled={analyzing}
            className="px-6 py-2.5 bg-cyber-cyan text-black font-semibold rounded-lg text-sm hover:bg-cyan-300 disabled:opacity-50 transition-all">
            {analyzing ? 'Analyzing…' : 'Analyze Traffic'}
          </button>
        </form>

        {analyzing && <div className="mt-4"><LoadingSpinner text="Running ML analysis..." /></div>}

        {result && (
          <div className={`mt-6 bg-gradient-to-br ${severityGradient[result.severity] || 'from-gray-900/20'} to-transparent border border-gray-700 rounded-xl p-5`}>
            <div className="flex items-center gap-3 mb-4">
              {result.is_anomaly ? <AlertCircle className="text-red-400" size={20} /> : <CheckCircle className="text-green-400" size={20} />}
              <h3 className="font-semibold text-white">{result.attack_type}</h3>
              <SeverityBadge severity={result.severity} />
            </div>
            <div className="mb-4">
              <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                <span>Confidence</span><span className="text-white">{(result.confidence * 100).toFixed(1)}%</span>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <div className="h-full bg-cyber-cyan rounded-full transition-all" style={{ width: `${result.confidence * 100}%` }} />
              </div>
            </div>
            <div className="bg-black/30 rounded-lg p-3 mb-4">
              <p className="text-xs text-gray-500 mb-1">AI Explanation</p>
              <p className="text-sm text-gray-300">{result.explanation}</p>
            </div>
            {result.recommendations?.length > 0 && (
              <div>
                <p className="text-xs text-gray-500 mb-2 flex items-center gap-1"><Info size={12} /> Recommendations</p>
                <ul className="space-y-1">
                  {result.recommendations.map((r, i) => (
                    <li key={i} className="text-xs text-gray-400 flex items-start gap-2">
                      <span className="text-cyber-green mt-0.5">→</span> {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Model performance */}
      <div className="bg-[#0d1627] border border-cyan-900/30 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-white">Model Performance</h2>
          <button onClick={loadPerf} disabled={loadingPerf}
            className="px-4 py-1.5 bg-gray-800 hover:bg-gray-700 text-xs text-gray-300 rounded-lg transition-colors disabled:opacity-50">
            {loadingPerf ? 'Loading…' : 'Load Metrics'}
          </button>
        </div>

        <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-lg px-4 py-3 mb-4 text-xs text-cyan-400 flex items-start gap-2">
          <Info size={14} className="mt-0.5 flex-shrink-0" />
          Models trained on synthetic data approximating CICIDS2017 feature patterns. Metrics reflect training distribution, not real-world performance.
        </div>

        {loadingPerf && <LoadingSpinner />}

        {perf && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-gray-800 text-gray-500 uppercase tracking-wider">
                  <th className="pb-2 text-left">Class</th>
                  <th className="pb-2 text-right">Precision</th>
                  <th className="pb-2 text-right">Recall</th>
                  <th className="pb-2 text-right">F1-Score</th>
                  <th className="pb-2 text-right">Support</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50">
                {Object.entries(perf).filter(([k]) => !['accuracy','macro avg','weighted avg'].includes(k)).map(([cls, m]) => (
                  <tr key={cls} className="hover:bg-white/2">
                    <td className="py-2 text-gray-300">{cls}</td>
                    <td className="py-2 text-right text-cyber-cyan">{(m.precision * 100).toFixed(1)}%</td>
                    <td className="py-2 text-right text-cyber-green">{(m.recall * 100).toFixed(1)}%</td>
                    <td className="py-2 text-right text-orange-400">{(m['f1-score'] * 100).toFixed(1)}%</td>
                    <td className="py-2 text-right text-gray-500">{m.support}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
