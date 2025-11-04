# WebSocket Inspector

A WebSocket inspection tool for monitoring real-time WebSocket communication between clients and servers.

## Features

- 🔍 **WebSocket Proxy**: Captures and forwards WebSocket traffic between client and server
- 📊 **Real-time Monitoring**: View live WebSocket messages as they flow through the proxy
- 🔑 **Connection Management**: Track multiple concurrent WebSocket connections with unique IDs
- 📡 **Server-Sent Events (SSE)**: Stream live message updates to the browser
- 🎨 **Modern UI**: React-based interface with Material-UI components
- 💾 **Message History**: Store and view complete message history for each connection

## Architecture

- **Backend**: Node.js + Express + WebSocket (ws library)
- **Frontend**: React + Material-UI (MUI)
- **Language**: TypeScript throughout
- **Deployment**: Azure Web App ready

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd realtime-api-inspect
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
cp .env.example .env
```

Edit `.env` and set:
- `PORT`: Server port (default: 3000)
- `TARGET_WS_URL`: The actual WebSocket server URL to proxy to (e.g., `wss://api.example.com`)

### Development

Run the development server:

```bash
# Terminal 1: Start the backend server
npm run dev:server

# Terminal 2: Start the frontend dev server
npm run dev:client
```

- Backend: http://localhost:3000
- Frontend dev server: http://localhost:5173 (Vite default)

### Production Build

Build the application:

```bash
npm run build
```

This will:
1. Build the React frontend to the `public/` directory
2. Compile TypeScript backend to `dist/`

Start the production server:

```bash
npm start
```

## Usage

### 1. Connect Your Client

Point your WebSocket client to the proxy server instead of the target server:

```javascript
// Instead of: ws://actual-server.com/ws
// Use: ws://localhost:3000/ws

const ws = new WebSocket('ws://localhost:3000/ws');
```

### 2. Monitor Connections

1. Open the web interface at http://localhost:3000
2. You'll see all active WebSocket connections in the left panel
3. Click on a connection to view its messages
4. Messages appear in real-time as they flow through the proxy

### 3. API Endpoints

- `GET /api/connections` - List all active connections
- `GET /api/connections/:id/messages` - Get message history for a connection
- `GET /api/connections/:id/stream` - SSE endpoint for real-time message streaming

## Deployment to Azure Web App

### Prerequisites

- Azure CLI installed
- Azure subscription

### Deploy

1. Create an Azure Web App:
```bash
az webapp create --resource-group <your-resource-group> --plan <your-app-service-plan> --name <your-app-name> --runtime "NODE|18-lts"
```

2. Configure environment variables:
```bash
az webapp config appsettings set --resource-group <your-resource-group> --name <your-app-name> --settings TARGET_WS_URL="wss://your-target-server.com"
```

3. Deploy using Git or ZIP deploy:
```bash
# Build first
npm run build

# ZIP deploy
az webapp deployment source config-zip --resource-group <your-resource-group> --name <your-app-name> --src deployment.zip
```

4. Configure WebSocket support:
```bash
az webapp config set --resource-group <your-resource-group> --name <your-app-name> --web-sockets-enabled true
```

## Project Structure

```
.
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── App.tsx        # Main App component
│   │   ├── main.tsx       # Entry point
│   │   └── types.ts       # TypeScript types
│   ├── index.html
│   ├── vite.config.ts
│   └── tsconfig.json
├── src/                   # Node.js backend
│   ├── server.ts          # Main server file
│   ├── connectionManager.ts  # Connection management
│   └── types/
│       └── index.ts       # TypeScript types
├── public/                # Built frontend (generated)
├── dist/                  # Built backend (generated)
├── package.json
├── tsconfig.json
└── .env                   # Environment variables
```

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `TARGET_WS_URL` | Target WebSocket server URL | Required |

## License

ISC

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
