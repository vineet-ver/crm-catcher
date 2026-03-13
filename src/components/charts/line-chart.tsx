"use client";

import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

interface DataPoint {
  date: string;
  total: number;
  draft: number;
  submitted: number;
}

export function LeadsLineChart({ data }: { data: DataPoint[] }) {
  return (
    <Line
      data={{
        labels: data.map((item) => item.date),
        datasets: [
          {
            label: "Total Leads",
            data: data.map((item) => item.total),
            borderColor: "#63d2ff",
            backgroundColor: "rgba(99, 210, 255, 0.18)",
            tension: 0.4,
            fill: true,
          },
          {
            label: "Submitted",
            data: data.map((item) => item.submitted),
            borderColor: "#f6b94f",
            backgroundColor: "rgba(246, 185, 79, 0.12)",
            tension: 0.32,
          },
        ],
      }}
      options={{
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              color: "rgba(232, 243, 255, 0.75)",
            },
          },
        },
        scales: {
          x: {
            ticks: { color: "rgba(232, 243, 255, 0.6)" },
            grid: { color: "rgba(232, 243, 255, 0.08)" },
          },
          y: {
            ticks: { color: "rgba(232, 243, 255, 0.6)" },
            grid: { color: "rgba(232, 243, 255, 0.08)" },
          },
        },
      }}
    />
  );
}