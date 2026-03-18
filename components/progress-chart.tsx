"use client";

import { getDisplayDate } from "@/lib/utils";
import type { ProgressViewModel } from "@/lib/queries";

type ProgressChartProps = {
  progress: ProgressViewModel;
};

const COLORS = [
  "#3b82f6", // blue
  "#10b981", // green
  "#f59e0b", // amber
  "#ef4444", // red
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#f97316"  // orange
];

export function ProgressChart({ progress }: ProgressChartProps) {
  const { progressLines, dates } = progress;

  if (progressLines.length === 0) {
    return (
      <div className="rounded-3xl border border-border bg-card p-8 text-center text-foreground/60">
        No data to display yet. Add habits and track them to see progress!
      </div>
    );
  }

  const width = 800;
  const height = 400;
  const padding = { top: 40, right: 40, bottom: 60, left: 60 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // x-axis: dates
  const xStep = chartWidth / (dates.length - 1);

  // y-axis: 0-100%
  const yScale = (percentage: number) => {
    return chartHeight - (percentage / 100) * chartHeight;
  };

  return (
    <div className="space-y-4 rounded-3xl border border-border bg-card p-6">
      <h2 className="text-lg font-semibold">Last 30 Days</h2>

      <div className="overflow-x-auto">
        <svg
          width={width}
          height={height}
          className="mx-auto"
          style={{ maxWidth: "100%" }}
        >
          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map((percent) => (
            <g key={percent}>
              <line
                x1={padding.left}
                y1={padding.top + yScale(percent)}
                x2={width - padding.right}
                y2={padding.top + yScale(percent)}
                stroke="currentColor"
                strokeOpacity="0.1"
                strokeWidth="1"
              />
              <text
                x={padding.left - 10}
                y={padding.top + yScale(percent)}
                textAnchor="end"
                alignmentBaseline="middle"
                className="fill-current text-xs text-foreground/60"
              >
                {percent}%
              </text>
            </g>
          ))}

          {/* X-axis labels */}
          {dates
            .filter((_, i) => i % 5 === 0 || i === dates.length - 1)
            .map((date, i) => {
              const actualIndex = dates.indexOf(date);
              return (
                <text
                  key={date}
                  x={padding.left + actualIndex * xStep}
                  y={height - padding.bottom + 20}
                  textAnchor="middle"
                  className="fill-current text-xs text-foreground/60"
                >
                  {getDisplayDate(date).slice(0, 5)}
                </text>
              );
            })}

          {/* Lines for each person */}
          {progressLines.map((line, lineIndex) => {
            const color = COLORS[lineIndex % COLORS.length];
            const points = line.dataPoints
              .map((point, i) => {
                const x = padding.left + i * xStep;
                const y = padding.top + yScale(point.percentage);
                return `${x},${y}`;
              })
              .join(" ");

            return (
              <g key={line.personId}>
                {/* Line */}
                <polyline
                  points={points}
                  fill="none"
                  stroke={color}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Points */}
                {line.dataPoints.map((point, i) => (
                  <circle
                    key={i}
                    cx={padding.left + i * xStep}
                    cy={padding.top + yScale(point.percentage)}
                    r="3"
                    fill={color}
                  />
                ))}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4">
        {progressLines.map((line, lineIndex) => (
          <div key={line.personId} className="flex items-center gap-2">
            <div
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: COLORS[lineIndex % COLORS.length] }}
            />
            <span className="text-sm font-medium">{line.personName}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
