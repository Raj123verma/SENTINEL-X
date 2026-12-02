import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import Login from './pages/Login'
import Register from './pages/Register'
import Overview from './pages/Overview'
import LiveMonitoring from './pages/LiveMonitoring'
import ThreatDetection from './pages/ThreatDetection'
import AIAssistant from './pages/AIAssistant'
import ThreatIntelligence from './pages/ThreatIntelligence'
import IncidentManagement from './pages/IncidentManagement'
import Reports from './pages/Reports'
import Settings from './pages/Settings'

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('sentinel_token')
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<Overview />} />
          <Route path="monitoring" element={<LiveMonitoring />} />
          <Route path="detection" element={<ThreatDetection />} />
          <Route path="assistant" element={<AIAssistant />} />
          <Route path="intelligence" element={<ThreatIntelligence />} />
          <Route path="incidents" element={<IncidentManagement />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
