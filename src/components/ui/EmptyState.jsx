import { Database } from 'lucide-react'

export default function EmptyState({ icon: Icon = Database, message = 'No data available' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="p-4 rounded-full bg-gray-800/50 mb-4">
        <Icon size={28} className="text-gray-600" />
      </div>
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  )
}
