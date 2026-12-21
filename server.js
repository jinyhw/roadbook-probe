// Minimal probe page for connectivity verification.
// One input + one save button; writes to a local JSON file; read back on load.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const DATA = path.join(__dirname, "probe-data.json");
const PORT = process.env.PORT || 8973;

function readData() {
  try {
    return JSON.parse(fs.readFileSync(DATA, "utf8"));
  } catch {
    return [];
  }
}

function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const server = http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/save") {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const params = new URLSearchParams(body);
      const value = (params.get("value") || "").slice(0, 500);
      const items = readData();
      items.push({ value, at: new Date().toISOString() });
      fs.writeFileSync(DATA, JSON.stringify(items, null, 2));
      res.writeHead(303, { Location: "/" });
      res.end();
    });
    return;
  }
  if (req.method === "GET" && req.url === "/") {
    const items = readData();
    const list = items.map((i) => `<li>${esc(i.value)}</li>`).join("");
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(`<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Probe</title></head>
<body>
<h1>Probe</h1>
<form method="post" action="/save">
<input type="text" name="value" placeholder="Type something">
<button type="submit">Save</button>
</form>
<h2>Saved</h2>
<ul>${list}</ul>
</body>
</html>`);
    return;
  }
  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not found");
});

server.listen(PORT, () => {
  console.log(`probe listening on ${PORT}`);
});
