import React from 'react';
import {
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
  Typography,
  Chip,
  Box,
} from '@mui/material';
import { ConnectionInfo } from '../types';

interface ConnectionListProps {
  connections: ConnectionInfo[];
  selectedConnectionId: string | null;
  onSelectConnection: (id: string) => void;
}

export const ConnectionList: React.FC<ConnectionListProps> = ({
  connections,
  selectedConnectionId,
  onSelectConnection,
}) => {
  return (
    <Paper elevation={3} sx={{ height: '100%', overflow: 'auto' }}>
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6">Active Connections</Typography>
        <Typography variant="caption" color="text.secondary">
          {connections.length} connection{connections.length !== 1 ? 's' : ''}
        </Typography>
      </Box>
      <List>
        {connections.length === 0 ? (
          <ListItem>
            <ListItemText
              primary="No active connections"
              secondary="Connections will appear here when clients connect"
            />
          </ListItem>
        ) : (
          connections.map((conn) => (
            <ListItem key={conn.id} disablePadding>
              <ListItemButton
                selected={selectedConnectionId === conn.id}
                onClick={() => onSelectConnection(conn.id)}
              >
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                        {conn.id.substring(0, 8)}...
                      </Typography>
                      <Chip
                        label={conn.status}
                        size="small"
                        color={conn.status === 'active' ? 'success' : 'default'}
                      />
                    </Box>
                  }
                  secondary={
                    <Typography variant="caption" color="text.secondary">
                      {new Date(conn.createdAt).toLocaleString()} • {conn.messageCount} messages
                    </Typography>
                  }
                />
              </ListItemButton>
            </ListItem>
          ))
        )}
      </List>
    </Paper>
  );
};
