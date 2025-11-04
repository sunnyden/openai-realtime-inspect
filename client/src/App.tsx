import React, { useEffect, useState } from 'react';
import { Container, AppBar, Toolbar, Typography, Box, CssBaseline } from '@mui/material';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { ConnectionList } from './components/ConnectionList';
import { MessageViewer } from './components/MessageViewer';
import { ConnectionInfo } from './types';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#9c27b0',
    },
  },
});

const App: React.FC = () => {
  const [connections, setConnections] = useState<ConnectionInfo[]>([]);
  const [selectedConnectionId, setSelectedConnectionId] = useState<string | null>(null);

  useEffect(() => {
    // Fetch connections initially
    fetchConnections();

    // Poll for new connections every 2 seconds
    const interval = setInterval(fetchConnections, 2000);

    return () => clearInterval(interval);
  }, []);

  const fetchConnections = async () => {
    try {
      const response = await fetch('/api/connections');
      const data = await response.json();
      setConnections(data.connections || []);
      
      // If selected connection is no longer in the list, deselect it
      if (selectedConnectionId) {
        const stillExists = data.connections.some((c: ConnectionInfo) => c.id === selectedConnectionId);
        if (!stillExists) {
          setSelectedConnectionId(null);
        }
      }
    } catch (error) {
      console.error('Error fetching connections:', error);
    }
  };

  const handleSelectConnection = (id: string) => {
    setSelectedConnectionId(id);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6" component="div">
              WebSocket Inspector
            </Typography>
          </Toolbar>
        </AppBar>
        
        <Container maxWidth={false} sx={{ flex: 1, py: 3, height: 'calc(100vh - 64px)' }}>
          <Box sx={{ display: 'flex', gap: 2, height: '100%' }}>
            <Box sx={{ width: '33%', height: '100%' }}>
              <ConnectionList
                connections={connections}
                selectedConnectionId={selectedConnectionId}
                onSelectConnection={handleSelectConnection}
              />
            </Box>
            <Box sx={{ width: '67%', height: '100%' }}>
              <MessageViewer connectionId={selectedConnectionId} />
            </Box>
          </Box>
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default App;
