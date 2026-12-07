import mysql, { type Pool, type PoolOptions } from "mysql2/promise";

const globalForPool = globalThis as unknown as {
  mysqlPool?: Pool;
};

/**
 * Session settings applied to every pooled connection.
 *
 * - `ANSI_QUOTES`: `"column"` is an identifier, as in the SQL the app writes.
 * - `PIPES_AS_CONCAT`: `a || b` concatenates strings.
 * - `time_zone`: timestamps are stored and compared in UTC.
 */
const SESSION_SETUP = [
  "SET SESSION sql_mode = CONCAT(@@SESSION.sql_mode, ',ANSI_QUOTES,PIPES_AS_CONCAT')",
  "SET SESSION time_zone = '+00:00'",
];

/**
 * Whether the MySQL database is configured via `MYSQL_URL`.
 *
 * @returns True when `MYSQL_URL` is set
 */
export function isDbEnabled(): boolean {
  return Boolean(process.env.MYSQL_URL?.trim());
}

/**
 * Pool options from `MYSQL_URL` (`mysql://user:pass@host:3306/db`).
 * Special characters in the password must be percent-encoded.
 *
 * Hostinger caps each database user at 50 open connections. Every Vercel
 * function instance has its own pool, so each pool stays small
 * (`MYSQL_POOL_SIZE`, default 3) and idle connections close quickly.
 *
 * @param connectionString - MySQL connection URL
 */
function poolOptions(connectionString: string): PoolOptions {
  const url = new URL(connectionString);
  const sslMode = (process.env.MYSQL_SSL ?? "require").toLowerCase();
  return {
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.replace(/^\//, "")),
    charset: "utf8mb4",
    timezone: "Z",
    supportBigNumbers: true,
    connectionLimit: Number(process.env.MYSQL_POOL_SIZE ?? 3),
    maxIdle: 1,
    idleTimeout: 30_000,
    enableKeepAlive: true,
    connectTimeout: 15_000,
    ssl: sslMode === "disable" ? undefined : { rejectUnauthorized: true },
  };
}

/**
 * Shared MySQL pool (singleton per server instance; survives HMR in dev).
 *
 * @returns Connection pool
 */
export function getPool(): Pool {
  const connectionString = process.env.MYSQL_URL?.trim();
  if (!connectionString) {
    throw new Error("MYSQL_URL is not set");
  }
  if (!globalForPool.mysqlPool) {
    const pool = mysql.createPool(poolOptions(connectionString));
    pool.pool.on("connection", (conn) => {
      for (const statement of SESSION_SETUP) conn.query(statement);
    });
    globalForPool.mysqlPool = pool;
  }
  return globalForPool.mysqlPool;
}

/**
 * Closes the shared pool (CLI scripts call this before exiting).
 */
export async function closePool(): Promise<void> {
  if (globalForPool.mysqlPool) {
    await globalForPool.mysqlPool.end();
    globalForPool.mysqlPool = undefined;
  }
}

const CONNECTION_ERROR_CODES = new Set([
  "ECONNREFUSED",
  "ENOTFOUND",
  "ETIMEDOUT",
  "ECONNRESET",
  "EAI_AGAIN",
  "PROTOCOL_CONNECTION_LOST",
  "ER_ACCESS_DENIED_ERROR",
  "ER_BAD_DB_ERROR",
  "ER_NO_SUCH_TABLE",
  "ER_BAD_FIELD_ERROR",
  "ER_CON_COUNT_ERROR",
  "ER_TOO_MANY_USER_CONNECTIONS",
  "ER_USER_LIMIT_REACHED",
]);

/**
 * True when a caught error is a connection / missing-table failure.
 *
 * @param error - Caught repository error
 */
export function isDbConnectionError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const msg = error.message.toLowerCase();
  const code = (error as Error & { code?: string }).code ?? "";
  return (
    CONNECTION_ERROR_CODES.has(code) ||
    msg.includes("connection") ||
    msg.includes("econnrefused") ||
    msg.includes("database") ||
    msg.includes("doesn't exist") ||
    msg.includes("does not exist") ||
    msg.includes("unknown column")
  );
}

/**
 * Whether content-type tables are expected to exist (DB configured).
 */
export function isContentTypesSchemaReady(): boolean {
  return isDbEnabled();
}

/**
 * Whether content-item tables are expected to exist (DB configured).
 */
export function isContentItemsSchemaReady(): boolean {
  return isDbEnabled();
}
