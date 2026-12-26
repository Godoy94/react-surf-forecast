export type Region = "Brasil" | "Mundo";

export interface SurfSpot {
  id: string;
  name: string;
  location: string;
  region: Region;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface HourlyPoint {
  time: string;
  waveHeight: number | null;
  wavePeriod: number | null;
  waveDirection: number | null;
  swellHeight: number | null;
  swellPeriod: number | null;
  swellDirection: number | null;
  seaTemperature: number | null;
}

export interface MarineForecast {
  latitude: number;
  longitude: number;
  timezone: string;
  hourly: HourlyPoint[];
}

export type SurfRating = "flat" | "small" | "good" | "great" | "big" | "unknown";
