// src/db/sqlite.ts
import * as SQLite from "expo-sqlite";
import { schema } from "./schema";

let _db: SQLite.SQLiteDatabase | null = null;
let _initialized = false;

/**
 * Abre la base de datos en modo síncrono (expo-sqlite >= SDK 50)
 */
export function getDb() {
  if (!_db) {
    _db = SQLite.openDatabaseSync("hse.db");
  }
  return _db;
}

/**
 * Aplica las migraciones definidas en schema.ts
 * Esto corre una sola vez al inicio de la app.
 */
export async function initDb() {
  if (_initialized) return;

  const db = getDb();

  try {
    // Divide statements por ";"
    const statements = schema
      .split(";")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (const stmt of statements) {
      await db.execAsync(stmt + ";");
    }

    console.log("🟢 SQLite ready");
    _initialized = true;

  } catch (err) {
    console.error("🔥 Error inicializando SQLite:", err);
    throw err;
  }
}

/**
 * Helper para ejecutar transacciones de forma segura
 */
export async function runTransaction(callback: (db: SQLite.SQLiteDatabase) => Promise<void>) {
  const db = getDb();

  try {
    await db.execAsync("BEGIN TRANSACTION;");
    await callback(db);
    await db.execAsync("COMMIT;");
  } catch (e) {
    await db.execAsync("ROLLBACK;");
    console.error("🔥 Error en transacción SQLite:", e);
    throw e;
  }
}
