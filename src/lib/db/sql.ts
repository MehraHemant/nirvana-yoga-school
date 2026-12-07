import type {
  Pool,
  PoolConnection,
  ResultSetHeader,
  RowDataPacket,
} from "mysql2/promise";
import { getPool } from "./pool";

export type SqlConn = Pool | PoolConnection;

/** A result row: column name → value. */
export type QueryResultRow = Record<string, unknown>;

export type ExecuteResult = {
  affectedRows: number;
};

/**
 * Normalizes SQL and bind values for mysql2.
 *
 * - `$1`, `$2` markers (Postgres style) become `?`, with values reordered
 *   to match, so `$1` may appear more than once.
 * - Plain objects are stored as JSON text. Arrays are left as arrays: mysql2
 *   expands them into a list, so `IN (?)` takes an array.
 *
 * @param statement - SQL using `?` or `$n` markers
 * @param params - Bound values
 */
export function prepareSql(
  statement: string,
  params: unknown[],
): { sql: string; values: unknown[] } {
  let sql = statement;
  let values = params;
  if (/\$\d+/.test(statement)) {
    values = [];
    sql = statement.replace(/\$(\d+)/g, (_, n: string) => {
      values.push(params[Number(n) - 1]);
      return "?";
    });
  }
  return {
    sql,
    values: values.map((value) =>
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      !(value instanceof Date) &&
      !Buffer.isBuffer(value)
        ? JSON.stringify(value)
        : value === undefined
          ? null
          : value,
    ),
  };
}

/**
 * Runs a SELECT and returns all rows.
 *
 * @param sql - Parameterized SQL
 * @param params - Bound values
 * @param conn - Optional connection (for transactions)
 */
export async function queryRows<T extends QueryResultRow>(
  sql: string,
  params: unknown[] = [],
  conn: SqlConn = getPool(),
): Promise<T[]> {
  const prepared = prepareSql(sql, params);
  const [rows] = await conn.query<RowDataPacket[]>(
    prepared.sql,
    prepared.values,
  );
  return (Array.isArray(rows) ? rows : []) as unknown as T[];
}

/**
 * Runs a SELECT and returns the first row or null.
 *
 * @param sql - Parameterized SQL
 * @param params - Bound values
 * @param conn - Optional connection
 */
export async function queryOne<T extends QueryResultRow>(
  sql: string,
  params: unknown[] = [],
  conn: SqlConn = getPool(),
): Promise<T | null> {
  const rows = await queryRows<T>(sql, params, conn);
  return rows[0] ?? null;
}

/**
 * Runs INSERT/UPDATE/DELETE and returns the affected row count.
 *
 * @param sql - Parameterized SQL
 * @param params - Bound values
 * @param conn - Optional connection
 */
export async function execute(
  sql: string,
  params: unknown[] = [],
  conn: SqlConn = getPool(),
): Promise<ExecuteResult> {
  const prepared = prepareSql(sql, params);
  const [result] = await conn.query<ResultSetHeader>(
    prepared.sql,
    prepared.values,
  );
  return { affectedRows: result?.affectedRows ?? 0 };
}

/**
 * Runs work inside a MySQL transaction on one pooled connection.
 *
 * @param fn - Callback receiving the transaction connection
 */
export async function withTransaction<T>(
  fn: (conn: PoolConnection) => Promise<T>,
): Promise<T> {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback().catch(() => undefined);
    throw error;
  } finally {
    conn.release();
  }
}
