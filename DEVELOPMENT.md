# Development Workflow

## Project Structure

```
realtime-api-inspect/
├── client/                      # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ConnectionList.tsx    # Connection list sidebar
│   │   │   └── MessageViewer.tsx     # Message display panel
│   │   ├── App.tsx              # Main application
│   │   ├── main.tsx             # React entry point
│   │   └── types.ts             # Frontend TypeScript types
│   ├── index.html               # HTML template
│   ├── vite.config.ts           # Vite configuration
│   └── tsconfig.json            # Frontend TypeScript config
├── src/                         # Node.js backend
│   ├── server.ts                # Main server & WebSocket proxy
│   ├── connectionManager.ts     # Connection state management
│   └── types/
│       └── index.ts             # Backend TypeScript types
├── public/                      # Built frontend (generated)
├── dist/                        # Built backend (generated)
├── .env                         # Environment configuration
├── package.json                 # Dependencies and scripts
└── tsconfig.json               # Backend TypeScript config
```

## Key Components

### Backend (`src/server.ts`)
- **WebSocket Proxy**: Forwards traffic between client and target server
- **REST API**: Provides endpoints for connection management
- **SSE Streaming**: Real-time message updates to browser

### Connection Manager (`src/connectionManager.ts`)
- Stores active connections in memory
- Manages message history
- Handles SSE client subscriptions

### Frontend Components
- **App.tsx**: Main layout and state management
- **ConnectionList.tsx**: Displays all active connections
- **MessageViewer.tsx**: Shows messages with SSE streaming

## Development Commands

### Start Development Environment

```bash
# Terminal 1: Backend (auto-reloads on changes)
npm run dev:server

# Terminal 2: Frontend (hot module replacement)
npm run dev:client
```

### Build for Production

```bash
# Build everything
npm run build

# Or build individually
npm run build:client  # Frontend only
npm run build:server  # Backend only
```

### Clean Build Artifacts

```bash
npm run clean
```

## Making Changes

### Adding a New Backend Feature

1. Add types to `src/types/index.ts`
2. Implement logic in `src/server.ts` or create new module
3. Update `connectionManager.ts` if needed
4. Rebuild: `npm run build:server`
5. Test with `npm run dev:server`

### Adding a New Frontend Feature

1. Create component in `client/src/components/`
2. Add types to `client/src/types.ts`
3. Import and use in `App.tsx`
4. Preview with `npm run dev:client`
5. Build: `npm run build:client`

### Modifying the API

1. Update endpoint in `src/server.ts`
2. Update frontend API calls in components
3. Test both frontend and backend together

## Testing

### Manual Testing

1. Start the dev server: `npm run dev:server`
2. Run test client: `npx ts-node test-client.ts`
3. Open browser to http://localhost:5173 (or :3000 in production)
4. Verify messages appear in real-time

### Testing WebSocket Proxy

```bash
# Using wscat (install: npm install -g wscat)
wscat -c ws://localhost:3000/ws

# Type messages and press enter
> {"test": "message"}
```

## Common Development Tasks

### Change Target WebSocket Server

Edit `.env`:
```bash
TARGET_WS_URL=wss://new-server.com/ws
```

Restart the backend server.

### Change Server Port

Edit `.env`:
```bash
PORT=8080
```

Update Vite proxy in `client/vite.config.ts`:
```typescript
proxy: {
  '/api': {
    target: 'http://localhost:8080',
    ...
  }
}
```

### Add New Message Type Handling

1. Update `Message` type in both `src/types/index.ts` and `client/src/types.ts`
2. Update message formatting in `MessageViewer.tsx`
3. Update message capture in `src/server.ts`

### Customize UI Theme

Edit `client/src/App.tsx`:
```typescript
const theme = createTheme({
  palette: {
    mode: 'dark', // or 'light'
    primary: { main: '#your-color' },
    // ...
  },
});
```

## Debugging

### Backend Debugging

Add debug logging:
```typescript
console.log('[DEBUG]', yourVariable);
```

Or use Node.js debugger:
```bash
node --inspect-brk dist/server.js
```

### Frontend Debugging

Use React DevTools browser extension and browser console.

Add debug output:
```typescript
console.log('State:', yourState);
```

### WebSocket Debugging

Check server logs for WebSocket events:
- Connection open/close
- Messages sent/received
- Errors

## Code Style

### TypeScript
- Use strict typing (avoid `any`)
- Define interfaces for all data structures
- Use meaningful variable names

### Components
- Use functional components with hooks
- Keep components focused and single-purpose
- Extract reusable logic into custom hooks

### Naming Conventions
- Components: PascalCase (`ConnectionList`)
- Files: kebab-case or PascalCase matching component
- Variables: camelCase (`messageCount`)
- Constants: UPPER_SNAKE_CASE (`TARGET_WS_URL`)

## Deployment Checklist

- [ ] Update `.env.example` with all required variables
- [ ] Run `npm run build` successfully
- [ ] Test production build locally: `npm start`
- [ ] Verify WebSocket connections work
- [ ] Check browser console for errors
- [ ] Test SSE streaming
- [ ] Update README.md if needed
- [ ] Commit all changes

## Troubleshooting Development Issues

### "Cannot find module" errors
```bash
rm -rf node_modules package-lock.json
npm install
```

### TypeScript errors in editor
```bash
# Restart TypeScript server in VS Code
Cmd/Ctrl + Shift + P → "TypeScript: Restart TS Server"
```

### Vite not updating changes
```bash
# Clear Vite cache
rm -rf client/node_modules/.vite
```

### Build fails
```bash
npm run clean
npm run build
```

## Performance Considerations

- Connection limit: Tested with up to 100 concurrent connections
- Message history: Stored in memory (consider limiting old connections)
- SSE connections: One per monitoring session
- Cleanup: Closed connections removed every 30 seconds

## Security Notes

- This is a development/debugging tool
- Don't expose to public internet without authentication
- Target server credentials should be handled by clients
- Consider adding rate limiting for production use
