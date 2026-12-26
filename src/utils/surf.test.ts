import { describe, expect, it } from "vitest";
import type { HourlyPoint } from "../types/surf";
import {
  buildChartPoints,
  degreesToCompass,
  degreesToCompassFull,
  findCurrentIndex,
  formatDayLabel,
  formatHour,
  formatMeters,
  formatTemperature,
  groupByDay,
  localIsoForTimezone,
  rateSurf,
  summarizeDay,
} from "./surf";

function point(time: string, partial: Partial<HourlyPoint> = {}): HourlyPoint {
  return {
    time,
    waveHeight: 1.2,
    wavePeriod: 8,
    waveDirection: 180,
    swellHeight: 1,
    swellPeriod: 10,
    swellDirection: 170,
    seaTemperature: 23,
    ...partial,
  };
}

describe("direção", () => {
  it("converte graus em pontos cardeais em português", () => {
    expect(degreesToCompass(0)).toBe("N");
    expect(degreesToCompass(90)).toBe("L");
    expect(degreesToCompass(180)).toBe("S");
    expect(degreesToCompass(225)).toBe("SO");
    expect(degreesToCompass(315)).toBe("NO");
  });

  it("normaliza graus negativos e acima de 360", () => {
    expect(degreesToCompass(360)).toBe("N");
    expect(degreesToCompass(-90)).toBe("O");
  });

  it("retorna travessão e texto para direção nula", () => {
    expect(degreesToCompass(null)).toBe("—");
    expect(degreesToCompassFull(null)).toBe("direção desconhecida");
    expect(degreesToCompassFull(135)).toBe("sudeste");
  });
});

describe("formatação", () => {
  it("formata metros, temperatura e hora em pt-BR", () => {
    expect(formatMeters(1.25)).toBe("1,3 m");
    expect(formatMeters(null)).toBe("—");
    expect(formatTemperature(24.3)).toBe("24,3 °C");
    expect(formatHour("2026-12-26T07:00")).toBe("07h");
  });

  it("gera rótulos de dia com 'Hoje' quando aplicável", () => {
    expect(formatDayLabel("2026-12-26", "2026-12-26")).toBe("Hoje · 26/12");
    expect(formatDayLabel("2026-12-27", "2026-12-26")).toBe("Dom · 27/12");
  });

  it("calcula o horário local de um fuso", () => {
    const iso = localIsoForTimezone("UTC", new Date("2026-12-26T15:30:00Z"));
    expect(iso).toBe("2026-12-26T15:30");
    const sp = localIsoForTimezone("America/Sao_Paulo", new Date("2026-12-26T15:30:00Z"));
    expect(sp).toBe("2026-12-26T12:30");
  });
});

describe("séries", () => {
  const points = [
    point("2026-12-26T00:00"),
    point("2026-12-26T01:00"),
    point("2026-12-27T00:00"),
  ];

  it("agrupa pontos por dia", () => {
    const days = groupByDay(points);
    expect(days).toHaveLength(2);
    expect(days[0].points).toHaveLength(2);
    expect(days[1].day).toBe("2026-12-27");
  });

  it("encontra o índice da hora atual", () => {
    expect(findCurrentIndex(points, "2026-12-26T01:20")).toBe(1);
    expect(findCurrentIndex(points, "2026-12-26T10:00")).toBe(2);
    expect(findCurrentIndex(points, "2026-12-30T10:00")).toBe(2);
    expect(findCurrentIndex([], "2026-12-26T10:00")).toBe(-1);
  });

  it("classifica as condições de surf", () => {
    expect(rateSurf(0.2, 10)).toBe("flat");
    expect(rateSurf(0.6, 10)).toBe("small");
    expect(rateSurf(1.2, 6)).toBe("good");
    expect(rateSurf(1.2, 11)).toBe("great");
    expect(rateSurf(3.5, 14)).toBe("big");
    expect(rateSurf(null, 10)).toBe("unknown");
  });

  it("resume o dia com swell máximo, período e temperatura médios", () => {
    const summary = summarizeDay([
      point("2026-12-26T00:00", { swellHeight: 1, swellPeriod: 8, seaTemperature: 22 }),
      point("2026-12-26T01:00", { swellHeight: 2, swellPeriod: 12, swellDirection: 200, seaTemperature: 24 }),
    ]);
    expect(summary.maxHeight).toBe(2);
    expect(summary.avgPeriod).toBe(10);
    expect(summary.dominantDirection).toBe(200);
    expect(summary.avgSeaTemperature).toBe(23);
  });

  it("retorna nulos no resumo quando não há dados", () => {
    const summary = summarizeDay([
      point("2026-12-26T00:00", { swellHeight: null, waveHeight: null, swellPeriod: null, wavePeriod: null, seaTemperature: null }),
    ]);
    expect(summary).toEqual({ maxHeight: null, avgPeriod: null, dominantDirection: null, avgSeaTemperature: null });
  });

  it("gera pontos SVG proporcionais", () => {
    expect(buildChartPoints([0, 1, 2], 100, 50, 2)).toBe("0.0,50.0 50.0,25.0 100.0,0.0");
    expect(buildChartPoints([1, null, 2], 100, 50, 2)).toBe("0.0,25.0 100.0,0.0");
    expect(buildChartPoints([], 100, 50, 2)).toBe("");
  });
});
