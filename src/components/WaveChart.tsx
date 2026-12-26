import type { HourlyPoint } from "../types/surf";
import { buildChartPoints, formatHour } from "../utils/surf";

interface Props {
  points: HourlyPoint[];
  currentIndex?: number;
}

const W = 760;
const H = 260;
const PAD_L = 44;
const PAD_R = 16;
const PAD_T = 18;
const PAD_B = 34;

export function WaveChart({ points, currentIndex = -1 }: Props) {
  const heights = points.map((p) => p.waveHeight);
  const swells = points.map((p) => p.swellHeight);
  const periods = points.map((p) => p.swellPeriod ?? p.wavePeriod);
  const maxH = Math.max(1, ...[...heights, ...swells].filter((v): v is number => v !== null)) * 1.2;
  const maxP = Math.max(8, ...periods.filter((v): v is number => v !== null)) * 1.2;

  const innerW = W - PAD_L - PAD_R;
  const innerH = H - PAD_T - PAD_B;
  const n = points.length;
  const step = n > 1 ? innerW / (n - 1) : 0;
  const xAt = (i: number) => PAD_L + i * step;

  const toPoints = (vals: (number | null)[], max: number) =>
    buildChartPoints(vals, innerW, innerH, max).replace(/([\d.]+),([\d.]+)/g, (_m, x: string, y: string) =>
      `${(Number(x) + PAD_L).toFixed(1)},${(Number(y) + PAD_T).toFixed(1)}`,
    );

  const waveLine = toPoints(heights, maxH);
  const swellLine = toPoints(swells, maxH);
  const periodLine = toPoints(periods, maxP);

  const areaPath = (() => {
    if (!waveLine) return "";
    const coords = waveLine.split(" ");
    const first = coords[0].split(",")[0];
    const last = coords[coords.length - 1].split(",")[0];
    return `M${first},${PAD_T + innerH} L${coords.join(" L")} L${last},${PAD_T + innerH} Z`;
  })();

  const gridLines = [0, 0.25, 0.5, 0.75, 1];
  const labelEvery = Math.max(1, Math.ceil(n / 8));

  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Gráfico horário de altura das ondas, altura do swell e período">
        <defs>
          <linearGradient id="waveFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {gridLines.map((g) => {
          const y = PAD_T + innerH - g * innerH;
          return (
            <g key={g}>
              <line x1={PAD_L} x2={W - PAD_R} y1={y} y2={y} className="grid-line" />
              <text x={PAD_L - 8} y={y + 4} textAnchor="end" className="axis-label">
                {(g * maxH).toFixed(1)}
              </text>
            </g>
          );
        })}
        {areaPath && <path d={areaPath} fill="url(#waveFill)" />}
        {waveLine && <polyline points={waveLine} className="line-wave" />}
        {swellLine && <polyline points={swellLine} className="line-swell" />}
        {periodLine && <polyline points={periodLine} className="line-period" />}
        {points.map((p, i) =>
          i % labelEvery === 0 ? (
            <text key={p.time} x={xAt(i)} y={H - 10} textAnchor="middle" className="axis-label">
              {formatHour(p.time)}
            </text>
          ) : null,
        )}
        {currentIndex >= 0 && currentIndex < n && (
          <g>
            <line x1={xAt(currentIndex)} x2={xAt(currentIndex)} y1={PAD_T} y2={PAD_T + innerH} className="now-line" />
            <text x={xAt(currentIndex)} y={PAD_T - 5} textAnchor="middle" className="now-label">
              agora
            </text>
          </g>
        )}
      </svg>
      <figcaption className="chart-legend">
        <span><i className="swatch swatch-wave" /> Altura da onda (m)</span>
        <span><i className="swatch swatch-swell" /> Altura do swell (m)</span>
        <span><i className="swatch swatch-period" /> Período do swell (s, escala relativa)</span>
      </figcaption>
    </figure>
  );
}
