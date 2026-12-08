import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Legend,
  Tooltip,
  Title,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { compact } from "../palette";
import { getTransactions } from "../api";
import { useThemeMode } from "../theme/ThemeContext";

ChartJS.register(CategoryScale, LinearScale, BarElement, Legend, Tooltip, Title);

const MixedChart = () => {
  const { palette } = useThemeMode();
  const [data, setData] = useState([]);

  useEffect(() => {
    getTransactions().then(setData);
  }, []);

  const allMonths = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const monthly = {};

  data.forEach((item) => {
    const month = new Date(item.date).toLocaleString("default", { month: "short" });
    monthly[month] = monthly[month] ? monthly[month] : { income: 0, expense: 0 };
    if (item.type.toLowerCase() === "income") {
      monthly[month].income += Number(item.Price);
    } else {
      monthly[month].expense += Number(item.Price);
    }
  });

  const labels = allMonths;
  const incomeData = labels.map((m) => monthly[m]?.income || 0);
  const expenseData = labels.map((m) => monthly[m]?.expense || 0);

  const barStyle = {
    borderRadius: 6,
    borderSkipped: false,
    maxBarThickness: 20,
    barPercentage: 0.85,
    categoryPercentage: 0.7,
  };

  const chartData = {
    labels,
    datasets: [
      { label: "Income", data: incomeData, backgroundColor: palette.income, ...barStyle },
      { label: "Expenses", data: expenseData, backgroundColor: palette.expense, ...barStyle },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: {
        position: "top",
        align: "end",
        labels: {
          color: palette.muted,
          usePointStyle: true,
          pointStyle: "circle",
          boxWidth: 8,
          boxHeight: 8,
          padding: 16,
        },
      },
      tooltip: {
        backgroundColor: palette.panel,
        borderColor: palette.border,
        borderWidth: 1,
        titleColor: palette.muted,
        bodyColor: palette.text,
        padding: 12,
        cornerRadius: 10,
        boxPadding: 4,
        usePointStyle: true,
        callbacks: {
          label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y.toLocaleString()} EGP`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: palette.muted },
      },
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: palette.grid },
        ticks: { color: palette.muted, maxTicksLimit: 6, callback: (v) => compact(v) },
      },
    },
  };

  return (
    <div style={{ width: "100%", height: "clamp(260px, 45vw, 400px)", margin: "0 auto" }}>
      <Bar data={chartData} options={options} />
    </div>
  );
};

export default MixedChart;
