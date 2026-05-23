import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import chatRoutes from "./routes/chatRoutes.js";
import ingestionRoutes from "./routes/ingestionRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";

export function createApp({ geminiClient }) {
  const app = express();

  app.locals.geminiClient = geminiClient;
  app.locals.geminiModel = env.geminiModel;

  app.use(
    cors({
      origin: env.clientOrigin,
    })
  );
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api/chat", chatRoutes);
  app.use("/api/ingestion", ingestionRoutes);
  app.use(errorHandler);

  return app;
}
