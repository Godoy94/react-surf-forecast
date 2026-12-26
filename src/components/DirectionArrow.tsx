import { degreesToCompass, degreesToCompassFull } from "../utils/surf";

/** Seta indicando para onde a onda se propaga (a direção informada é de onde ela vem). */
export function DirectionArrow({ degrees, size = 28 }: { degrees: number | null; size?: number }) {
  if (degrees === null) return <span aria-hidden="true">—</span>;
  return (
    <span
      className="direction-arrow"
      role="img"
      aria-label={`Swell vindo de ${degreesToCompassFull(degrees)} (${Math.round(degrees)}°)`}
      title={`${degreesToCompass(degrees)} · ${Math.round(degrees)}°`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 24 24" width={size} height={size} style={{ transform: `rotate(${degrees + 180}deg)` }} aria-hidden="true">
        <path d="M12 3 L18 15 L12 12 L6 15 Z" fill="currentColor" />
      </svg>
    </span>
  );
}
