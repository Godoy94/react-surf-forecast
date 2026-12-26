import { AlertTriangle, RefreshCw, Waves } from "lucide-react";

export function LoadingPanel() {
  return (
    <div className="loading-panel" role="status" aria-live="polite">
      <Waves className="spin-slow" size={32} aria-hidden="true" />
      <p>Carregando previsão marítima…</p>
      <div className="skeleton-cards" aria-hidden="true">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="skeleton-card" />
        ))}
      </div>
    </div>
  );
}

export function ErrorPanel({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="state-box state-error" role="alert">
      <AlertTriangle size={36} aria-hidden="true" />
      <h2>Não foi possível carregar a previsão</h2>
      <p>{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        <RefreshCw size={16} aria-hidden="true" /> Tentar novamente
      </button>
    </div>
  );
}

export function EmptyPanel() {
  return (
    <div className="state-box" role="status">
      <Waves size={36} aria-hidden="true" />
      <h2>Sem dados marítimos para este pico</h2>
      <p>A Open-Meteo não retornou séries horárias para esta coordenada. Escolha outro pico.</p>
    </div>
  );
}
