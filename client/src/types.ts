export interface ConnectionInfo {
  id: string;
  createdAt: string;
  messageCount: number;
  status: 'active' | 'closed';
}

export interface Message {
  id: string;
  connectionId: string;
  direction: 'client-to-server' | 'server-to-client';
  data: string;
  timestamp: string;
  type: 'text' | 'binary';
}
