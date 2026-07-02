import { createApp } from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { processRecurringExpenses } from "./services/recurringService.js";
import pino from "pino";

const logger = pino({ level: "info" });

async function startServer() {
  await connectDatabase();
  logger.info("Connected to MongoDB");

  const processed = await processRecurringExpenses();
  if (processed > 0) {
    logger.info({ count: processed }, "Processed recurring expenses on startup");
  }

  setInterval(async () => {
    try {
      const count = await processRecurringExpenses();
      if (count > 0) {
        logger.info({ count }, "Processed recurring expenses");
      }
    } catch (error) {
      logger.error({ error: error.message }, "Failed to process recurring expenses");
    }
  }, 60 * 60 * 1000);

  const app = createApp();

  app.listen(env.port, () => {
    logger.info({ port: env.port }, "Backend server started");
  });
}

startServer().catch((error) => {
  logger.error({ error: error.message }, "Failed to start backend server");
  process.exit(1);
});
