import express, { Request, Response } from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer } from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { connectionManager } from './connectionManager';
import { Message } from './types';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const TARGET_WS_URL = process.env.TARGET_WS_URL || '';

if (!TARGET_WS_URL) {
  console.error('ERROR: TARGET_WS_URL environment variable is not set');
  process.exit(1);
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// REST API Endpoints

// Get all active connections
app.get('/api/connections', (req: Request, res: Response) => {
  try {
    const connections = connectionManager.getAllConnections();
    res.json({ connections });
  } catch (error) {
    console.error('[API] Error getting connections:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get message history for a specific connection
app.get('/api/connections/:id/messages', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const messages = connectionManager.getMessageHistory(id);
    
    if (messages.length === 0) {
      const connection = connectionManager.getConnection(id);
      if (!connection) {
        return res.status(404).json({ error: 'Connection not found' });
      }
    }
    
    res.json({ messages });
  } catch (error) {
    console.error('[API] Error getting messages:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// SSE endpoint for real-time monitoring
app.get('/api/connections/:id/stream', (req: Request, res: Response) => {
  const { id } = req.params;
  
  const connection = connectionManager.getConnection(id);
  if (!connection) {
    return res.status(404).json({ error: 'Connection not found' });
  }

  // Set up SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Disable buffering for nginx

  // Send initial connection event
  res.write(`event: connected\ndata: ${JSON.stringify({ connectionId: id })}\n\n`);

  // Send message history
  const history = connectionManager.getMessageHistory(id);
  history.forEach((message) => {
    res.write(`data: ${JSON.stringify(message)}\n\n`);
  });

  // Register SSE client
  const clientId = connectionManager.addSseClient(id, res);

  // Handle client disconnect
  req.on('close', () => {
    connectionManager.removeSseClient(clientId);
  });
});

// Create HTTP server
const server = createServer(app);

// Create WebSocket server
const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (clientWs: WebSocket, req) => {
  console.log('[WebSocket] New client connection');
  
  // Create connection to target server
  let targetWs: WebSocket;
  let connectionId: string | null = null;

  try {
    // Forward headers and query parameters to target
    const targetUrl = new URL(TARGET_WS_URL);
    
    // Copy query parameters from client request
    if (req.url) {
      const clientUrl = new URL(req.url, `http://${req.headers.host}`);
      clientUrl.searchParams.forEach((value, key) => {
        targetUrl.searchParams.set(key, value);
      });
    }

    targetWs = new WebSocket(targetUrl.toString(), {
      headers: {
        // Forward relevant headers (excluding Host and Connection)
        ...(req.headers['user-agent'] && { 'User-Agent': req.headers['user-agent'] }),
        ...(req.headers['origin'] && { 'Origin': req.headers['origin'] }),
        ...(req.headers['sec-websocket-protocol'] && { 
          'Sec-WebSocket-Protocol': req.headers['sec-websocket-protocol'] 
        }),
      },
    });

    targetWs.on('open', () => {
      console.log('[WebSocket] Connected to target server');
      connectionId = connectionManager.createConnection(clientWs, targetWs);
    });

    targetWs.on('message', (data: Buffer, isBinary: boolean) => {
      if (connectionId) {
        const message: Message = {
          id: uuidv4(),
          connectionId,
          direction: 'server-to-client',
          data: isBinary ? data.toString('base64') : data.toString('utf8'),
          timestamp: new Date(),
          type: isBinary ? 'binary' : 'text',
        };
        
        connectionManager.addMessage(connectionId, message);
        console.log(`[WebSocket] [${connectionId}] Server -> Client: ${isBinary ? 'binary' : 'text'} (${data.length} bytes)`);
      }
      
      // Forward to client
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(data, { binary: isBinary });
      }
    });

    targetWs.on('error', (error) => {
      console.error('[WebSocket] Target server error:', error);
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.close(1011, 'Target server error');
      }
    });

    targetWs.on('close', (code, reason) => {
      console.log(`[WebSocket] Target server closed: ${code} ${reason}`);
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.close(code, reason.toString());
      }
      if (connectionId) {
        connectionManager.removeConnection(connectionId);
      }
    });

  } catch (error) {
    console.error('[WebSocket] Error connecting to target:', error);
    clientWs.close(1011, 'Failed to connect to target server');
    return;
  }

  // Handle client messages
  clientWs.on('message', (data: Buffer, isBinary: boolean) => {
    if (connectionId) {
      const message: Message = {
        id: uuidv4(),
        connectionId,
        direction: 'client-to-server',
        data: isBinary ? data.toString('base64') : data.toString('utf8'),
        timestamp: new Date(),
        type: isBinary ? 'binary' : 'text',
      };
      
      connectionManager.addMessage(connectionId, message);
      console.log(`[WebSocket] [${connectionId}] Client -> Server: ${isBinary ? 'binary' : 'text'} (${data.length} bytes)`);
    }
    
    // Forward to target
    if (targetWs && targetWs.readyState === WebSocket.OPEN) {
      targetWs.send(data, { binary: isBinary });
    }
  });

  clientWs.on('error', (error) => {
    console.error('[WebSocket] Client error:', error);
  });

  clientWs.on('close', (code, reason) => {
    console.log(`[WebSocket] Client closed: ${code} ${reason}`);
    if (targetWs && targetWs.readyState === WebSocket.OPEN) {
      targetWs.close(code, reason.toString());
    }
    if (connectionId) {
      connectionManager.removeConnection(connectionId);
    }
  });
});

// Cleanup closed connections periodically
setInterval(() => {
  connectionManager.cleanupClosedConnections();
}, 30000); // Every 30 seconds

// Start server
server.listen(PORT, () => {
  console.log(`[Server] Listening on port ${PORT}`);
  console.log(`[Server] Target WebSocket URL: ${TARGET_WS_URL}`);
  console.log(`[Server] WebSocket proxy available at: ws://localhost:${PORT}/ws`);
  console.log(`[Server] REST API available at: http://localhost:${PORT}/api`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('[Server] SIGTERM received, closing server...');
  server.close(() => {
    console.log('[Server] Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('[Server] SIGINT received, closing server...');
  server.close(() => {
    console.log('[Server] Server closed');
    process.exit(0);
  });
});
