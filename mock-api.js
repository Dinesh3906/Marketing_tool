/**
 * Mock API server for testing GrowthOS Automation Studio posting.
 * Listens on port 3001 and accepts POST requests to any path.
 * Returns CORS headers so the browser frontend can call it.
 */
const http = require("http");

const PORT = 3001;
let requestCount = 0;

const server = http.createServer((req, res) => {
  // CORS headers for the frontend
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      requestCount++;
      const timestamp = new Date().toISOString();
      console.log(`\n--- Request #${requestCount} [${timestamp}] ---`);
      console.log(`Path: ${req.url}`);
      console.log(`Authorization: ${req.headers.authorization || "(none)"}`);
      try {
        const parsed = JSON.parse(body);
        console.log(`Platform: ${parsed.platform}`);
        console.log(`Destination: ${parsed.destination}`);
        console.log(`Product: ${parsed.product}`);
        console.log(`Text preview: ${parsed.text?.substring(0, 120)}...`);
        console.log(`Source: ${parsed.source}`);
      } catch {
        console.log(`Raw body: ${body.substring(0, 200)}`);
      }

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({
        success: true,
        id: `mock-${requestCount}`,
        message: `Post received for ${req.url}`,
        timestamp,
      }));
    });
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not found" }));
});

server.listen(PORT, () => {
  console.log(`\n=== Mock API Server running on http://localhost:${PORT} ===`);
  console.log("Configure connectors in the UI with:");
  console.log(`  Endpoint: http://localhost:${PORT}/post/reddit`);
  console.log(`  Token:    test-token-123`);
  console.log(`  (use any path for each platform, e.g. /post/x, /post/linkedin)\n`);
  console.log("Waiting for POST requests...\n");
});
