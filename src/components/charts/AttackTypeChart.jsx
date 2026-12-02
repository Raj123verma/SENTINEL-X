import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend
} from 'chart.js'
import { Bar } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

export default function AttackTypeChart({ data = [] }) {
  const chartData = {
    labels: data.map(d => d.label),
    datasets: [{
      label: 'Count',
      data: data.map(d => d.count),
      backgroundColor: 'rgba(0,212,255,0.6)',
      borderColor: '#00d4ff',
      borderWidth: 1,
      borderRadius: 4,
    }],
  }

  const options = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0d1627',
        borderColor: '#1e3a5f',
        borderWidth: 1,
        titleColor: '#fff',
        bodyColor: '#9ca3af',
      },
    },
    scales: {
      x: { ticks: { color: '#6b7280', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.03)' }, beginAtZero: true },
      y: { ticks: { color: '#9ca3af', font: { size: 11 } }, grid: { display: false } },
    },
  }

  return (
    <div style={{ height: Math.max(data.length * 36, 120) }}>
      <Bar data={chartData} options={options} />
    </div>
  )
}
