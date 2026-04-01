/**
 * Fastify App Setup with better logging & response handling
 */
import Fastify from "fastify";
import dotenv from "dotenv";
import chatController from "./controllers/chat.controller";

dotenv.config();

// ✅ Better logger config (like production)
const app = Fastify({
  logger: {
    level: "info",
    transport: {
      target: "pino-pretty", // readable logs
      options: {
        translateTime: "HH:MM:ss Z",
        ignore: "pid,hostname",
        colorize: true,
      },
    },
  },
});

// ✅ Global response formatter (like res.json)
app.addHook("onSend", async (request, reply, payload) => {
  try {
    const data = typeof payload === "string" ? JSON.parse(payload) : payload;

    return JSON.stringify({
      success: true,
      data,
    });
  } catch {
    return payload;
  }
});

// ✅ Global error handler (like Express middleware)
app.setErrorHandler((error:any, request, reply) => {
  request.log.error(error);

  reply.status(error.statusCode || 500).send({
    success: false,
    error: error.message || "Internal Server Error",
  });
});

// ✅ Routes
app.get("/", async () => {
  return { message: "TS + Fastify 🚀" };
});

app.post("/chat", chatController.postChat);

export default app;