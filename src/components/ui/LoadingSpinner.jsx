export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-12">
      <div className="w-6 h-6 border-2 border-cyber-cyan/20 border-t-cyber-cyan rounded-full animate-spin" />
      {text && <span className="text-sm text-gray-500">{text}</span>}
    </div>
  )
}
