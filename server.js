// KinoRoom server: serves index.html + a tiny WebSocket relay so friends on ANY device can join a room.
// Video/voice/faces still travel peer-to-peer (WebRTC); this only relays the small handshake & sync messages.
const http = require("http");
const fs = require("fs");
const path = require("path");
const { WebSocketServer } = require("ws");

const PORT = process.env.PORT || 8787;
const ROOT = __dirname;
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".mp4": "video/mp4", ".webm": "video/webm", ".svg": "image/svg+xml" };

const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || "/").split("?")[0]);
  let file = url === "/" ? "index.html" : url.replace(/^\/+/, "");
  const full = path.normalize(path.join(ROOT, "public", file));
  const okPath = full.startsWith(path.join(ROOT, "public")) && fs.existsSync(full) && fs.statSync(full).isFile();
  const target = okPath ? full : path.join(ROOT, "index.html");
  const type = MIME[path.extname(target)] || "application/octet-stream";
  const size = fs.statSync(target).size;
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
  if (range && (range[1] || range[2])) { // HTTP Range so <video> can seek
    let start = range[1] ? parseInt(range[1], 10) : size - parseInt(range[2], 10);
    let end = range[1] && range[2] ? parseInt(range[2], 10) : size - 1;
    end = Math.min(end, size - 1);
    if (start > end || start < 0) { res.writeHead(416, { "Content-Range": `bytes */${size}` }); return res.end(); }
    res.writeHead(206, { "Content-Type": type, "Accept-Ranges": "bytes", "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": end - start + 1 });
    return fs.createReadStream(target, { start, end }).pipe(res);
  }
  res.writeHead(200, { "Content-Type": type, "Accept-Ranges": "bytes", "Content-Length": size });
  fs.createReadStream(target).pipe(res);
});

const wss = new WebSocketServer({ server });
const rooms = new Map(); // room name -> Set<ws>

wss.on("connection", (ws) => {
  ws.isAlive = true;
  ws.on("pong", () => (ws.isAlive = true));
  ws.on("message", (raw) => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (m && m.type === "join" && typeof m.room === "string" && /^kino-KINO-\d{3}-[A-Z]{2}$/.test(m.room)) {
      ws.room = m.room;
      if (!rooms.has(m.room)) rooms.set(m.room, new Set());
      rooms.get(m.room).add(ws);
      return;
    }
    if (!ws.room) return;
    for (const peer of rooms.get(ws.room) || []) if (peer !== ws && peer.readyState === 1) peer.send(raw.toString());
  });
  ws.on("close", () => {
    const r = rooms.get(ws.room);
    if (r) { r.delete(ws); if (!r.size) rooms.delete(ws.room); }
  });
});

// keep connections alive behind proxies / tunnels
setInterval(() => wss.clients.forEach((ws) => { if (!ws.isAlive) return ws.terminate(); ws.isAlive = false; ws.ping(); }), 25000);

server.listen(PORT, () => console.log(`KinoRoom → http://localhost:${PORT}`));
