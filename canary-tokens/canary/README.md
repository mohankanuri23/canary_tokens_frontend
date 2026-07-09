# Canary Tokens Demo (Front End + Placeholder Back End)

## Folder layout
- `client/` - static front-end (HTML/CSS/JS)
- `server/` - Express server (serves `client/` + provides placeholder `/api/dashboard`)

## Run
1. Open a terminal in `canary/server/`
2. Install dependencies:
   - `npm install`
3. Start (dev):
   - `npm run dev`
4. Open: `http://localhost:3000`

## Customize later
- Replace the placeholder data in `server/dashboardData.js` with your real backend response.
- Connect the Create/Manage buttons in `client/assets/js/components/modals.js` to your API when ready.

