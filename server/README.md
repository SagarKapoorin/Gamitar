Gamitar Grid Server (Backend)

Stack: Node.js, Express, Socket.IO, TypeScript.

Features
- Shared 10x10 Unicode grid (default, configurable).
- Real-time updates broadcast to all players.
- Player presence count (unique playerIds online).
- One-submission rule per player with optional 1-minute restriction window.
- Historical updates API and live events, with optional time grouping.

Setup
1) Install dependencies
   npm install

2) Run in dev
   npm run dev

3) Build and run
   npm run build
   npm start

Environment
- PORT: number (default 4000)
- GRID_SIZE: number (default 10)
- TIMED_RESTRICTION: 'true' | 'false' (default 'false')
- RESTRICTION_SECONDS: number (default 60)
- CORS_ORIGIN: string (default '*')

Socket.IO Protocol
- Client handshake may include playerId in auth or query; if omitted, server assigns via 'player:assign'.
- 'grid:state' => { size, grid }
- 'grid:select' => { index, char } (ack or 'grid:error' on failure)
- 'grid:update' => { index, char, playerId, timestamp }
- 'presence:count' => { onlinePlayers }
- 'history:get' => { groupSeconds? } (ack with { history } or { grouped })

HTTP API
- GET /api/grid -> { size, grid }
- GET /api/presence -> { onlinePlayers }
- GET /api/history[?group=1] -> { history } | { grouped }

Notes
- State is in-memory. For production, persist grid/history and identify players with a stable token.

