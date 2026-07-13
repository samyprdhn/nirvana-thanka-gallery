import dotenv from "dotenv";
import path from "node:path";
import dns from "node:dns";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

try {
  dns.setDefaultResultOrder("ipv4first");
} catch (err) {
  // Ignore on older Node runtimes
}

const { Pool } = pg;

export let pool: InstanceType<typeof Pool> | null = null;
export let db: ReturnType<typeof drizzle<typeof schema>> | null = null;

if (process.env.DATABASE_URL) {
  try {
    pool = new Pool({ connectionString: process.env.DATABASE_URL });
    db = drizzle(pool, { schema });
  } catch (err) {
    console.warn("Could not initialize Drizzle PG connection pool:", err);
  }
} else {
  console.info("DATABASE_URL not set. Running in hybrid/in-memory fallback mode.");
}

export * from "./schema";
