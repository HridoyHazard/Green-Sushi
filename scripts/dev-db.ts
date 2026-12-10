import { mkdirSync } from "node:fs";
import path from "node:path";
import { MongoMemoryServer } from "mongodb-memory-server";

async function main() {
  const dbPath = path.join(process.cwd(), ".mongo-data");
  mkdirSync(dbPath, { recursive: true });

  const server = await MongoMemoryServer.create({
    instance: {
      port: 27017,
      dbPath,
      launchTimeout: 60_000,
    },
  });

  console.log(`Local MongoDB running at ${server.getUri("green-sushi")}`);
  console.log("Leave this terminal open. Stop with Ctrl+C.");

  const stop = async () => {
    console.log("\nStopping local MongoDB...");
    await server.stop();
    process.exit(0);
  };

  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
}

main().catch((error) => {
  console.error("Could not start local MongoDB:", error);
  process.exit(1);
});
