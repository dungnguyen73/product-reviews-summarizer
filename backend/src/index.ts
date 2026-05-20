import "dotenv/config";
import { env } from "./config/env";
import { app } from "./app";
import { seedDatabase } from "./lib/seed";

async function startServer() {
  // Run auto-seeding
  await seedDatabase();

  app.listen(env.PORT, () => {
    console.log(`Server listening on http://localhost:${env.PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
});

