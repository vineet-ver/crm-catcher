import { createServer } from "node:http";
import next from "next";
import { Server as SocketIOServer } from "socket.io";

const dev = process.env.NODE_ENV !== "production";
const hostname = "0.0.0.0";
const port = Number(process.env.PORT || 3000);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    const httpServer = createServer((request, response) => {
      handle(request, response);
    });

    const io = new SocketIOServer(httpServer, {
      path: "/socket.io",
      cors: {
        origin: "*",
        methods: ["GET", "POST"],
      },
    });

    globalThis.io = io;

    io.on("connection", (socket) => {
      socket.on("dashboard:subscribe", () => {
        socket.join("dashboard");
      });

      socket.on("dashboard:unsubscribe", () => {
        socket.leave("dashboard");
      });
    });

    httpServer.listen(port, hostname, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start custom Next.js server", error);
    process.exit(1);
  });