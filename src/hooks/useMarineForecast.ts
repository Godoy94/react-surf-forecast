import { useCallback, useEffect, useState } from "react";
import { fetchMarineForecast } from "../services/marineApi";
import type { MarineForecast, SurfSpot } from "../types/surf";

type Status = "loading" | "success" | "error";

interface State {
  key: string;
  status: Status;
  forecast: MarineForecast | null;
  error: string;
}

export function useMarineForecast(spot: SurfSpot) {
  const [attempt, setAttempt] = useState(0);
  const key = `${spot.id}:${attempt}`;
  const [state, setState] = useState<State>({ key: "", status: "loading", forecast: null, error: "" });

  useEffect(() => {
    const controller = new AbortController();
    fetchMarineForecast(spot, controller.signal)
      .then((forecast) => {
        if (!controller.signal.aborted) setState({ key, status: "success", forecast, error: "" });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const error = err instanceof Error ? err.message : "Erro inesperado ao buscar a previsão.";
        setState({ key, status: "error", forecast: null, error });
      });
    return () => controller.abort();
  }, [spot, key]);

  const retry = useCallback(() => setAttempt((a) => a + 1), []);

  // enquanto a chave atual não corresponde ao último resultado, estamos carregando
  const isStale = state.key !== key;
  return {
    status: isStale ? ("loading" as Status) : state.status,
    forecast: isStale ? null : state.forecast,
    error: isStale ? "" : state.error,
    retry,
  };
}
