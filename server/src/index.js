import { createApp } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import { GeminiInferenceClient } from "./services/geminiInferenceClient.js";
import { InferenceLogger } from "./services/inferenceLogger.js";

async function bootstrap() {
  await connectDatabase();

  const logger = new InferenceLogger({
    ingestionEndpoint: env.logIngestionEndpoint,
  });

  const geminiClient = new GeminiInferenceClient({
    apiKey: env.geminiApiKey,
    model: env.geminiModel,
    logger,
  });

  const app = createApp({ geminiClient });

  app.listen(env.port, () => {
    console.log(`Server listening on port ${env.port}`);
  });
}

bootstrap().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
