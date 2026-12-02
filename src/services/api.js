import axios from 'axios'

const instance = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor — attach JWT
instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sentinel_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — handle 401
instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('sentinel_token')
      localStorage.removeItem('sentinel_user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ── Auth ──────────────────────────────────────────────────────────────
export const auth = {
  login: (username, password) =>
    instance.post('/auth/login', { username, password }),

  register: (data) =>
    instance.post('/auth/register', data),

  me: () =>
    instance.get('/auth/me'),
}

// ── Dashboard ─────────────────────────────────────────────────────────
export const dashboard = {
  getStats: () =>
    instance.get('/dashboard/stats'),

  getActivity: () =>
    instance.get('/dashboard/activity'),
}

// ── Monitoring ────────────────────────────────────────────────────────
export const monitoring = {
  uploadPcap: (formData) =>
    instance.post('/monitoring/upload-pcap', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  getEvents: (params) =>
    instance.get('/monitoring/events', { params }),

  getAlerts: (params) =>
    instance.get('/monitoring/alerts', { params }),

  acknowledgeAlert: (id) =>
    instance.patch(`/monitoring/alerts/${id}/acknowledge`),
}

// ── AI ────────────────────────────────────────────────────────────────
export const ai = {
  analyze: (data) =>
    instance.post('/ai/analyze', data),

  getModelPerformance: () =>
    instance.get('/ai/model-performance'),
}

// ── Threat Intelligence ───────────────────────────────────────────────
export const intelligence = {
  getIOCs: (params) =>
    instance.get('/intelligence/iocs', { params }),

  createIOC: (data) =>
    instance.post('/intelligence/iocs', data),

  deleteIOC: (id) =>
    instance.delete(`/intelligence/iocs/${id}`),

  getReports: () =>
    instance.get('/intelligence/reports'),
}

// ── Incidents ─────────────────────────────────────────────────────────
export const incidents = {
  list: (params) =>
    instance.get('/incidents', { params }),

  create: (data) =>
    instance.post('/incidents', data),

  get: (id) =>
    instance.get(`/incidents/${id}`),

  update: (id, data) =>
    instance.put(`/incidents/${id}`, data),

  addNote: (id, content) =>
    instance.post(`/incidents/${id}/notes`, { content }),

  remove: (id) =>
    instance.delete(`/incidents/${id}`),
}

// ── AI Assistant ──────────────────────────────────────────────────────
export const assistant = {
  chat: (message, context) =>
    instance.post('/assistant/chat', { message, context }),
}

// ── Reports ───────────────────────────────────────────────────────────
export const reports = {
  downloadPDF: () =>
    instance.get('/reports/pdf', { responseType: 'blob' }),

  downloadCSV: () =>
    instance.get('/reports/events/csv', { responseType: 'blob' }),
}

export default instance
