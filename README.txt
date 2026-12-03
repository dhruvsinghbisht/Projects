FIELDNOTE WEATHER — REACT PROJECT

What's included
- React + Vite app
- Responsive editorial-style UI (no gradients)
- Live weather for all 28 Indian states and 8 Union Territories
- State/UT filters
- Worldwide city search with disambiguation results
- Selected-location current conditions, hourly forecast and 5-day outlook
- Open-Meteo API; no API key required

Run locally
1. Install Node.js (LTS).
2. Extract the ZIP.
3. Open this folder in VS Code.
4. Open the VS Code terminal in this folder.
5. Run: npm install
6. Run: npm run dev
7. Open the local URL printed by Vite.

Build for production
- npm run build

Notes
- India overview cards use a representative city for each state/UT; they are not statewide averages.
- Haryana and Punjab share Chandigarh as their capital; both entries use Chandigarh coordinates.
- Jammu and Kashmir is represented by Srinagar; this is not a seasonal-capital switcher.
- Worldwide search uses Open-Meteo geocoding and may return several matches. Choose the correct result.
- An internet connection is required for live API data.
