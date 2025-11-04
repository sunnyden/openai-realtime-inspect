---
applyTo: '**'
---


# Objective
* Create a websocket inspection tool for monitoring websocket communication between client and another server.
* The client will point their FQDN to this inspection endpoint, where this server will forward the traffic to the actual server.
* The inspection tool will also provide a API (SSE) to stream live communication between client and server to browser for realtime monitoring.

# Requirements
* Create a websocket + REST server using nodejs.
* The server captures all websocket requests from client and forwards them to the actual server.
* The actual server URL is configurable via environment variable.
* The server captures all websocket responses from actual server and forwards them back to client.
* The server will name each connection with a GUID, and store it in memory.
* The server will provide a REST API listing all active connections with their GUIDs.
* User may start monitoring the connection via a SSE endpoint using the connection GUID, the server will then stream all websocket messages (both requests and responses) to the SSE endpoint.
* The server should handle multiple concurrent websocket connections and SSE monitoring sessions.
* The server should handle error scenarios gracefully, such as connection failures to the actual server.

* Create a frontend that helps user to:
    * View all active websocket connections.
    * Select a connection to monitor.
    * View live websocket messages.


# Technical Specifications
* The server and frontend will be deployed to Azure Web App.
* User node js to build the backend and serve the frontend.
* Frontend please use react+vue+mui.
* All file should be written in typescript.
* Ensure proper types are defined, avoid using `any` type unless absolutely necessary.

# Other Preferences
* Prefer to use command line tools for project creation, dependency query and management.
* Build extensible and maintainable code structure.