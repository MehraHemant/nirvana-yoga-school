/**
 * Parses a Postgres JSONB column value into a JS value.
 *
 * @param value - Driver string, object, Buffer, or null
 * @param fallback - Value when null/invalid
 * @returns Parsed JSON or fallback
 */
export function parseJson<T>(value: unknown, fallback: T): T {
  if (value == null) return fallback;
  if (typeof value === "object") return value as T;
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  if (Buffer.isBuffer(value)) {
    try {
      return JSON.parse(value.toString("utf8")) as T;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

/**
 * Serializes a value for a Postgres JSONB column.
 *
 * @param value - JS value to store
 * @returns JSON string
 */
export function stringifyJson(value: unknown): string {
  return JSON.stringify(value ?? null);
}

/**
 * Reads a boolean column from a raw SQL row. MySQL returns `TINYINT(1)`
 * as 1/0; older rows or drivers may give `true`/`"true"`/`"1"`.
 *
 * @param value - Raw column value
 * @returns True for 1, true, "1", "true"
 */
export function sqlBool(value: unknown): boolean {
  return value === true || value === 1 || value === "1" || value === "true";
}
