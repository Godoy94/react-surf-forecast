import type { HourlyPoint, SurfRating } from "../types/surf";

const COMPASS = ["N", "NNE", "NE", "ENE", "L", "ESE", "SE", "SSE", "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO"];
const COMPASS_FULL = [
  "norte", "norte-nordeste", "nordeste", "lés-nordeste", "leste", "lés-sudeste", "sudeste", "su-sudeste",
  "sul", "su-sudoeste", "sudoeste", "oés-sudoeste", "oeste", "oés-noroeste", "noroeste", "nor-noroeste",
];

export function degreesToCompass(deg: number | null): string {
  if (deg === null || !Number.isFinite(deg)) return "—";
  const idx = Math.round((((deg % 360) + 360) % 360) / 22.5) % 16;
  return COMPASS[idx];
}

export function degreesToCompassFull(deg: number | null): string {
  if (deg === null || !Number.isFinite(deg)) return "direção desconhecida";
  const idx = Math.round((((deg % 360) + 360) % 360) / 22.5) % 16;
  return COMPASS_FULL[idx];
}

export function formatMeters(value: number | null): string {
  if (value === null) return "—";
  return `${value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m`;
}

export function formatSeconds(value: number | null): string {
  if (value === null) return "—";
  return `${value.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 1 })} s`;
}

export function formatTemperature(value: number | null): string {
  if (value === null) return "—";
  return `${value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} °C`;
}

export function formatHour(iso: string): string {
  const match = /T(\d{2}):(\d{2})/.exec(iso);
  return match ? `${match[1]}h` : iso;
}

export function formatDayLabel(dateKey: string, todayKey?: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d, 12));
  const weekday = date.toLocaleDateString("pt-BR", { weekday: "short", timeZone: "UTC" }).replace(".", "");
  const dayMonth = date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "UTC" });
  if (todayKey && dateKey === todayKey) return `Hoje · ${dayMonth}`;
  return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} · ${dayMonth}`;
}

export function dayKey(iso: string): string {
  return iso.slice(0, 10);
}

export function groupByDay(points: HourlyPoint[]): { day: string; points: HourlyPoint[] }[] {
  const map = new Map<string, HourlyPoint[]>();
  for (const p of points) {
    const key = dayKey(p.time);
    const list = map.get(key);
    if (list) list.push(p);
    else map.set(key, [p]);
  }
  return Array.from(map.entries()).map(([day, pts]) => ({ day, points: pts }));
}

/** Índice da hora atual (ou a próxima disponível) na série horária, usando o horário local do pico. */
export function findCurrentIndex(points: HourlyPoint[], nowLocalIso: string): number {
  if (points.length === 0) return -1;
  const target = nowLocalIso.slice(0, 13);
  const exact = points.findIndex((p) => p.time.slice(0, 13) === target);
  if (exact >= 0) return exact;
  const next = points.findIndex((p) => p.time.slice(0, 13) > target);
  return next >= 0 ? next : points.length - 1;
}

export function localIsoForTimezone(timeZone: string, now: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(now);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
    return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
  } catch {
    return now.toISOString().slice(0, 16);
  }
}

export function rateSurf(height: number | null, period: number | null): SurfRating {
  if (height === null) return "unknown";
  if (height < 0.4) return "flat";
  if (height < 0.9) return "small";
  const longPeriod = period !== null && period >= 9;
  if (height < 1.8) return longPeriod ? "great" : "good";
  if (height < 3) return longPeriod ? "great" : "good";
  return "big";
}

export const RATING_LABELS: Record<SurfRating, string> = {
  flat: "Mar flat",
  small: "Ondas pequenas",
  good: "Bom para surfar",
  great: "Excelente — swell organizado",
  big: "Grande — para experientes",
  unknown: "Sem dados",
};

export interface DaySummary {
  maxHeight: number | null;
  avgPeriod: number | null;
  dominantDirection: number | null;
  avgSeaTemperature: number | null;
}

function avg(values: (number | null)[]): number | null {
  const nums = values.filter((v): v is number => v !== null);
  if (nums.length === 0) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

export function summarizeDay(points: HourlyPoint[]): DaySummary {
  const heights = points.map((p) => p.swellHeight ?? p.waveHeight).filter((v): v is number => v !== null);
  const maxIdx = points.reduce<{ idx: number; h: number }>(
    (best, p, idx) => {
      const h = p.swellHeight ?? p.waveHeight;
      return h !== null && h > best.h ? { idx, h } : best;
    },
    { idx: -1, h: -Infinity },
  );
  return {
    maxHeight: heights.length ? Math.max(...heights) : null,
    avgPeriod: avg(points.map((p) => p.swellPeriod ?? p.wavePeriod)),
    dominantDirection: maxIdx.idx >= 0 ? (points[maxIdx.idx].swellDirection ?? points[maxIdx.idx].waveDirection) : null,
    avgSeaTemperature: avg(points.map((p) => p.seaTemperature)),
  };
}

/** Converte uma série em pontos SVG "x,y" dentro de uma área width x height. */
export function buildChartPoints(values: (number | null)[], width: number, height: number, maxValue: number, padding = 0): string {
  if (values.length === 0) return "";
  const innerW = width - padding * 2;
  const innerH = height - padding * 2;
  const step = values.length > 1 ? innerW / (values.length - 1) : 0;
  const safeMax = maxValue > 0 ? maxValue : 1;
  return values
    .map((v, i) => {
      if (v === null) return null;
      const x = padding + i * step;
      const y = padding + innerH - (Math.min(v, safeMax) / safeMax) * innerH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .filter((p): p is string => p !== null)
    .join(" ");
}
