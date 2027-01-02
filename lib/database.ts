import "server-only";

import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";

// One pool for the whole server. Opening a connection for every request would
// be slow, and Postgres only allows so many.
export const database = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Without this, Vercel can pause the server with connections still open.
attachDatabasePool(database);
