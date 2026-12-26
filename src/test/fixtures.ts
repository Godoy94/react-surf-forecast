export function makeRawMarine(days = 2, overrides: Record<string, unknown> = {}) {
  const time: string[] = [];
  for (let d = 0; d < days; d++) {
    for (let h = 0; h < 24; h++) {
      time.push(`2026-12-${String(26 + d).padStart(2, "0")}T${String(h).padStart(2, "0")}:00`);
    }
  }
  const n = time.length;
  const seq = (fn: (i: number) => number | null) => Array.from({ length: n }, (_, i) => fn(i));
  return {
    latitude: -23.79,
    longitude: -45.625,
    timezone: "America/Sao_Paulo",
    hourly: {
      time,
      wave_height: seq((i) => 1 + (i % 6) * 0.2),
      wave_period: seq(() => 8.5),
      wave_direction: seq(() => 160),
      swell_wave_height: seq((i) => 0.8 + (i % 5) * 0.25),
      swell_wave_period: seq((i) => 9 + (i % 3)),
      swell_wave_direction: seq(() => 175),
      sea_surface_temperature: seq(() => 24.3),
      ...overrides,
    },
  };
}
