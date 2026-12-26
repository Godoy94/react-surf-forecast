import { useMemo, useState } from "react";
import { Waves, Thermometer, Timer, ArrowUpRight, Ruler, RefreshCw } from "lucide-react";
import { DirectionArrow } from "./components/DirectionArrow";
import { SpotSelector } from "./components/SpotSelector";
import { EmptyPanel, ErrorPanel, LoadingPanel } from "./components/StatusViews";
import { WaveChart } from "./components/WaveChart";
import { DEFAULT_SPOT_ID, SURF_SPOTS } from "./data/spots";
import { useFavorites } from "./hooks/useFavorites";
import { useMarineForecast } from "./hooks/useMarineForecast";
import {
  RATING_LABELS,
  dayKey,
  degreesToCompass,
  findCurrentIndex,
  formatDayLabel,
  formatHour,
  formatMeters,
  formatSeconds,
  formatTemperature,
  groupByDay,
  localIsoForTimezone,
  rateSurf,
  summarizeDay,
} from "./utils/surf";

export function App() {
  const [selectedId, setSelectedId] = useState(DEFAULT_SPOT_ID);
  const [dayIndex, setDayIndex] = useState(0);
  const { favorites, toggleFavorite } = useFavorites();
  const spot = SURF_SPOTS.find((s) => s.id === selectedId) ?? SURF_SPOTS[0];
  const { status, forecast, error, retry } = useMarineForecast(spot);

  const days = useMemo(() => (forecast ? groupByDay(forecast.hourly) : []), [forecast]);
  const safeDayIndex = Math.min(dayIndex, Math.max(0, days.length - 1));
  const day = days[safeDayIndex];
  const nowLocal = localIsoForTimezone(spot.timezone);
  const currentIndex = forecast ? findCurrentIndex(forecast.hourly, nowLocal) : -1;
  const current = forecast && currentIndex >= 0 ? forecast.hourly[currentIndex] : null;
  const currentInDay = day && current ? day.points.findIndex((p) => p.time === current.time) : -1;

  const selectSpot = (id: string) => {
    setSelectedId(id);
    setDayIndex(0);
  };

  const rating = current ? rateSurf(current.swellHeight ?? current.waveHeight, current.swellPeriod ?? current.wavePeriod) : "unknown";
  const summary = day ? summarizeDay(day.points) : null;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <Waves size={24} />
          </span>
          <div>
            <h1>Surf Forecast</h1>
            <p>Previsão de ondas, swell e temperatura do mar para picos do Brasil e do mundo</p>
          </div>
        </div>
        <a className="source-link" href="https://open-meteo.com/en/docs/marine-weather-api" target="_blank" rel="noreferrer">
          Dados: Open-Meteo Marine <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </header>

      <div className="layout">
        <SpotSelector
          spots={SURF_SPOTS}
          selectedId={spot.id}
          favorites={favorites}
          onSelect={selectSpot}
          onToggleFavorite={toggleFavorite}
        />

        <main className="content">
          <div className="spot-heading">
            <div>
              <h2>{spot.name}</h2>
              <p>
                {spot.location} · {spot.latitude.toFixed(2)}°, {spot.longitude.toFixed(2)}° · fuso {spot.timezone}
              </p>
            </div>
            {status === "success" && (
              <button type="button" className="btn btn-ghost" onClick={retry}>
                <RefreshCw size={15} aria-hidden="true" /> Atualizar
              </button>
            )}
          </div>

          {status === "loading" && <LoadingPanel />}
          {status === "error" && <ErrorPanel message={error} onRetry={retry} />}
          {status === "success" && (!forecast || forecast.hourly.length === 0) && <EmptyPanel />}

          {status === "success" && forecast && forecast.hourly.length > 0 && (
            <>
              {current && (
                <section className={`hero rating-${rating}`} aria-label="Condições atuais">
                  <div className="hero-main">
                    <span className="hero-label">Agora · {formatHour(current.time)}</span>
                    <div className="hero-height">{formatMeters(current.waveHeight)}</div>
                    <span className={`rating-pill rating-${rating}`}>{RATING_LABELS[rating]}</span>
                  </div>
                  <div className="metric-grid">
                    <div className="metric">
                      <Ruler size={18} aria-hidden="true" />
                      <span className="metric-label">Swell</span>
                      <strong>{formatMeters(current.swellHeight)}</strong>
                    </div>
                    <div className="metric">
                      <Timer size={18} aria-hidden="true" />
                      <span className="metric-label">Período do swell</span>
                      <strong>{formatSeconds(current.swellPeriod ?? current.wavePeriod)}</strong>
                    </div>
                    <div className="metric">
                      <DirectionArrow degrees={current.swellDirection ?? current.waveDirection} />
                      <span className="metric-label">Direção do swell</span>
                      <strong>
                        {degreesToCompass(current.swellDirection ?? current.waveDirection)}
                        {(current.swellDirection ?? current.waveDirection) !== null && (
                          <small> {Math.round((current.swellDirection ?? current.waveDirection) as number)}°</small>
                        )}
                      </strong>
                    </div>
                    <div className="metric">
                      <Thermometer size={18} aria-hidden="true" />
                      <span className="metric-label">Temperatura do mar</span>
                      <strong>{formatTemperature(current.seaTemperature)}</strong>
                    </div>
                  </div>
                </section>
              )}

              <div className="day-tabs" role="tablist" aria-label="Dias da previsão">
                {days.map((d, i) => (
                  <button
                    key={d.day}
                    type="button"
                    role="tab"
                    aria-selected={i === safeDayIndex}
                    className={`day-tab ${i === safeDayIndex ? "is-active" : ""}`}
                    onClick={() => setDayIndex(i)}
                  >
                    {formatDayLabel(d.day, dayKey(nowLocal))}
                  </button>
                ))}
              </div>

              {day && summary && (
                <>
                  <section className="panel" aria-label="Resumo do dia">
                    <div className="summary-row">
                      <span>Swell máx.: <strong>{formatMeters(summary.maxHeight)}</strong></span>
                      <span>Período médio: <strong>{formatSeconds(summary.avgPeriod)}</strong></span>
                      <span>Direção predominante: <strong>{degreesToCompass(summary.dominantDirection)}</strong></span>
                      <span>Mar médio: <strong>{formatTemperature(summary.avgSeaTemperature)}</strong></span>
                    </div>
                    <WaveChart points={day.points} currentIndex={currentInDay} />
                  </section>

                  <section className="panel" aria-labelledby="hourly-title">
                    <h3 id="hourly-title">Detalhe hora a hora</h3>
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th scope="col">Hora</th>
                            <th scope="col">Onda</th>
                            <th scope="col">Período</th>
                            <th scope="col">Swell</th>
                            <th scope="col">Período swell</th>
                            <th scope="col">Direção</th>
                            <th scope="col">Mar</th>
                          </tr>
                        </thead>
                        <tbody>
                          {day.points
                            .filter((_, i) => i % 2 === 0)
                            .map((p) => (
                              <tr key={p.time} className={current && p.time === current.time ? "is-now" : undefined}>
                                <th scope="row">{formatHour(p.time)}</th>
                                <td>{formatMeters(p.waveHeight)}</td>
                                <td>{formatSeconds(p.wavePeriod)}</td>
                                <td>{formatMeters(p.swellHeight)}</td>
                                <td>{formatSeconds(p.swellPeriod)}</td>
                                <td>
                                  <span className="dir-cell">
                                    <DirectionArrow degrees={p.swellDirection ?? p.waveDirection} size={18} />
                                    {degreesToCompass(p.swellDirection ?? p.waveDirection)}
                                  </span>
                                </td>
                                <td>{formatTemperature(p.seaTemperature)}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </>
              )}
            </>
          )}
        </main>
      </div>

      <footer className="footer">
        Previsões fornecidas pela <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo Marine API</a> (CC BY 4.0).
        Consulte sempre as condições locais antes de entrar no mar.
      </footer>
    </div>
  );
}
