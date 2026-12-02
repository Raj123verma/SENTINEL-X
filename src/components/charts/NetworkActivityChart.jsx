import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js'
import { Line } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

export default function NetworkActivityChart({ data = [] }) {
  const labels = data.map(d => {
    const t = new Date(d.timestamp)
    return t.getHours().toString().padStart(2, '0') + ':00'
  })

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Events',
        data: data.map(d => d.events),
        borderColor: '#00d4ff',
        backgroundColor: (ctx) => {
          const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height)
          gradient.addColorStop(0, 'rgba(0,212,255,0.18)')
          gradient.addColorStop(1, 'rgba(0,212,255,0.0)')
          return gradient
        },
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointHoverBackgroundColor: '#00d4ff',
        pointHoverBorderColor: '#fff',
        pointHoverBorderWidth: 2,
        borderWidth: 2,
      },
      {
        label: 'Threats',
        data: data.map(d => d.threats),
        borderColor: '#f43f5e',
        backgroundColor: (ctx) => {
          const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height)
          gradient.addColorStop(0, 'rgba(244,63,94,0.15)')
          gradient.addColorStop(1, 'rgba(244,63,94,0.0)')
          return gradient
        },
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointHoverBackgroundColor: '#f43f5e',
        pointHoverBorderColor: '#fff',
        pointHoverBorderWidth: 2,
        borderWidth: 2,
      },
      {
        label: 'Anomalies',
        data: data.map(d => d.anomalies),
        borderColor: '#00ff88',
        backgroundColor: (ctx) => {
          const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, ctx.chart.height)
          gradient.addColorStop(0, 'rgba(0,255,136,0.10)')
          gradient.addColorStop(1, 'rgba(0,255,136,0.0)')
          return gradient
        },
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointHoverBackgroundColor: '#00ff88',
        pointHoverBorderColor: '#fff',
        pointHoverBorderWidth: 2,
        borderWidth: 1.5,
        borderDash: [4, 3],
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0d1627',
        borderColor: 'rgba(0,212,255,0.2)',
        borderWidth: 1,
        titleColor: '#fff',
        bodyColor: '#9ca3af',
        padding: 12,
        cornerRadius: 10,
        callbacks: {
          title: (items) => `Hour: ${items[0].label}`,
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#374151',
          font: { size: 10, family: 'JetBrains Mono, monospace' },
          maxTicksLimit: 8,
          maxRotation: 0,
        },
        grid: { color: 'rgba(255,255,255,0.03)', drawBorder: false },
        border: { display: false },
      },
      y: {
        ticks: {
          color: '#374151',
          font: { size: 10 },
          padding: 8,
        },
        grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
        border: { display: false },
        beginAtZero: true,
      },
    },
  }

  return (
    <div style={{ height: 230 }}>
      <Line data={chartData} options={options} />
    </div>
  )
}
