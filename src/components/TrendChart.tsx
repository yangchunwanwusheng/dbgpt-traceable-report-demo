import type { ChartPoint } from '../types/report';

interface TrendChartProps {
  points: readonly ChartPoint[];
}
const WIDTH = 720;
const HEIGHT = 250;
const PADDING = 26;

function toPolyline(points: readonly ChartPoint[], key: 'value' | 'comparison'): string {
  const values = points.map(point => point[key] ?? point.value);
  const min = Math.min(...values) - 8;
  const max = Math.max(...values) + 8;
  const span = Math.max(max - min, 1);

  return points
    .map((point, index) => {
      const x = PADDING + (index / Math.max(points.length - 1, 1)) * (WIDTH - PADDING * 2);
      const current = point[key] ?? point.value;
      const y = HEIGHT - PADDING - ((current - min) / span) * (HEIGHT - PADDING * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export function TrendChart({ points }: TrendChartProps) {
  const line = toPolyline(points, 'value');
  const comparison = toPolyline(points, 'comparison');
  const area = `${PADDING},${HEIGHT - PADDING} ${line} ${WIDTH - PADDING},${HEIGHT - PADDING}`;

  return (
    <div className='trend-chart'>
      <div className='trend-chart__legend' aria-hidden='true'>
        <span><i />本周</span>
        <span className='is-prev'><i />上周</span>
      </div>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role='img' aria-label='近七日 GMV 趋势图：实线为本周，虚线为上周同期'>
        <defs>
          <linearGradient id='area-blue' x1='0' y1='0' x2='0' y2='1'>
            <stop offset='0%' stopColor='#0069fe' stopOpacity='0.23' />
            <stop offset='100%' stopColor='#0069fe' stopOpacity='0' />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map(position => (
          <line
            key={position}
            x1={PADDING}
            x2={WIDTH - PADDING}
            y1={HEIGHT * position}
            y2={HEIGHT * position}
            stroke='#dfe4ec'
            strokeDasharray='4 7'
          />
        ))}
        <polyline points={area} fill='url(#area-blue)' stroke='none' />
        <polyline points={comparison} fill='none' stroke='#9ca6b6' strokeWidth='2' strokeDasharray='7 7' />
        <polyline points={line} fill='none' stroke='#0069fe' strokeWidth='4' strokeLinecap='round' strokeLinejoin='round' />
        {points.map((point, index) => {
          const coordinates = line.split(' ')[index]?.split(',') ?? ['0', '0'];
          return <circle key={point.label} cx={coordinates[0]} cy={coordinates[1]} r='5' fill='#fff' stroke='#0069fe' strokeWidth='3' />;
        })}
      </svg>
      <div className='trend-chart__labels' aria-hidden='true'>
        {points.map(point => (
          <span key={point.label}>{point.label}</span>
        ))}
      </div>
    </div>
  );
}
