import "dotenv/config";
import cors from "cors";
import express from "express";
import { createServer } from "http";
import { Server as SocketIOServer } from "socket.io";

const port = Number(process.env.PORT ?? 3001);
const corsOrigin = process.env.CORS_ORIGIN ?? "http://localhost:3000";

const app = express();
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "api", ts: new Date().toISOString() });
});

const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: { origin: corsOrigin, credentials: true }
});

io.on("connection", (socket) => {
  socket.emit("hello", { ok: true });
});

httpServer.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://localhost:${port}`);
});

