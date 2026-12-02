import { useState, useRef, useEffect } from 'react'
import { Send, Shield, User, Cpu, Info } from 'lucide-react'
import { assistant as assistantApi } from '../services/api'

const EXAMPLES = [
  'Explain what a brute force attack is and how to stop it.',
  'What is a port scan and what should I do when one is detected?',
  'How should I respond to a DDoS attack?',
  'What does Isolation Forest do and how does it detect anomalies?',
]

const SOURCE_BADGE = {
  openai:     'bg-green-500/10 text-green-400 border-green-500/20',
  gemini:     'bg-purple-500/10 text-purple-400 border-purple-500/20',
  rule_based: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
}

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello. I am SENTINEL-X AI Assistant. I can explain threats, summarize incidents, and provide remediation guidance. How can I help you today?', source: 'rule_based' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef()

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  async function send(text) {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    setMessages(p => [...p, { role: 'user', content: msg }])
    setLoading(true)
    try {
      const res = await assistantApi.chat(msg, '')
      setMessages(p => [...p, { role: 'assistant', content: res.data.response, source: res.data.source, confidence: res.data.confidence }])
    } catch {
      setMessages(p => [...p, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', source: 'rule_based' }])
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-10rem)]">
      {/* Header info */}
      <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-xl px-4 py-3 mb-4 text-xs text-cyan-400 flex items-start gap-2 flex-shrink-0">
        <Info size={14} className="mt-0.5 flex-shrink-0" />
        AI responses are clearly labeled. Rule-based responses come from a curated knowledge base. Verified findings are marked separately from AI-generated recommendations. Never treat AI advice as a substitute for qualified security analysis.
      </div>

      {/* Quick prompts */}
      <div className="flex flex-wrap gap-2 mb-4 flex-shrink-0">
        {EXAMPLES.map((ex, i) => (
          <button key={i} onClick={() => send(ex)}
            className="text-xs px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white rounded-full border border-gray-700 hover:border-gray-600 transition-all">
            {ex.length > 45 ? ex.slice(0, 45) + '…' : ex}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
              m.role === 'user' ? 'bg-gray-700' : 'bg-cyan-500/20 border border-cyan-500/30'
            }`}>
              {m.role === 'user' ? <User size={14} className="text-gray-300" /> : <Shield size={14} className="text-cyber-cyan" />}
            </div>
            <div className={`max-w-[80%] ${m.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
              <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-cyan-500/10 border border-cyan-500/20 text-white rounded-tr-sm'
                  : 'bg-[#0d1627] border border-gray-800 text-gray-300 rounded-tl-sm'
              }`}>
                {m.content}
              </div>
              {m.source && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full border ${SOURCE_BADGE[m.source] || SOURCE_BADGE.rule_based}`}>
                  {m.source === 'rule_based' ? 'Rule-based' : m.source === 'openai' ? 'OpenAI' : 'Gemini'}
                  {m.confidence ? ` · ${(m.confidence * 100).toFixed(0)}%` : ''}
                </span>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center flex-shrink-0">
              <Cpu size={14} className="text-cyber-cyan animate-pulse" />
            </div>
            <div className="bg-[#0d1627] border border-gray-800 rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1">
                {[0,1,2].map(i => <div key={i} className="w-2 h-2 rounded-full bg-gray-600 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex gap-3 flex-shrink-0">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Ask about a threat, incident, or security concept..."
          className="flex-1 bg-[#0d1627] border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyber-cyan focus:ring-1 focus:ring-cyber-cyan/20 transition-all"
        />
        <button onClick={() => send()} disabled={!input.trim() || loading}
          className="px-4 py-3 bg-cyber-cyan text-black rounded-xl hover:bg-cyan-300 disabled:opacity-40 transition-all">
          <Send size={16} />
        </button>
      </div>
    </div>
  )
}
