import React, { useState } from 'react';
import { BarChart3, ChevronDown } from 'lucide-react';

interface ChartPoint {
  label: string;
  value: number;
}

export const AdminProjectAnalyticsChart: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'7days' | '30days' | 'year'>('7days');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState<ChartPoint | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const dataSets: Record<string, { label: string; data: ChartPoint[] }> = {
    '7days': {
      label: 'Last 7 days',
      data: [
        { label: 'Apr 22', value: 18 },
        { label: 'Apr 23', value: 16 },
        { label: 'Apr 24', value: 22 },
        { label: 'Apr 25', value: 18 },
        { label: 'Apr 26', value: 26 },
        { label: 'Apr 27', value: 25 },
        { label: 'Apr 28', value: 34 },
      ],
    },
    '30days': {
      label: 'Last 30 days',
      data: [
        { label: 'Week 1', value: 20 },
        { label: 'Week 2', value: 28 },
        { label: 'Week 3', value: 24 },
        { label: 'Week 4', value: 38 },
      ],
    },
    year: {
      label: 'This Year',
      data: [
        { label: 'Q1', value: 22 },
        { label: 'Q2', value: 32 },
        { label: 'Q3', value: 28 },
        { label: 'Q4', value: 39 },
      ],
    },
  };

  const currentData = dataSets[timeRange].data;

  // Chart dimensions & scaling
  const width = 500;
  const height = 220;
  const paddingX = 40;
  const paddingY = 25;
  const maxY = 40;
  const minY = 0;

  const getX = (index: number) => {
    return paddingX + (index / (currentData.length - 1)) * (width - paddingX * 2);
  };

  const getY = (val: number) => {
    const effectiveHeight = height - paddingY * 2;
    const ratio = (val - minY) / (maxY - minY);
    return height - paddingY - ratio * effectiveHeight;
  };

  // Build smooth cubic bezier curve
  const points = currentData.map((d, i) => ({ x: getX(i), y: getY(d.value) }));

  const generateSmoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length === 0) return '';
    let path = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = (p0.x + p1.x) / 2;
      path += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return path;
  };

  const linePath = generateSmoothPath(points);
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - paddingY} L ${points[0].x} ${height - paddingY} Z`;

  const yTicks = [40, 30, 20, 10, 0];

  return (
    <div className="nf-frame relative h-full">
      <span className="nf-c nf-c-tl" />
      <span className="nf-c nf-c-tr" />
      <span className="nf-c nf-c-bl" />
      <span className="nf-c nf-c-br" />

      <div className="h-full rounded bg-[#121212] border border-[#262626] p-4 sm:p-5 flex flex-col justify-between relative">
        {/* Card Header */}
        <div className="flex items-center justify-between pb-2 border-b border-[#262626]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-[#181818] text-[#EEEEEE] border border-[#262626] flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
            <h3 className="font-semibold text-sm sm:text-base text-white tracking-tight font-mono uppercase">
              Project Analytics
            </h3>
          </div>

          {/* Time Range Selector */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#181818] hover:bg-[#262626] text-xs font-mono text-[#A1A1AA] hover:text-white border border-[#262626] transition-colors cursor-pointer"
            >
              <span>{dataSets[timeRange].label}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#71717A]" />
            </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-1 w-32 rounded-xl bg-[#181818] border border-[#363636] shadow-2xl py-1 z-30">
              {Object.entries(dataSets).map(([key, val]) => (
                <button
                  key={key}
                  onClick={() => {
                    setTimeRange(key as any);
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 text-xs transition-colors ${
                    timeRange === key
                      ? 'text-[#EEEEEE] font-semibold bg-[#262626]'
                      : 'text-[#C9C9C9] hover:text-[#FFFFFF] hover:bg-[#222222]'
                  }`}
                >
                  {val.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* SVG Interactive Chart */}
      <div className="relative w-full flex-1 pt-4 pb-1">
        {/* Hover Tooltip Floating Card */}
        {hoveredPoint && hoveredIndex !== null && (
          <div
            className="absolute z-20 pointer-events-none -translate-x-1/2 -translate-y-full px-2.5 py-1 rounded-lg bg-[#181818]/95 border border-[#363636] text-[#EEEEEE] text-[11px] shadow-xl backdrop-blur-md"
            style={{
              left: `${Math.max(15, Math.min(85, (points[hoveredIndex].x / width) * 100))}%`,
              top: `${(points[hoveredIndex].y / height) * 100 - 8}%`,
            }}
          >
            <div className="font-bold text-[#FFFFFF]">{hoveredPoint.value} Projects</div>
            <div className="text-[9px] text-[#A1A1AA]">{hoveredPoint.label}</div>
          </div>
        )}

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-48 sm:h-56 overflow-visible select-none"
        >
          <defs>
            {/* Area Fill Gradient */}
            <linearGradient id="analyticsAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
              <stop offset="60%" stopColor="#A1A1AA" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#262626" stopOpacity="0.0" />
            </linearGradient>

            {/* Line Subtle Monochrome Glow Filter */}
            <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Horizontal Gridlines & Y-Axis Labels */}
          {yTicks.map((tick) => {
            const y = getY(tick);
            return (
              <g key={tick}>
                <line
                  x1={paddingX}
                  y1={y}
                  x2={width - paddingX}
                  y2={y}
                  stroke="rgba(255, 255, 255, 0.08)"
                  strokeDasharray="3 3"
                />
                <text
                  x={paddingX - 10}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill="#71717A"
                  fontWeight="500"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Area Fill */}
          <path d={areaPath} fill="url(#analyticsAreaGrad)" />

          {/* Main Monochrome Line */}
          <path
            d={linePath}
            fill="none"
            stroke="#EEEEEE"
            strokeWidth="3"
            filter="url(#neonGlow)"
            strokeLinecap="round"
          />

          {/* Interactive Data Points */}
          {points.map((p, i) => {
            const d = currentData[i];
            const isHovered = hoveredIndex === i;
            return (
              <g
                key={i}
                className="cursor-pointer"
                onMouseEnter={() => {
                  setHoveredPoint(d);
                  setHoveredIndex(i);
                }}
                onMouseLeave={() => {
                  setHoveredPoint(null);
                  setHoveredIndex(null);
                }}
              >
                {/* Invisible large touch circle */}
                <circle cx={p.x} cy={p.y} r="16" fill="transparent" />

                {/* Outer Halo Circle */}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isHovered ? '7' : '4.5'}
                  fill="#71717A"
                  className="transition-all duration-200"
                />

                {/* Center Core Circle */}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isHovered ? '4' : '2.5'}
                  fill="#FFFFFF"
                  className="transition-all duration-200"
                />

                {/* X-axis Label */}
                <text
                  x={p.x}
                  y={height - 5}
                  textAnchor="middle"
                  fontSize="10"
                  fill={isHovered ? '#FFFFFF' : '#8D8D8D'}
                  fontWeight={isHovered ? '700' : '500'}
                  className="transition-colors"
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  </div>
);
};
