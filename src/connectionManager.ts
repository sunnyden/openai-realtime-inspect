import { v4 as uuidv4 } from 'uuid';
import { Connection, Message, ConnectionInfo, SSEClient } from './types';
import { WebSocket } from 'ws';
import { Response } from 'express';

class ConnectionManager {
  private connections: Map<string, Connection>;
  private sseClients: Map<string, SSEClient>;

  constructor() {
    this.connections = new Map();
    this.sseClients = new Map();
  }

  createConnection(clientWs: WebSocket, targetWs: WebSocket): string {
    const id = uuidv4();
    const connection: Connection = {
      id,
      clientWs,
      targetWs,
      createdAt: new Date(),
      messageHistory: [],
    };
    this.connections.set(id, connection);
    console.log(`[ConnectionManager] Created connection: ${id}`);
    return id;
  }

  getConnection(id: string): Connection | undefined {
    return this.connections.get(id);
  }

  removeConnection(id: string): void {
    const connection = this.connections.get(id);
    if (connection) {
      // Close WebSocket connections if still open
      if (connection.clientWs.readyState === WebSocket.OPEN) {
        connection.clientWs.close();
      }
      if (connection.targetWs.readyState === WebSocket.OPEN) {
        connection.targetWs.close();
      }
      this.connections.delete(id);
      console.log(`[ConnectionManager] Removed connection: ${id}`);
      
      // Remove SSE clients monitoring this connection
      this.sseClients.forEach((client, clientId) => {
        if (client.connectionId === id) {
          this.removeSseClient(clientId);
        }
      });
    }
  }

  addMessage(connectionId: string, message: Message): void {
    const connection = this.connections.get(connectionId);
    if (connection) {
      connection.messageHistory.push(message);
      
      // Notify SSE clients monitoring this connection
      this.notifySseClients(connectionId, message);
    }
  }

  getAllConnections(): ConnectionInfo[] {
    return Array.from(this.connections.values()).map((conn) => ({
      id: conn.id,
      createdAt: conn.createdAt,
      messageCount: conn.messageHistory.length,
      status: this.getConnectionStatus(conn),
    }));
  }

  private getConnectionStatus(conn: Connection): 'active' | 'closed' {
    const clientOpen = conn.clientWs.readyState === WebSocket.OPEN;
    const targetOpen = conn.targetWs.readyState === WebSocket.OPEN;
    return clientOpen && targetOpen ? 'active' : 'closed';
  }

  getMessageHistory(connectionId: string): Message[] {
    const connection = this.connections.get(connectionId);
    return connection ? connection.messageHistory : [];
  }

  addSseClient(connectionId: string, response: Response): string {
    const clientId = uuidv4();
    this.sseClients.set(clientId, {
      id: clientId,
      connectionId,
      response,
    });
    console.log(`[ConnectionManager] Added SSE client: ${clientId} for connection: ${connectionId}`);
    return clientId;
  }

  removeSseClient(clientId: string): void {
    const client = this.sseClients.get(clientId);
    if (client) {
      try {
        client.response.end();
      } catch (error) {
        // Response may already be closed
      }
      this.sseClients.delete(clientId);
      console.log(`[ConnectionManager] Removed SSE client: ${clientId}`);
    }
  }

  private notifySseClients(connectionId: string, message: Message): void {
    this.sseClients.forEach((client) => {
      if (client.connectionId === connectionId) {
        try {
          const data = JSON.stringify(message);
          client.response.write(`data: ${data}\n\n`);
        } catch (error) {
          console.error(`[ConnectionManager] Error sending to SSE client ${client.id}:`, error);
          this.removeSseClient(client.id);
        }
      }
    });
  }

  cleanupClosedConnections(): void {
    const toRemove: string[] = [];
    this.connections.forEach((conn, id) => {
      if (this.getConnectionStatus(conn) === 'closed') {
        toRemove.push(id);
      }
    });
    toRemove.forEach((id) => this.removeConnection(id));
  }
}

export const connectionManager = new ConnectionManager();
