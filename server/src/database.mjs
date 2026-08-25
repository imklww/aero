import pg from "pg";
import dns from "node:dns";

const { Pool } = pg;

// Prefer the broadly reachable address when a database hostname publishes both
// IPv4 and IPv6 but the current network has incomplete IPv6 routing.
dns.setDefaultResultOrder("ipv4first");

export function createDatabase(databaseUrl) {
  const pool = new Pool({
    connectionString: databaseUrl,
    max: 10,
    idleTimeoutMillis: 30_000,
    // Serverless PostgreSQL can need several seconds to wake from idle.
    connectionTimeoutMillis: 20_000
  });

  pool.on("error", (error) => {
    console.error("Unexpected PostgreSQL pool error", error);
  });

  return {
    query(text, values) {
      return pool.query(text, values);
    },

    async transaction(work) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const result = await work(client);
        await client.query("COMMIT");
        return result;
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally {
        client.release();
      }
    },

    close() {
      return pool.end();
    }
  };
}
