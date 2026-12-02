import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'

ChartJS.register(ArcElement, Tooltip, Legend)

export default function SeverityPieChart({ data = {} }) {
  const { critical = 0, high = 0, medium = 0, low = 0 } = data
  const chartData = {
    labels: ['Critical', 'High', 'Medium', 'Low'],
    datasets: [{
      data: [critical, high, medium, low],
      backgroundColor: ['#ef4444', '#f97316', '#eab308', '#22c55e'],
      borderColor: ['#991b1b', '#9a3412', '#854d0e', '#14532d'],
      borderWidth: 1,
      hoverOffset: 8,
    }],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: { color: '#9ca3af', boxWidth: 10, font: { size: 11 }, padding: 10 },
      },
      tooltip: {
        backgroundColor: '#0d1627',
        borderColor: '#1e3a5f',
        borderWidth: 1,
        titleColor: '#fff',
        bodyColor: '#9ca3af',
      },
    },
    cutout: '65%',
  }

  return (
    <div style={{ height: 200 }}>
      <Doughnut data={chartData} options={options} />
    </div>
  )
}
