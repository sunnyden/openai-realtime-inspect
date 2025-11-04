import WebSocket from 'ws';

// Example WebSocket test client
// This demonstrates how to connect to the WebSocket inspector

const PROXY_URL = process.env.PROXY_URL || 'ws://localhost:3000/ws';

console.log(`Connecting to WebSocket proxy: ${PROXY_URL}`);

const ws = new WebSocket(PROXY_URL);

ws.on('open', () => {
  console.log('✅ Connected to proxy');
  
  // Send test messages
  setTimeout(() => {
    console.log('📤 Sending message 1...');
    ws.send(JSON.stringify({ type: 'test', message: 'Hello from test client!', timestamp: new Date().toISOString() }));
  }, 1000);
  
  setTimeout(() => {
    console.log('📤 Sending message 2...');
    ws.send(JSON.stringify({ type: 'ping', data: { id: 1 } }));
  }, 2000);
  
  setTimeout(() => {
    console.log('📤 Sending message 3...');
    ws.send(JSON.stringify({ type: 'data', payload: 'Some test data', count: 42 }));
  }, 3000);
});

ws.on('message', (data: Buffer) => {
  console.log('📥 Received from server:', data.toString());
});

ws.on('error', (error) => {
  console.error('❌ WebSocket error:', error.message);
});

ws.on('close', (code, reason) => {
  console.log(`🔌 Connection closed: ${code} ${reason}`);
  process.exit(0);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Closing connection...');
  ws.close();
});

// Auto-close after 10 seconds
setTimeout(() => {
  console.log('\n⏰ Test complete, closing connection...');
  ws.close();
}, 10000);
