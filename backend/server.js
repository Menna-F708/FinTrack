"use strict";
const http = require("http");
const handler = require("./src/handler");

const PORT = Number(process.env.PORT) || 3200;

http.createServer(handler).listen(PORT, () => {
  console.log(`FinTrack API running on http://localhost:${PORT}`);
  console.log(`Try: http://localhost:${PORT}/mydata`);
  console.log(`Storage: ${require("./src/store")().name}`);
});
