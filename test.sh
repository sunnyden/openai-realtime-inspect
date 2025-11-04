#!/bin/bash

# Test WebSocket Inspector
# This script tests the WebSocket proxy functionality

echo "=== WebSocket Inspector Test ==="
echo ""

# Check if server is running
echo "Checking if server is running..."
if ! curl -s http://localhost:3000/api/connections > /dev/null; then
    echo "❌ Server is not running. Please start it with: npm run dev:server"
    exit 1
fi

echo "✅ Server is running"
echo ""

# Check connections endpoint
echo "Testing /api/connections endpoint..."
CONNECTIONS=$(curl -s http://localhost:3000/api/connections)
echo "Response: $CONNECTIONS"
echo ""

# Check if frontend is built
echo "Checking if frontend is built..."
if [ -f "public/index.html" ]; then
    echo "✅ Frontend is built"
else
    echo "⚠️  Frontend not built. Run: npm run build:client"
fi
echo ""

echo "=== Test Complete ==="
echo ""
echo "To test the WebSocket proxy:"
echo "1. Open http://localhost:3000 in your browser"
echo "2. Connect a WebSocket client to ws://localhost:3000/ws"
echo "3. Watch the messages appear in the web interface"
