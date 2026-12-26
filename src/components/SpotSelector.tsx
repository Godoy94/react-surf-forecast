import { Star, MapPin } from "lucide-react";
import type { SurfSpot } from "../types/surf";

interface Props {
  spots: SurfSpot[];
  selectedId: string;
  favorites: string[];
  onSelect: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export function SpotSelector({ spots, selectedId, favorites, onSelect, onToggleFavorite }: Props) {
  const groups: { title: string; items: SurfSpot[] }[] = [
    { title: "Favoritos", items: spots.filter((s) => favorites.includes(s.id)) },
    { title: "Brasil", items: spots.filter((s) => s.region === "Brasil") },
    { title: "Mundo", items: spots.filter((s) => s.region === "Mundo") },
  ];

  return (
    <nav className="spot-selector" aria-label="Picos de surf">
      {groups.map((group) =>
        group.items.length === 0 ? null : (
          <section key={group.title} aria-labelledby={`group-${group.title}`}>
            <h2 id={`group-${group.title}`} className="group-title">
              {group.title}
            </h2>
            <ul>
              {group.items.map((spot) => {
                const fav = favorites.includes(spot.id);
                return (
                  <li key={`${group.title}-${spot.id}`}>
                    <button
                      type="button"
                      className={`spot-btn ${spot.id === selectedId ? "is-selected" : ""}`}
                      aria-current={spot.id === selectedId ? "true" : undefined}
                      onClick={() => onSelect(spot.id)}
                    >
                      <MapPin size={15} aria-hidden="true" />
                      <span>
                        <strong>{spot.name}</strong>
                        <small>{spot.location}</small>
                      </span>
                    </button>
                    <button
                      type="button"
                      className={`fav-btn ${fav ? "is-fav" : ""}`}
                      aria-pressed={fav}
                      aria-label={fav ? `Remover ${spot.name} dos favoritos` : `Favoritar ${spot.name}`}
                      onClick={() => onToggleFavorite(spot.id)}
                    >
                      <Star size={16} aria-hidden="true" fill={fav ? "currentColor" : "none"} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ),
      )}
    </nav>
  );
}
