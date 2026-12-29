import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 4,
    connectionTimeoutMillis: 6000,
    idleTimeoutMillis: 10000,
    allowExitOnIdle: true,
});
export const db = drizzle({ client: pool });
