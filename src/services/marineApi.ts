import type { HourlyPoint, MarineForecast, SurfSpot } from "../types/surf";

export const MARINE_API_URL = "https://marine-api.open-meteo.com/v1/marine";

export const HOURLY_VARIABLES = [
  "wave_height",
  "wave_period",
  "wave_direction",
  "swell_wave_height",
  "swell_wave_period",
  "swell_wave_direction",
  "sea_surface_temperature",
] as const;

export function buildMarineUrl(spot: Pick<SurfSpot, "latitude" | "longitude" | "timezone">, forecastDays = 5): string {
  const params = new URLSearchParams({
    latitude: String(spot.latitude),
    longitude: String(spot.longitude),
    hourly: HOURLY_VARIABLES.join(","),
    timezone: spot.timezone,
    forecast_days: String(Math.min(7, Math.max(1, Math.floor(forecastDays)))),
  });
  return `${MARINE_API_URL}?${params.toString()}`;
}

type Series = (number | null)[] | undefined;

interface RawMarine {
  latitude?: number;
  longitude?: number;
  timezone?: string;
  reason?: string;
  hourly?: {
    time?: string[];
    wave_height?: Series;
    wave_period?: Series;
    wave_direction?: Series;
    swell_wave_height?: Series;
    swell_wave_period?: Series;
    swell_wave_direction?: Series;
    sea_surface_temperature?: Series;
  };
}

function valueAt(series: Series, index: number): number | null {
  const v = series?.[index];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

export function normalizeMarineResponse(raw: unknown): MarineForecast {
  const data = (raw ?? {}) as RawMarine;
  const times = Array.isArray(data.hourly?.time) ? data.hourly.time : [];
  const h = data.hourly ?? {};
  const hourly: HourlyPoint[] = times.map((time, i) => ({
    time,
    waveHeight: valueAt(h.wave_height, i),
    wavePeriod: valueAt(h.wave_period, i),
    waveDirection: valueAt(h.wave_direction, i),
    swellHeight: valueAt(h.swell_wave_height, i),
    swellPeriod: valueAt(h.swell_wave_period, i),
    swellDirection: valueAt(h.swell_wave_direction, i),
    seaTemperature: valueAt(h.sea_surface_temperature, i),
  }));
  return {
    latitude: data.latitude ?? 0,
    longitude: data.longitude ?? 0,
    timezone: data.timezone ?? "UTC",
    hourly,
  };
}

export async function fetchMarineForecast(spot: SurfSpot, signal?: AbortSignal): Promise<MarineForecast> {
  const response = await fetch(buildMarineUrl(spot), { signal });
  if (!response.ok) {
    let reason: string;
    try {
      reason = ((await response.json()) as RawMarine)?.reason ?? "";
    } catch {
      reason = "";
    }
    throw new Error(reason || `Falha ao consultar a Open-Meteo Marine (HTTP ${response.status}).`);
  }
  const json: unknown = await response.json();
  return normalizeMarineResponse(json);
}
