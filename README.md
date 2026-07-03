# sse-deno

A minimal Server-Sent Events (SSE) example using Deno's native HTTP server.

## Endpoints

- `GET /` — HTML demo page that consumes the SSE stream via the browser's `EventSource` API.
- `GET /api` — JSON response with a message and the current timestamp.
- `GET /sse` — SSE stream that pushes one event per second.

## Run

Start the development server (watches for changes):

```bash
deno task dev
```

The server listens on <http://localhost:8000>. Open it in your browser and new
messages will appear once per second.

### Try the SSE stream directly

```bash
curl -N http://localhost:8000/sse
```

## Test

```bash
deno test --allow-net
```

## How SSE works

- The response must use the `content-type: text/event-stream` header.
- Each message follows the wire format `data: <payload>\n\n`. The blank line
  (`\n\n`) marks the end of a single event.
- In the browser, `EventSource` handles connecting and automatic reconnection.
- On the server, resources (such as timers) are cleaned up in the stream's
  `cancel()` callback, which fires when the client disconnects.

## Possible extensions

- Named events with `event: <name>\n`.
- Reconnection support using `id:` and the `Last-Event-ID` request header.
- Broadcasting to multiple connected clients.
