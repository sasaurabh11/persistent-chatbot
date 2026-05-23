import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGODB_URI || "mongodb://localhost:27017/ollive-inference",
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-1.5-flash",
  logIngestionEndpoint:
    process.env.LOG_INGESTION_ENDPOINT || "http://localhost:4000/api/ingestion/inference",
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
};
