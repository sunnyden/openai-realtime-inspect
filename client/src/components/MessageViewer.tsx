import React, { useEffect, useRef } from 'react';
import {
  Paper,
  Typography,
  Box,
  Chip,
  Card,
  CardContent,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  ArrowUpward,
  ArrowDownward,
  ContentCopy,
} from '@mui/icons-material';
import { Message } from '../types';

interface MessageViewerProps {
  connectionId: string | null;
}

export const MessageViewer: React.FC<MessageViewerProps> = ({ connectionId }) => {
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [isConnected, setIsConnected] = React.useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!connectionId) {
      setMessages([]);
      setIsConnected(false);
      return;
    }

    // Close existing connection
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    // Fetch message history first
    fetch(`/api/connections/${connectionId}/messages`)
      .then((res) => res.json())
      .then((data) => {
        setMessages(data.messages || []);
      })
      .catch((err) => {
        console.error('Error fetching messages:', err);
      });

    // Connect to SSE stream
    const eventSource = new EventSource(`/api/connections/${connectionId}/stream`);
    eventSourceRef.current = eventSource;

    eventSource.addEventListener('connected', () => {
      setIsConnected(true);
    });

    eventSource.onmessage = (event) => {
      try {
        const message: Message = JSON.parse(event.data);
        setMessages((prev) => [...prev, message]);
      } catch (err) {
        console.error('Error parsing message:', err);
      }
    };

    eventSource.onerror = (err) => {
      console.error('SSE error:', err);
      setIsConnected(false);
      eventSource.close();
    };

    return () => {
      eventSource.close();
      setIsConnected(false);
    };
  }, [connectionId]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const formatData = (message: Message): string => {
    if (message.type === 'binary') {
      return `[Binary data - Base64: ${message.data.substring(0, 100)}${message.data.length > 100 ? '...' : ''}]`;
    }
    
    // Try to parse and format JSON
    try {
      const parsed = JSON.parse(message.data);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return message.data;
    }
  };

  if (!connectionId) {
    return (
      <Paper elevation={3} sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Typography variant="body1" color="text.secondary">
          Select a connection to view messages
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper elevation={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6">Messages</Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Chip
              label={isConnected ? 'Live' : 'Disconnected'}
              size="small"
              color={isConnected ? 'success' : 'default'}
            />
            <Typography variant="caption" color="text.secondary">
              {messages.length} message{messages.length !== 1 ? 's' : ''}
            </Typography>
          </Box>
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
          Connection: {connectionId}
        </Typography>
      </Box>
      
      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        {messages.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mt: 4 }}>
            No messages yet
          </Typography>
        ) : (
          messages.map((message) => (
            <Card
              key={message.id}
              sx={{
                mb: 2,
                backgroundColor: message.direction === 'client-to-server' ? '#e3f2fd' : '#f3e5f5',
              }}
            >
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {message.direction === 'client-to-server' ? (
                      <>
                        <ArrowUpward fontSize="small" color="primary" />
                        <Typography variant="subtitle2" color="primary">
                          Client → Server
                        </Typography>
                      </>
                    ) : (
                      <>
                        <ArrowDownward fontSize="small" color="secondary" />
                        <Typography variant="subtitle2" color="secondary">
                          Server → Client
                        </Typography>
                      </>
                    )}
                    <Chip label={message.type} size="small" />
                  </Box>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Tooltip title="Copy to clipboard">
                      <IconButton size="small" onClick={() => copyToClipboard(message.data)}>
                        <ContentCopy fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                  {new Date(message.timestamp).toLocaleTimeString()}
                </Typography>
                <Box
                  sx={{
                    fontFamily: 'monospace',
                    fontSize: '0.875rem',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-all',
                    backgroundColor: 'rgba(0, 0, 0, 0.05)',
                    p: 1,
                    borderRadius: 1,
                    maxHeight: 300,
                    overflow: 'auto',
                  }}
                >
                  {formatData(message)}
                </Box>
              </CardContent>
            </Card>
          ))
        )}
        <div ref={messagesEndRef} />
      </Box>
    </Paper>
  );
};
