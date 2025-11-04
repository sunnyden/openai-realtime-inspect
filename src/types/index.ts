import { WebSocket } from 'ws';

export interface Connection {
  id: string;
  clientWs: WebSocket;
  targetWs: WebSocket;
  createdAt: Date;
  messageHistory: Message[];
}

export interface Message {
  id: string;
  connectionId: string;
  direction: 'client-to-server' | 'server-to-client';
  data: string;
  timestamp: Date;
  type: 'text' | 'binary';
}

export interface ConnectionInfo {
  id: string;
  createdAt: Date;
  messageCount: number;
  status: 'active' | 'closed';
}

export interface SSEClient {
  id: string;
  connectionId: string;
  response: any;
}
