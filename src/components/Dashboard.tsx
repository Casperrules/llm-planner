import React from "react";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Dashboard() {
  // Mock metrics for a kanban board
  const throughputData = {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    datasets: [
      {
        label: "Completed Stories",
        data: [3, 5, 2, 6, 4],
        backgroundColor: "#6ee7b7",
      },
      {
        label: "Created Stories",
        data: [4, 3, 6, 2, 5],
        backgroundColor: "#60a5fa",
      },
    ],
  };

  const workDistribution = {
    labels: ["Features", "Bugs", "Chores", "Docs"],
    datasets: [
      {
        data: [55, 20, 15, 10],
        backgroundColor: ["#6ee7b7", "#fb7185", "#f59e0b", "#60a5fa"],
        hoverOffset: 6,
      },
    ],
  };

  // Burndown mock: remaining work across sprint days
  const burndown = {
    labels: ["Day 0", "Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6"],
    datasets: [
      {
        label: "Ideal",
        data: [100, 80, 60, 40, 20, 10, 0],
        borderColor: "#94a3b8",
        borderDash: [6, 6],
        tension: 0.2,
        fill: false,
      },
      {
        label: "Actual Remaining",
        data: [100, 88, 65, 50, 28, 12, 2],
        borderColor: "#fb7185",
        backgroundColor: "rgba(251,113,133,0.08)",
        tension: 0.3,
        fill: true,
      },
    ],
  };

  return (
    <div style={{ padding: 12 }}>
      <h2 style={{ marginTop: 0 }}>Dashboard</h2>

      <div
        style={{
          background: "rgba(255,255,255,0.02)",
          padding: 12,
          borderRadius: 8,
          marginBottom: 12,
        }}
      >
        <h3 style={{ marginTop: 0 }}>Throughput (weekly)</h3>
        <Bar data={throughputData} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div
          style={{
            background: "rgba(255,255,255,0.02)",
            padding: 12,
            borderRadius: 8,
          }}
        >
          <h4 style={{ marginTop: 0 }}>Work Type Distribution</h4>
          <Doughnut data={workDistribution} />
        </div>

        <div
          style={{
            background: "rgba(255,255,255,0.02)",
            padding: 12,
            borderRadius: 8,
          }}
        >
          <h4 style={{ marginTop: 0 }}>Burndown</h4>
          <Line data={burndown} />
        </div>
      </div>
    </div>
  );
}
