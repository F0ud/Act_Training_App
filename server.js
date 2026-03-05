const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 4173;
const ROOT = __dirname;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8"
};

const server = http.createServer((req, res) => {
  const cleanPath = (req.url || "/").split("?")[0];
  const routePath = cleanPath === "/" ? "/index.html" : cleanPath;
  const filePath = path.join(ROOT, routePath);

  // Prevent escaping the project directory.
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.setHeader("Content-Type", MIME_TYPES[ext] || "text/plain; charset=utf-8");
    res.writeHead(200);
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`ACT Instructor Studio running at http://localhost:${PORT}`);
});
