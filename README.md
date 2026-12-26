# Surf Forecast

Painel de **previsão de surf e condições marítimas** desenvolvido em **React 19.3.1** e **TypeScript**, consumindo em tempo real a **Open-Meteo Marine API** — sem necessidade de chave de API ou credenciais.

![Captura de tela do Surf Forecast](docs/screenshot.png)

## Funcionalidades

- **Picos brasileiros**: Maresias, Ubatuba (Itamambuca), Florianópolis (Joaquina), Saquarema (Itaúna), Fernando de Noronha (Cacimba) e Itacaré (Tiririca).
- **Picos mundiais**: Pipeline, Nazaré, Jeffreys Bay, Hossegor, Teahupo'o e Bells Beach.
- **Condições atuais** no horário local de cada pico: altura da onda, altura, período e direção do swell (com seta e ponto cardeal) e temperatura do mar.
- **Classificação das condições**: mar flat, ondas pequenas, bom para surfar, excelente ou grande.
- **Previsão de 5 dias** com abas por dia e resumo (swell máximo, período médio, direção predominante e temperatura média do mar).
- **Gráfico horário em SVG** com altura da onda, altura do swell, período e marcador de "agora".
- **Tabela hora a hora** com todos os parâmetros.
- **Favoritos** de picos salvos no `localStorage`.
- **Estados completos**: carregamento, erro com botão de nova tentativa e estado vazio.

## API Pública Consumida

- **Open-Meteo Marine API (sem chave)**:
  - `https://marine-api.open-meteo.com/v1/marine?latitude={lat}&longitude={lon}&hourly=wave_height,wave_period,wave_direction,swell_wave_height,swell_wave_period,swell_wave_direction,sea_surface_temperature&timezone={fuso}&forecast_days=5`

## Stack

- **React 19.3.1** + **TypeScript (strict)**
- **Vite 8** + **Lucide React**
- **ESLint 10** + **typescript-eslint**
- **Vitest 5** + **Testing Library** + **jsdom** (29 testes unitários e de componente com `fetch` mockado)
- **GitHub Actions CI** em Node.js 22

## Estrutura de Pastas

```text
src/
├── components/      # SpotSelector, WaveChart (SVG), DirectionArrow e estados
├── data/            # Lista de picos com coordenadas e fusos
├── hooks/           # useMarineForecast e useFavorites
├── services/        # Cliente HTTP da Open-Meteo Marine API
├── types/           # Tipagens de picos e previsão
├── utils/           # Direções cardeais, classificação, agrupamento por dia e pontos do gráfico
├── test/            # Setup do Vitest e fixtures
├── App.tsx          # Interface principal
└── main.tsx         # Ponto de entrada
```

## Como Executar

```bash
npm install
npm run dev      # ambiente de desenvolvimento
npm run lint     # análise estática com ESLint
npm test         # testes unitários e de componente (Vitest)
npm run build    # build de produção
npm run preview  # serve o build de produção
```

## Licença

Projeto de portfólio. Dados meteorológicos por [Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0).
