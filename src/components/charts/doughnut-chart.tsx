"use client";

import { ArcElement, Chart as ChartJS, Legend, Tooltip } from "chart.js";
import { Doughnut } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

interface BreakdownItem {
  label: string;
  value: number;
}

const palette = ["#63d2ff", "#f6b94f", "#4ade80", "#f97316", "#38bdf8", "#94a3b8"];

export function BreakdownChart({ data }: { data: BreakdownItem[] }) {
  return (
    <Doughnut
      data={{
        labels: data.map((item) => item.label),
        datasets: [
          {
            data: data.map((item) => item.value),
            backgroundColor: data.map((_, index) => palette[index % palette.length]),
            borderWidth: 0,
            hoverOffset: 8,
          },
        ],
      }}
      options={{
        maintainAspectRatio: false,
        cutout: "68%",
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              color: "rgba(232, 243, 255, 0.7)",
              padding: 18,
            },
          },
        },
      }}
    />
  );
}