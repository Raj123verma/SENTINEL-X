const STATUS_STYLES = {
  open:           'bg-red-500/10 text-red-400 border-red-500/20',
  investigating:  'bg-orange-500/10 text-orange-400 border-orange-500/20',
  contained:      'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  resolved:       'bg-green-500/10 text-green-400 border-green-500/20',
  closed:         'bg-gray-500/10 text-gray-400 border-gray-500/20',
  acknowledged:   'bg-blue-500/10 text-blue-400 border-blue-500/20',
  false_positive: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
}

export default function StatusBadge({ status }) {
  const s = (status || 'open').toLowerCase()
  const cls = STATUS_STYLES[s] || STATUS_STYLES.open
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${cls}`}>
      {s.replace('_', ' ')}
    </span>
  )
}
