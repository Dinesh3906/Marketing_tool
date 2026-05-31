const http = require("http");

const platforms = ["reddit", "x", "linkedin", "facebook", "medium"];

function post(platform) {
  return new Promise((resolve, reject) => {
    const dest = platform === "reddit" ? "r/startups" : platform + "-page";
    const payload = JSON.stringify({
      platform,
      destination: dest,
      text: "Test " + platform + " post: I am testing a less salesy way to talk about TestProduct.",
      product: "TestProduct",
      source: "GrowthOS Automation Studio",
      createdAt: new Date().toISOString(),
    });

    const req = http.request(
      {
        hostname: "localhost",
        port: 3001,
        path: "/post/" + platform,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer test-token-123",
          "Content-Length": Buffer.byteLength(payload),
        },
      },
      (res) => {
        let body = "";
        res.on("data", (c) => (body += c));
        res.on("end", () => {
          const parsed = JSON.parse(body);
          console.log(
            "[" + platform.toUpperCase() + "] Status: " + res.statusCode +
            " | Success: " + parsed.success +
            " | ID: " + parsed.id
          );
          resolve({ platform, ok: res.statusCode === 200 && parsed.success });
        });
      }
    );
    req.on("error", (e) => {
      console.error("[" + platform.toUpperCase() + "] ERROR: " + e.message);
      reject(e);
    });
    req.write(payload);
    req.end();
  });
}

function preflight() {
  return new Promise((resolve) => {
    const req = http.request(
      { hostname: "localhost", port: 3001, path: "/post/reddit", method: "OPTIONS" },
      (res) => {
        console.log(
          "[CORS] Status: " + res.statusCode +
          " | Allow-Origin: " + res.headers["access-control-allow-origin"] +
          " | Methods: " + res.headers["access-control-allow-methods"]
        );
        resolve(res.statusCode === 204);
      }
    );
    req.end();
  });
}

function noAuth() {
  return new Promise((resolve) => {
    const payload = JSON.stringify({ platform: "reddit", text: "no-auth test" });
    const req = http.request(
      {
        hostname: "localhost", port: 3001, path: "/post/reddit", method: "POST",
        headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload) },
      },
      (res) => {
        let body = "";
        res.on("data", (c) => (body += c));
        res.on("end", () => {
          console.log("[NO-AUTH] Status: " + res.statusCode + " (mock accepts; real API would reject)");
          resolve();
        });
      }
    );
    req.write(payload);
    req.end();
  });
}

(async () => {
  console.log("=== GrowthOS End-to-End Posting Tests ===\n");

  console.log("--- CORS Preflight ---");
  await preflight();

  console.log("\n--- Platform Posts ---");
  const results = [];
  for (const p of platforms) {
    const r = await post(p);
    results.push(r);
  }

  console.log("\n--- No-Auth Edge Case ---");
  await noAuth();

  const passed = results.filter((r) => r.ok).length;
  console.log("\n=== Results: " + passed + "/" + results.length + " platforms posted successfully ===");
  process.exit(passed === results.length ? 0 : 1);
})();
