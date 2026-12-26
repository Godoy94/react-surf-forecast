import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { FAVORITES_KEY } from "./hooks/useFavorites";
import { makeRawMarine } from "./test/fixtures";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

describe("App Surf Forecast", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation(() => Promise.resolve(jsonResponse(makeRawMarine(3)))));
  });

  it("mostra carregamento e depois as condições de Maresias", async () => {
    render(<App />);
    expect(screen.getByRole("status")).toHaveTextContent("Carregando previsão marítima");
    expect(await screen.findByRole("heading", { level: 2, name: "Maresias" })).toBeInTheDocument();
    expect(await screen.findByRole("region", { name: "Condições atuais" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Gráfico horário/ })).toBeInTheDocument();
  });

  it("lista picos brasileiros e mundiais", async () => {
    render(<App />);
    const nav = screen.getByRole("navigation", { name: "Picos de surf" });
    for (const name of ["Ubatuba (Itamambuca)", "Florianópolis (Joaquina)", "Saquarema (Itaúna)", "Fernando de Noronha (Cacimba)", "Itacaré (Tiririca)", "Nazaré", "Pipeline"]) {
      expect(within(nav).getAllByRole("button", { name: new RegExp("^" + name.replace(/[()]/g, "\\$&")) }).length).toBeGreaterThan(0);
    }
    await screen.findByRole("region", { name: "Condições atuais" });
  });

  it("troca de pico e consulta as coordenadas correspondentes", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole("region", { name: "Condições atuais" });
    await user.click(screen.getByRole("button", { name: /^Nazaré/ }));
    expect(await screen.findByRole("heading", { level: 2, name: "Nazaré" })).toBeInTheDocument();
    await waitFor(() => {
      const urls = vi.mocked(fetch).mock.calls.map((c) => String(c[0]));
      expect(urls.some((u) => u.includes("latitude=39.6"))).toBe(true);
    });
  });

  it("alterna o dia da previsão", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole("region", { name: "Condições atuais" });
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(3);
    await user.click(tabs[1]);
    expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    expect(tabs[0]).toHaveAttribute("aria-selected", "false");
  });

  it("favorita um pico e salva no localStorage", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole("region", { name: "Condições atuais" });
    await user.click(screen.getByRole("button", { name: "Favoritar Pipeline" }));
    expect(await screen.findByRole("heading", { name: "Favoritos" })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? "[]")).toEqual(["pipeline"]);
    await user.click(screen.getAllByRole("button", { name: "Remover Pipeline dos favoritos" })[0]);
    await waitFor(() => expect(screen.queryByRole("heading", { name: "Favoritos" })).not.toBeInTheDocument());
  });

  it("exibe a tabela hora a hora", async () => {
    render(<App />);
    await screen.findByRole("region", { name: "Condições atuais" });
    const table = screen.getByRole("table");
    expect(within(table).getByRole("columnheader", { name: "Swell" })).toBeInTheDocument();
    expect(within(table).getAllByRole("row").length).toBeGreaterThan(6);
  });

  it("mostra erro e permite tentar novamente", async () => {
    const fetchMock = vi
      .fn()
      .mockImplementationOnce(() => Promise.resolve(jsonResponse({ reason: "Serviço indisponível" }, 500)))
      .mockImplementation(() => Promise.resolve(jsonResponse(makeRawMarine(2))));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(<App />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Serviço indisponível");
    await user.click(screen.getByRole("button", { name: /Tentar novamente/ }));
    expect(await screen.findByRole("region", { name: "Condições atuais" })).toBeInTheDocument();
  });

  it("mostra estado vazio quando não há série horária", async () => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation(() => Promise.resolve(jsonResponse({ latitude: 0, longitude: 0 }))));
    render(<App />);
    expect(await screen.findByRole("heading", { name: "Sem dados marítimos para este pico" })).toBeInTheDocument();
  });

  it("atualiza a previsão pelo botão Atualizar", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole("region", { name: "Condições atuais" });
    const before = vi.mocked(fetch).mock.calls.length;
    await user.click(screen.getByRole("button", { name: /Atualizar/ }));
    await waitFor(() => expect(vi.mocked(fetch).mock.calls.length).toBe(before + 1));
  });
});
