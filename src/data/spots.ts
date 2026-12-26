import type { SurfSpot } from "../types/surf";

export const SURF_SPOTS: SurfSpot[] = [
  { id: "maresias", name: "Maresias", location: "São Sebastião, SP", region: "Brasil", latitude: -23.79, longitude: -45.56, timezone: "America/Sao_Paulo" },
  { id: "ubatuba", name: "Ubatuba (Itamambuca)", location: "Ubatuba, SP", region: "Brasil", latitude: -23.4, longitude: -45.0, timezone: "America/Sao_Paulo" },
  { id: "florianopolis", name: "Florianópolis (Joaquina)", location: "Santa Catarina", region: "Brasil", latitude: -27.63, longitude: -48.45, timezone: "America/Sao_Paulo" },
  { id: "saquarema", name: "Saquarema (Itaúna)", location: "Rio de Janeiro", region: "Brasil", latitude: -22.935, longitude: -42.49, timezone: "America/Sao_Paulo" },
  { id: "noronha", name: "Fernando de Noronha (Cacimba)", location: "Pernambuco", region: "Brasil", latitude: -3.83, longitude: -32.4, timezone: "America/Noronha" },
  { id: "itacare", name: "Itacaré (Tiririca)", location: "Bahia", region: "Brasil", latitude: -14.31, longitude: -38.99, timezone: "America/Bahia" },
  { id: "pipeline", name: "Pipeline", location: "Oahu, Havaí", region: "Mundo", latitude: 21.665, longitude: -158.053, timezone: "Pacific/Honolulu" },
  { id: "nazare", name: "Nazaré", location: "Portugal", region: "Mundo", latitude: 39.6, longitude: -9.08, timezone: "Europe/Lisbon" },
  { id: "jeffreys-bay", name: "Jeffreys Bay", location: "África do Sul", region: "Mundo", latitude: -34.03, longitude: 24.93, timezone: "Africa/Johannesburg" },
  { id: "hossegor", name: "Hossegor", location: "França", region: "Mundo", latitude: 43.66, longitude: -1.44, timezone: "Europe/Paris" },
  { id: "teahupoo", name: "Teahupo'o", location: "Taiti", region: "Mundo", latitude: -17.85, longitude: -149.27, timezone: "Pacific/Tahiti" },
  { id: "bells-beach", name: "Bells Beach", location: "Austrália", region: "Mundo", latitude: -38.37, longitude: 144.28, timezone: "Australia/Melbourne" },
];

export const DEFAULT_SPOT_ID = "maresias";
