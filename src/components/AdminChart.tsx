"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface ChartSeries {
  labels: string[];
  values: number[];
}

interface AdminChartProps {
  chartData: {
    daily: ChartSeries;
    monthly: ChartSeries;
    yearly: ChartSeries;
  };
}

export function AdminChart({ chartData }: AdminChartProps) {
  const [period, setPeriod] = useState<"daily" | "monthly" | "yearly">("daily");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const drawReportChart = useCallback(() => {
    const chart = canvasRef.current;
    if (!chart) return;

    const data = chartData[period];
    const ratio = window.devicePixelRatio || 1;
    const width = chart.clientWidth;
    const height = 280;
    chart.width = width * ratio;
    chart.height = height * ratio;
    const context = chart.getContext("2d");
    if (!context) return;

    context.scale(ratio, ratio);
    context.clearRect(0, 0, width, height);
    const left = 34;
    const right = 12;
    const top = 14;
    const bottom = 38;
    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;
    const maxValue = Math.max(1, ...data.values);

    context.font = "12px sans-serif";
    context.textAlign = "center";

    data.values.forEach((value, index) => {
      const step = plotWidth / data.values.length;
      const barWidth = Math.min(42, step * 0.62);
      const barHeight = (value / maxValue) * (plotHeight - 22);
      const x = left + index * step + (step - barWidth) / 2;
      const y = top + plotHeight - barHeight;

      context.fillStyle = "#263C92";
      context.beginPath();
      context.roundRect(x, y, barWidth, barHeight, 5);
      context.fill();

      context.fillStyle = "#281F1E";
      context.fillText(
        String(value),
        x + barWidth / 2,
        Math.max(top + 12, y - 6)
      );
      context.fillText(data.labels[index], x + barWidth / 2, height - 12);
    });

    context.strokeStyle = "#e4e6f0";
    context.beginPath();
    context.moveTo(left, top + plotHeight);
    context.lineTo(width - right, top + plotHeight);
    context.stroke();
  }, [chartData, period]);

  useEffect(() => {
    drawReportChart();
    window.addEventListener("resize", drawReportChart);
    return () => window.removeEventListener("resize", drawReportChart);
  }, [drawReportChart]);

  return (
    <section className="admin-section admin-chart-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">ANALITIK</p>
          <h2>Tren laporan</h2>
        </div>
        <label className="chart-period">
          <span>Periode</span>
          <select
            value={period}
            onChange={(e) =>
              setPeriod(e.target.value as "daily" | "monthly" | "yearly")
            }
          >
            <option value="daily">Harian · 7 hari</option>
            <option value="monthly">Bulanan · 12 bulan</option>
            <option value="yearly">Tahunan · 5 tahun</option>
          </select>
        </label>
      </div>
      <div className="chart-wrap">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Grafik jumlah laporan"
        />
      </div>
    </section>
  );
}
