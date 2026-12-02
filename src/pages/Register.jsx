import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Shield, AlertCircle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export default function Register() {
  const navigate = useNavigate()
  const { register, loading } = useAuth()
  const [form, setForm] = useState({ email: '', username: '', full_name: '', password: '' })
  const [error, setError] = useState('')

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const res = await register(form)
    if (res.success) navigate('/')
    else setError(res.error)
  }

  return (
    <div className="min-h-screen bg-cyber-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 mb-4">
            <Shield size={28} className="text-cyber-cyan" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-widest">SENTINEL-X</h1>
        </div>

        <div className="bg-[#0d1627] border border-cyan-900/30 rounded-2xl p-8">
          <h2 className="text-lg font-semibold text-white mb-6">Create Account</h2>

          {error && (
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3 mb-5 text-sm text-red-400">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { label: 'Full Name', key: 'full_name', type: 'text', placeholder: 'Jane Smith' },
              { label: 'Email', key: 'email', type: 'email', placeholder: 'jane@example.com' },
              { label: 'Username', key: 'username', type: 'text', placeholder: 'jsmith' },
              { label: 'Password', key: 'password', type: 'password', placeholder: '••••••••' },
            ].map(({ label, key, type, placeholder }) => (
              <div key={key}>
                <label className="block text-xs text-gray-500 mb-1.5 uppercase tracking-wider">{label}</label>
                <input
                  type={type} value={form[key]} onChange={set(key)}
                  required={key !== 'full_name'} placeholder={placeholder}
                  className="w-full bg-[#080d18] border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan/30 transition-all"
                />
              </div>
            ))}

            <button type="submit" disabled={loading}
              className="w-full py-2.5 bg-cyber-cyan text-black font-semibold rounded-lg text-sm hover:bg-cyan-300 disabled:opacity-50 transition-all mt-2">
              {loading ? 'Creating…' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-xs text-gray-600 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-cyber-cyan hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
