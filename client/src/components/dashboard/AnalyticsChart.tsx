import React, { useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { Card } from '../common/Card';
import { CustomRequest } from '../../types';

interface AnalyticsChartProps {
  requests?: CustomRequest[];
}

export const AnalyticsChart: React.FC<AnalyticsChartProps> = ({ requests = [] }) => {
  const [timeRange, setTimeRange] = useState<'month' | 'last_month' | 'quarter' | 'year'>('month');

  const completedCount = requests.filter((r) => ['COMPLETED', 'DELIVERED'].includes(r.status)).length;
  const activeCount = requests.filter((r) =>
    ['APPROVED', 'IN_DEVELOPMENT', 'TESTING'].includes(r.status)
  ).length;
  const pendingCount = requests.filter((r) =>
    ['NEW', 'UNDER_REVIEW', 'REQUIREMENTS', 'QUOTATION'].includes(r.status)
  ).length;
  const totalCount = requests.length;

  // SVG Area Chart points (normalized 800 x 200 coordinate space)
  const datasets = {
    month: {
      points: [
        { x: 50, y: 160, label: 'Week 1', val: 2 },
        { x: 200, y: 120, label: 'Week 2', val: 4 },
        { x: 350, y: 140, label: 'Week 3', val: 3 },
        { x: 500, y: 80, label: 'Week 4', val: 7 },
        { x: 650, y: 95, label: 'Week 5', val: 6 },
        { x: 750, y: 40, label: 'Now', val: 9 },
      ],
      path: 'M 50 160 Q 125 140, 200 120 T 350 140 T 500 80 T 650 95 T 750 40',
      areaPath: 'M 50 160 Q 125 140, 200 120 T 350 140 T 500 80 T 650 95 T 750 40 L 750 200 L 50 200 Z',
    },
    last_month: {
      points: [
        { x: 50, y: 180, label: 'W1', val: 1 },
        { x: 200, y: 150, label: 'W2', val: 2 },
        { x: 350, y: 120, label: 'W3', val: 4 },
        { x: 500, y: 100, label: 'W4', val: 5 },
        { x: 650, y: 90, label: 'W5', val: 6 },
        { x: 750, y: 80, label: 'End', val: 6 },
      ],
      path: 'M 50 180 Q 125 165, 200 150 T 350 120 T 500 100 T 650 90 T 750 80',
      areaPath: 'M 50 180 Q 125 165, 200 150 T 350 120 T 500 100 T 650 90 T 750 80 L 750 200 L 50 200 Z',
    },
    quarter: {
      points: [
        { x: 50, y: 150, label: 'Jan', val: 3 },
        { x: 250, y: 110, label: 'Feb', val: 5 },
        { x: 500, y: 70, label: 'Mar', val: 8 },
        { x: 750, y: 30, label: 'Current', val: 12 },
      ],
      path: 'M 50 150 Q 150 130, 250 110 T 500 70 T 750 30',
      areaPath: 'M 50 150 Q 150 130, 250 110 T 500 70 T 750 30 L 750 200 L 50 200 Z',
    },
    year: {
      points: [
        { x: 50, y: 170, label: 'Q1', val: 2 },
        { x: 280, y: 120, label: 'Q2', val: 5 },
        { x: 510, y: 80, label: 'Q3', val: 8 },
        { x: 750, y: 25, label: 'Q4', val: 15 },
      ],
      path: 'M 50 170 Q 165 145, 280 120 T 510 80 T 750 25',
      areaPath: 'M 50 170 Q 165 145, 280 120 T 510 80 T 750 25 L 750 200 L 50 200 Z',
    },
  };

  const currentData = datasets[timeRange];

  return (
    <Card brackets={true} className="p-5 sm:p-6 w-full overflow-hidden">
      {/* Top Header & Range Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#262626] mb-6">
        <div>
          <h3 className="text-base font-medium text-white flex items-center gap-2">
            <span>Project & Request Velocity</span>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#181818] text-[#EEEEEE] border border-[#363636]">
              Live Telemetry
            </span>
          </h3>
          <p className="text-xs text-[#8D8D8D] mt-0.5 font-mono">
            Deliverable throughput and sprint milestones over time
          </p>
        </div>

        {/* Timeframe Selector Pill */}
        <div className="inline-flex flex-wrap rounded bg-[#121212] p-1 border border-[#262626] shrink-0 text-xs font-mono">
          {[
            { key: 'month', label: 'This Month' },
            { key: 'last_month', label: 'Last Month' },
            { key: 'quarter', label: 'Quarter' },
            { key: 'year', label: 'Year' },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTimeRange(t.key as any)}
              className={`px-3 py-1.5 rounded font-medium transition-all ${
                timeRange === t.key
                  ? 'bg-[#EEEEEE] text-[#121212] font-semibold shadow-sm'
                  : 'text-[#8D8D8D] hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Metrics Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
        <div className="p-3 rounded bg-[#121212] border border-[#262626]">
          <p className="text-[11px] font-mono text-[#8D8D8D]">Completed Requests</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-lg font-bold text-white">{completedCount}</span>
            <span className="text-[10px] font-mono font-semibold text-[#4ADE80] flex items-center">
              <TrendingUp className="w-2.5 h-2.5 mr-0.5" />
              {totalCount > 0 ? `${Math.round((completedCount / totalCount) * 100)}%` : '0%'}
            </span>
          </div>
        </div>

        <div className="p-3 rounded bg-[#121212] border border-[#262626]">
          <p className="text-[11px] font-mono text-[#8D8D8D]">Active Builds</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-lg font-bold text-white">{activeCount}</span>
            <span className="text-[10px] font-mono font-semibold text-[#EEEEEE] flex items-center">
              <TrendingUp className="w-2.5 h-2.5 mr-0.5" />
              {totalCount > 0 ? `${Math.round((activeCount / totalCount) * 100)}%` : '0%'}
            </span>
          </div>
        </div>

        <div className="p-3 rounded bg-[#121212] border border-[#262626]">
          <p className="text-[11px] font-mono text-[#8D8D8D]">Pending Review</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-lg font-bold text-white">{pendingCount}</span>
            <span className="text-[10px] font-mono font-semibold text-[#A1A1AA] flex items-center">
              <TrendingUp className="w-2.5 h-2.5 mr-0.5" />
              {totalCount} total
            </span>
          </div>
        </div>
      </div>

      {/* SVG Monochrome Area Chart Container */}
      <div className="w-full relative h-48 sm:h-56">
        <svg
          viewBox="0 0 800 220"
          className="w-full h-full overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EEEEEE" stopOpacity="0.28" />
              <stop offset="60%" stopColor="#A1A1AA" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#121212" stopOpacity="0" />
            </linearGradient>
            <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Grid lines */}
          <line x1="0" y1="50" x2="800" y2="50" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
          <line x1="0" y1="100" x2="800" y2="100" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
          <line x1="0" y1="150" x2="800" y2="150" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
          <line x1="0" y1="200" x2="800" y2="200" stroke="rgba(255,255,255,0.1)" />

          {/* Area fill */}
          <path d={currentData.areaPath} fill="url(#chartGradient)" />

          {/* Crisp Monochrome Line */}
          <path
            d={currentData.path}
            fill="none"
            stroke="#EEEEEE"
            strokeWidth="3"
            filter="url(#glowFilter)"
            strokeLinecap="round"
          />

          {/* Data Points */}
          {currentData.points.map((pt, i) => (
            <g key={i} className="cursor-pointer group">
              <circle
                cx={pt.x}
                cy={pt.y}
                r="5"
                fill="#121212"
                stroke="#EEEEEE"
                strokeWidth="2.5"
                className="transition-transform group-hover:scale-125"
              />
              <circle cx={pt.x} cy={pt.y} r="2" fill="#FFFFFF" />
              <text
                x={pt.x}
                y="215"
                textAnchor="middle"
                fill="#71717A"
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
              >
                {pt.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </Card>
  );
};
