import React from 'react';
import { getLast7Days, toDateStr } from '../utils/helpers';

function WeeklyChart({ tasks, habitLogs }) {
  const days = getLast7Days();

  const taskCounts  = days.map(d => tasks.filter(t => toDateStr(t.created_at) === d).length);
  const habitCounts = days.map(d => habitLogs.filter(l => toDateStr(l.completion_date) === d).length);

  const maxVal = Math.max(...taskCounts, ...habitCounts, 1);
  const chartH = 100;
  const barW   = 14;
  const gap    = 6;
  const groupW = barW * 2 + gap + 14; // two bars + gap + spacing between groups
  const totalW = days.length * groupW;

  const dayLabel = (iso) => {
    const d = new Date(iso + 'T12:00:00');
    return d.toLocaleDateString('en-US', { weekday: 'short' });
  };

  return (
    <div className="chart-wrapper">
      <div className="chart-legend">
        <span className="legend-dot tasks-dot" /> Tasks created
        <span className="legend-dot habits-dot" style={{ marginLeft: '1rem' }} /> Habits logged
      </div>
      <svg viewBox={`0 0 ${totalW} ${chartH + 28}`} className="weekly-svg">
        {days.map((day, i) => {
          const tH = Math.max((taskCounts[i]  / maxVal) * chartH, taskCounts[i]  > 0 ? 4 : 0);
          const hH = Math.max((habitCounts[i] / maxVal) * chartH, habitCounts[i] > 0 ? 4 : 0);
          const x  = i * groupW + 7;

          return (
            <g key={day}>
              {/* tasks bar */}
              <rect x={x} y={chartH - tH} width={barW} height={tH} fill="#4f46e5" rx="3" opacity="0.85" />
              {/* habits bar */}
              <rect x={x + barW + gap} y={chartH - hH} width={barW} height={hH} fill="#0d9488" rx="3" opacity="0.85" />
              {/* day label */}
              <text
                x={x + barW + gap / 2}
                y={chartH + 18}
                textAnchor="middle"
                fontSize="11"
                fill="#64748b"
              >
                {dayLabel(day)}
              </text>
            </g>
          );
        })}
        {/* baseline */}
        <line x1="0" y1={chartH} x2={totalW} y2={chartH} stroke="#e2e8f0" strokeWidth="1" />
      </svg>
    </div>
  );
}

export default WeeklyChart;
