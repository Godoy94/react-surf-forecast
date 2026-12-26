import { describe, expect, it, vi } from "vitest";
import { SURF_SPOTS } from "../data/spots";
import { makeRawMarine } from "../test/fixtures";
import { buildMarineUrl, fetchMarineForecast, normalizeMarineResponse } from "./marineApi";

const maresias = SURF_SPOTS[0];

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("marineApi", () => {
  it("monta a URL com coordenadas, variáveis horárias e fuso do pico", () => {
    const url = new URL(buildMarineUrl(maresias));
    expect(url.origin + url.pathname).toBe("https://marine-api.open-meteo.com/v1/marine");
    expect(url.searchParams.get("latitude")).toBe("-23.79");
    expect(url.searchParams.get("longitude")).toBe("-45.56");
    expect(url.searchParams.get("timezone")).toBe("America/Sao_Paulo");
    expect(url.searchParams.get("hourly")).toContain("swell_wave_period");
    expect(url.searchParams.get("hourly")).toContain("sea_surface_temperature");
  });

  it("limita os dias de previsão entre 1 e 7", () => {
    expect(new URL(buildMarineUrl(maresias, 30)).searchParams.get("forecast_days")).toBe("7");
    expect(new URL(buildMarineUrl(maresias, 0)).searchParams.get("forecast_days")).toBe("1");
  });

  it("normaliza a resposta horária em pontos", () => {
    const forecast = normalizeMarineResponse(makeRawMarine(2));
    expect(forecast.hourly).toHaveLength(48);
    expect(forecast.hourly[0]).toMatchObject({ time: "2026-12-26T00:00", wavePeriod: 8.5, swellDirection: 175 });
    expect(forecast.timezone).toBe("America/Sao_Paulo");
  });

  it("converte valores ausentes ou inválidos em null", () => {
    const raw = makeRawMarine(1, { wave_height: [null, "x", 1.2] });
    const forecast = normalizeMarineResponse(raw);
    expect(forecast.hourly[0].waveHeight).toBeNull();
    expect(forecast.hourly[1].waveHeight).toBeNull();
    expect(forecast.hourly[2].waveHeight).toBe(1.2);
    expect(forecast.hourly[5].waveHeight).toBeNull();
  });

  it("retorna série vazia para resposta sem hourly", () => {
    expect(normalizeMarineResponse({}).hourly).toEqual([]);
    expect(normalizeMarineResponse(null).hourly).toEqual([]);
  });

  it("busca a previsão com sucesso", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(makeRawMarine(1)));
    vi.stubGlobal("fetch", fetchMock);
    const forecast = await fetchMarineForecast(maresias);
    expect(forecast.hourly).toHaveLength(24);
    expect(String(fetchMock.mock.calls[0][0])).toContain("marine-api.open-meteo.com");
  });

  it("lança erro com o motivo informado pela API", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ error: true, reason: "Latitude inválida" }, 400)));
    await expect(fetchMarineForecast(maresias)).rejects.toThrow("Latitude inválida");
  });

  it("lança erro genérico com o status HTTP", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("erro", { status: 503 })));
    await expect(fetchMarineForecast(maresias)).rejects.toThrow("HTTP 503");
  });
});
