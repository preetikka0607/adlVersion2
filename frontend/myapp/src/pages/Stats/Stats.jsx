import React, { useEffect, useRef, useState } from "react";
import API from "../../api"; 
import {
  Chart,
  BarElement,
  LineElement,
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  Filler,
  BarController,
  LineController,
  DoughnutController
} from "chart.js";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"; 
import {
  FaChartBar,
  FaChartLine,
  FaCheckCircle,
  FaTimesCircle,
  FaTrophy,
  FaLayerGroup,
  FaFire,
  FaStar,
  FaCalendarAlt,
  FaChartPie,
  FaSpinner
} from "react-icons/fa";
import "./Stats.css";

Chart.register(
  BarController,
  LineController,
  DoughnutController,
  BarElement,
  LineElement,
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  Filler
);

// ---------- helpers ----------
// const API_BASE = import.meta.env.VITE_API_URL || "https://localhost:5000";

const getToken = () => localStorage.getItem("token");

const fetchStats = async () => {
  try {
    const { data } = await API.get("/assessments/stats", {
      headers: {
        Authorization: `Bearer ${getToken()}`,
      },
    });

    return data.stats;
  } catch (err) {
    throw new Error(err.response?.data?.message || "Failed to fetch stats");
  }
};

// Format "YYYY-MM-DD" -> "Apr 10"
const fmtDate = (str) => {
  const d = new Date(str);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

// Format week start "YYYY-MM-DD" -> "W Apr 7"
const fmtWeek = (str) => {
  const d = new Date(str);
  return `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
};

// ---------- chart defaults ----------
const GRID_COLOR = "rgba(255,255,255,0.06)";
const TICK_COLOR = "rgba(255,255,255,0.45)";
const PURPLE = "#a855f7";
const CYAN = "#22d3ee";
const GREEN = "#4ade80";
const RED = "#f87171";
const YELLOW = "#facc15";

const baseScales = {
  x: {
    grid: { color: GRID_COLOR },
    ticks: { color: TICK_COLOR, font: { size: 11 } },
  },
  y: {
    grid: { color: GRID_COLOR },
    ticks: { color: TICK_COLOR, font: { size: 11 } },
    beginAtZero: true,
  },
};

const baseTooltip = {
  backgroundColor: "rgba(15,10,40,0.95)",
  titleColor: "#fff",
  bodyColor: "rgba(255,255,255,0.75)",
  borderColor: "rgba(168,85,247,0.4)",
  borderWidth: 1,
  padding: 10,
  cornerRadius: 8,
};

// ---------- sub-components ----------

function StatCard({ icon, label, value, color }) {
  return (
    <div className="stat-card">
      <div className="stat-card__icon" style={{ color }}>
        {/* <FontAwesomeIcon icon={icon} /> */}
        {icon && React.createElement(icon)}
      </div>
      <div className="stat-card__info">
        <span className="stat-card__value" style={{ color }}>
          {value}
        </span>
        <span className="stat-card__label">{label}</span>
      </div>
    </div>
  );
}

function SectionHeader({ icon, title }) {
  return (
    <div className="section-header">
      {/* <FontAwesomeIcon icon={icon} className="section-header__icon" /> */}
      {icon && React.createElement(icon, { className: "section-header__icon" })}
      <h2 className="section-header__title">{title}</h2>
    </div>
  );
}

// ---------- chart components ----------

function WeeklyBarChart({ data }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!data || !canvasRef.current) return;
    if (chartRef.current) chartRef.current.destroy();

    chartRef.current = new Chart(canvasRef.current, {
      type: "bar",
      data: {
        labels: data.map((d) => fmtWeek(d.week)),
        datasets: [
          {
            label: "Points",
            data: data.map((d) => d.points),
            backgroundColor: "rgba(168,85,247,0.7)",
            borderColor: PURPLE,
            borderWidth: 2,
            borderRadius: 6,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { ...baseTooltip },
        },
        scales: baseScales,
      },
    });
    return () => chartRef.current?.destroy();
  }, [data]);

  return <canvas ref={canvasRef} />;
}

function DailyLineChart({ data }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!data || !canvasRef.current) return;
    if (chartRef.current) chartRef.current.destroy();

    chartRef.current = new Chart(canvasRef.current, {
      type: "line",
      data: {
        labels: data.map((d) => fmtDate(d.date)),
        datasets: [
          {
            label: "Points",
            data: data.map((d) => d.points),
            borderColor: CYAN,
            backgroundColor: "rgba(34,211,238,0.12)",
            pointBackgroundColor: CYAN,
            pointRadius: 4,
            pointHoverRadius: 6,
            fill: true,
            tension: 0.4,
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { ...baseTooltip },
        },
        scales: baseScales,
      },
    });
    return () => chartRef.current?.destroy();
  }, [data]);

  return <canvas ref={canvasRef} />;
}

function PassFailChart({ passed, failed }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) chartRef.current.destroy();

    chartRef.current = new Chart(canvasRef.current, {
      type: "doughnut",
      data: {
        labels: ["Passed", "Failed"],
        datasets: [
          {
            data: [passed, failed],
            backgroundColor: ["rgba(74,222,128,0.8)", "rgba(248,113,113,0.8)"],
            borderColor: ["#4ade80", "#f87171"],
            borderWidth: 2,
            hoverOffset: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "65%",
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              color: "rgba(255,255,255,0.7)",
              font: { size: 12 },
              padding: 16,
              usePointStyle: true,
            },
          },
          tooltip: { ...baseTooltip },
        },
      },
    });
    return () => chartRef.current?.destroy();
  }, [passed, failed]);

  return <canvas ref={canvasRef} />;
}

function PerformanceChart({ data }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!data || !canvasRef.current) return;
    if (chartRef.current) chartRef.current.destroy();

    const colors = data.map((d) =>
      d.scorePercent >= 60
        ? "rgba(74,222,128,0.75)"
        : "rgba(248,113,113,0.75)"
    );
    const borders = data.map((d) => (d.scorePercent >= 60 ? GREEN : RED));

    chartRef.current = new Chart(canvasRef.current, {
      type: "bar",
      data: {
        labels: data.map((_, i) => `#${i + 1}`),
        datasets: [
          {
            label: "Score %",
            data: data.map((d) => d.scorePercent),
            backgroundColor: colors,
            borderColor: borders,
            borderWidth: 2,
            borderRadius: 6,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            ...baseTooltip,
            callbacks: {
              title: (items) => {
                const d = data[items[0].dataIndex];
                return d.title;
              },
              label: (item) => ` Score: ${item.raw}%`,
            },
          },
        },
        scales: {
          ...baseScales,
          y: {
            ...baseScales.y,
            max: 100,
            ticks: {
              ...baseScales.y.ticks,
              callback: (v) => `${v}%`,
            },
          },
        },
      },
    });
    return () => chartRef.current?.destroy();
  }, [data]);

  return <canvas ref={canvasRef} />;
}

function DifficultyChart({ data }) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!data || !canvasRef.current) return;
    if (chartRef.current) chartRef.current.destroy();

    chartRef.current = new Chart(canvasRef.current, {
      type: "bar",
      data: {
        labels: data.map((d) => d.level),
        datasets: [
          {
            label: "Assessments",
            data: data.map((d) => d.count),
            backgroundColor: [
              "rgba(74,222,128,0.75)",
              "rgba(250,204,21,0.75)",
              "rgba(248,113,113,0.75)",
            ],
            borderColor: [GREEN, YELLOW, RED],
            borderWidth: 2,
            borderRadius: 8,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { ...baseTooltip },
        },
        scales: baseScales,
        indexAxis: "y",
      },
    });
    return () => chartRef.current?.destroy();
  }, [data]);

  return <canvas ref={canvasRef} />;
}

// ---------- main page ----------

export default function Stats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // useEffect(() => {
  //   fetchStats()
  //     .then(setStats)
  //     .catch((e) => setError(e.message))
  //     .finally(() => setLoading(false));
  // }, []);
  useEffect(() => {
  fetchStats()
    .then((data) => {
      console.log("STATS DATA:", data);
      setStats(data);
    })
    .catch((e) => {
      console.error(e);
      setError(e.message);
    })
    .finally(() => setLoading(false));
}, []);

  if (loading) {
    return (
      <div className="stats-loading">
        {/* <FontAwesomeIcon icon={faSpinner} spin className="stats-loading__icon" /> */}
        <FaSpinner className="stats-loading__icon animate-spin" />
        <p>Loading your stats...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="stats-error">
        {/* <FontAwesomeIcon icon={faCircleXmark} /> */}
        <FaTimesCircle />
        <p>{error}</p>
      </div>
    );
  }

  const { weeklyPoints, dailyPoints, passedFailed, performance, difficultyBreakdown } = stats;

  // const totalPointsEarned = weeklyPoints.reduce((s, d) => s + d.points, 0);
  const totalPointsEarned = stats.totalPoints || 0;
  const totalAssessments = (passedFailed.passed || 0) + (passedFailed.failed || 0);
  const passRate =
    totalAssessments > 0
      ? Math.round((passedFailed.passed / totalAssessments) * 100)
      : 0;
  const avgScore =
    performance.length > 0
      ? Math.round(
          performance.reduce((s, d) => s + d.scorePercent, 0) / performance.length
        )
      : 0;

  return (
    <div className="stats-page">
      {/* Page title */}
      <div className="stats-page__header">
        <h1 className="stats-page__title">
          {/* <FontAwesomeIcon icon={faChartBar} className="stats-page__title-icon" /> */}
          <FaChartBar className="stats-page__title-icon" />
          Your Stats
        </h1>
        <p className="stats-page__subtitle">
          Track your learning progress and performance over time
        </p>
      </div>

      {/* Summary cards */}
      <div className="stats-summary">
        <StatCard icon={FaStar} label="Total Points" value={totalPointsEarned} color={PURPLE} />
        <StatCard icon={FaLayerGroup} label="Total Assessments" value={totalAssessments} color={CYAN} />
        <StatCard icon={FaCheckCircle} label="Pass Rate" value={`${passRate}%`} color={GREEN} />
        <StatCard icon={FaFire} label="Avg Score" value={`${avgScore}%`} color={YELLOW} />
      </div>

      {/* Charts grid */}
      <div className="stats-grid">

        {/* Weekly Points Bar */}
        <div className="chart-card chart-card--wide">
          <SectionHeader icon={FaChartBar} title="Weekly Points Earned" />
          <p className="chart-card__desc">
            Points earned each week over the last 8 weeks
          </p>
          <div className="chart-card__canvas">
            {weeklyPoints.length > 0 ? (
              <WeeklyBarChart data={weeklyPoints} />
            ) : (
              <EmptyState text="No weekly data yet" />
            )}
          </div>
        </div>

        {/* Daily Points Line */}
        <div className="chart-card chart-card--wide">
          <SectionHeader icon={FaCalendarAlt} title="Daily Points (Last 30 Days)" />
          <p className="chart-card__desc">
            Daily point activity across the past month
          </p>
          <div className="chart-card__canvas">
            {dailyPoints.length > 0 ? (
              <DailyLineChart data={dailyPoints} />
            ) : (
              <EmptyState text="No daily data yet" />
            )}
          </div>
        </div>

        {/* Pass / Fail Doughnut */}
        <div className="chart-card chart-card--half">
          <SectionHeader icon={FaChartPie} title="Pass vs Fail" />
          <p className="chart-card__desc">
            Overall test outcomes
          </p>
          <div className="chart-card__canvas chart-card__canvas--doughnut">
            {totalAssessments > 0 ? (
              <>
                <PassFailChart
                  passed={passedFailed.passed}
                  failed={passedFailed.failed}
                />
                <div className="doughnut-center">
                  <span className="doughnut-center__value">{passRate}%</span>
                  <span className="doughnut-center__label">Pass Rate</span>
                </div>
              </>
            ) : (
              <EmptyState text="No assessments yet" />
            )}
          </div>
          <div className="passfail-badges">
            <div className="passfail-badge passfail-badge--pass">
              {/* <FontAwesomeIcon icon={faCircleCheck} /> */}
              <FaCheckCircle />
              <span>{passedFailed.passed} Passed</span>
            </div>
            <div className="passfail-badge passfail-badge--fail">
              {/* <FontAwesomeIcon icon={faCircleXmark} /> */}
              <FaTimesCircle />
              <span>{passedFailed.failed} Failed</span>
            </div>
          </div>
        </div>

        {/* Difficulty Breakdown */}
        <div className="chart-card chart-card--half">
          <SectionHeader icon={FaLayerGroup} title="Difficulty Breakdown" />
          <p className="chart-card__desc">
            Assessments attempted by difficulty level
          </p>
          <div className="chart-card__canvas">
            {totalAssessments > 0 ? (
              <DifficultyChart data={difficultyBreakdown} />
            ) : (
              <EmptyState text="No assessments yet" />
            )}
          </div>
        </div>

        {/* Performance */}
        <div className="chart-card chart-card--full">
          <SectionHeader icon={FaTrophy} title="Performance Per Assessment" />
          <p className="chart-card__desc">
            Score percentage for each completed assessment (last 20). Green = passed, red = failed.
          </p>
          <div className="chart-card__canvas chart-card__canvas--tall">
            {performance.length > 0 ? (
              <PerformanceChart data={performance} />
            ) : (
              <EmptyState text="No performance data yet" />
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

function EmptyState({ text }) {
  return (
    <div className="empty-state">
      {/* <FontAwesomeIcon icon={faChartLine} className="empty-state__icon" /> */}
      <FaChartLine className="empty-state__icon" />
      <p>{text}</p>
    </div>
  );
} 