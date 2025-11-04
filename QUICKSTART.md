# Quick Start Guide

## Installation and Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and set `TARGET_WS_URL` to your target WebSocket server.

3. **Build the application:**
   ```bash
   npm run build
   ```

## Development Mode

### Option 1: Full Development (Recommended)

Run backend and frontend separately:

**Terminal 1 - Backend:**
```bash
npm run dev:server
```

**Terminal 2 - Frontend:**
```bash
npm run dev:client
```

Then open:
- Frontend dev server: http://localhost:5173
- Backend API: http://localhost:3000/api

### Option 2: Production Mode Locally

Build and run the production server:

```bash
npm run build
npm start
```

Then open: http://localhost:3000

## Testing the WebSocket Proxy

### Using the Test Client

Run the included test client:

```bash
npx ts-node test-client.ts
```

This will:
1. Connect to the proxy at `ws://localhost:3000/ws`
2. Send several test messages
3. Display any responses from the target server
4. Auto-close after 10 seconds

### Using Your Own Client

Point your WebSocket client to the proxy:

```javascript
// JavaScript/TypeScript example
const ws = new WebSocket('ws://localhost:3000/ws');

ws.onopen = () => {
  ws.send(JSON.stringify({ message: 'Hello!' }));
};

ws.onmessage = (event) => {
  console.log('Received:', event.data);
};
```

### Monitoring in the Web UI

1. Open http://localhost:3000 (or http://localhost:5173 in dev mode)
2. You'll see your connection appear in the left panel
3. Click on the connection to view live messages
4. Messages appear in real-time as they flow through the proxy

## Common Use Cases

### Debugging OpenAI Realtime API

```bash
# .env
TARGET_WS_URL=wss://api.openai.com/v1/realtime
```

Connect your client to `ws://localhost:3000/ws?model=gpt-4o-realtime-preview`

### Monitoring Custom WebSocket Server

```bash
# .env
TARGET_WS_URL=wss://your-server.com/ws
```

All query parameters and headers will be forwarded to your target server.

## Troubleshooting

### Server won't start
- Check if port 3000 is already in use: `lsof -i :3000`
- Change the port in `.env`: `PORT=3001`

### WebSocket connection fails
- Verify `TARGET_WS_URL` is correct in `.env`
- Check if the target server is reachable
- Review server logs for error messages

### Frontend not loading
- Ensure you've built the frontend: `npm run build:client`
- In dev mode, ensure Vite dev server is running on port 5173

### Messages not appearing
- Check browser console for errors
- Verify the connection appears in the connection list
- Check that the connection status is "active"

## Production Deployment

See [README.md](./README.md#deployment-to-azure-web-app) for Azure deployment instructions.

## Scripts Reference

| Script | Description |
|--------|-------------|
| `npm run build` | Build both frontend and backend |
| `npm run build:client` | Build React frontend only |
| `npm run build:server` | Build Node.js backend only |
| `npm run dev:client` | Run frontend dev server (Vite) |
| `npm run dev:server` | Run backend with auto-reload |
| `npm start` | Start production server |
| `npm run clean` | Remove build artifacts |

## Environment Variables

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `PORT` | No | Server port | `3000` |
| `TARGET_WS_URL` | Yes | Target WebSocket URL | `wss://api.example.com/ws` |
