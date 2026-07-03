// Log a single line with a timestamp prefix.
function log(message: string): void {
  console.log(`[${new Date().toISOString()}] ${message}`);
}

export function handler(req: Request): Response {
  const url = new URL(req.url);

  // Access log for every incoming request.
  log(`${req.method} ${url.pathname}`);

  if (url.pathname === "/api") {
    return Response.json({
      message: "Hello, world!",
      time: new Date().toISOString(),
    });
  }

  // Server-Sent Events endpoint: pushes one event every second.
  if (url.pathname === "/sse") {
    let timer: ReturnType<typeof setInterval>;

    const body = new ReadableStream({
      start(controller) {
        const encoder = new TextEncoder();
        let count = 0;

        log("SSE client connected");

        // Emit a new event once per second.
        timer = setInterval(() => {
          count++;
          const data = JSON.stringify({
            count,
            time: new Date().toISOString(),
          });
          // SSE wire format: each message is "data: <payload>\n\n".
          // The blank line (\n\n) marks the end of one event.
          controller.enqueue(encoder.encode(`data: ${data}\n\n`));
          log(`SSE event sent: ${data}`);
        }, 1000);
      },
      // Called when the client disconnects; stop the timer so it
      // does not keep running and leak resources.
      cancel() {
        clearInterval(timer);
        log("SSE client disconnected");
      },
    });

    return new Response(body, {
      headers: {
        "content-type": "text/event-stream",
        "cache-control": "no-cache",
        connection: "keep-alive",
      },
    });
  }

  return new Response(HTML, {
    headers: { "content-type": "text/html" },
  });
}

// Demo page that consumes the SSE stream via the browser's EventSource API.
const HTML = `<h1>Welcome to Deno!</h1>
<ul id="log"></ul>
<script>
  const es = new EventSource("/sse");
  es.onmessage = (e) => {
    const data = JSON.parse(e.data);
    const li = document.createElement("li");
    li.textContent = "#" + data.count + " - " + data.time;
    document.getElementById("log").prepend(li);
  };
  es.onerror = (e) => console.error("SSE error", e);
</script>`;

if (import.meta.main) {
  Deno.serve(handler);
}
