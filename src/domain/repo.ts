import { randomUUID } from "expo-crypto";
import { getDb, runTransaction } from "../db/sqlite";
import { getDeviceId } from "../storage/kv";
import { Observation, OutboxOp } from "./models";

/* ----------------------------------------------------
    Helpers
---------------------------------------------------- */

function rowToObservation(row: any): Observation {
  return {
    id: row.id,
    title: row.title,
    severity: row.severity,
    description: row.description ?? "",
    photoUri: row.photoUri,
    location_lat: row.location_lat,
    location_lon: row.location_lon,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    deviceId: row.deviceId,
    version: row.version,
    deleted: row.deleted === 1,
  };
}

/* ----------------------------------------------------
    GET ALL
---------------------------------------------------- */

export async function getAllObservations(): Promise<Observation[]> {
  const db = getDb();
  const rows = await db.getAllAsync(
    `SELECT * FROM observations WHERE deleted = 0 ORDER BY updatedAt DESC`
  );
  return rows.map(rowToObservation);
}

/* ----------------------------------------------------
    GET ONE
---------------------------------------------------- */

export async function getObservation(id: string): Promise<Observation | null> {
  const db = getDb();
  const row = await db.getFirstAsync(
    `SELECT * FROM observations WHERE id = ?`,
    [id]
  );
  return row ? rowToObservation(row) : null;
}

/* ----------------------------------------------------
    UPSERT (INSERT / UPDATE)
---------------------------------------------------- */

export async function upsertObservation(
  input: Partial<Observation>,
  localOnly: boolean = false 
) {
  const deviceId = await getDeviceId();
  const now = new Date().toISOString();

  let result: Observation;

  await runTransaction(async (tx) => {
    const existing = await tx.getFirstAsync<{ version: number }>(
      `SELECT version FROM observations WHERE id = ?`,
      [input.id ?? null]
    );

    const nextVersion = existing ? existing.version + 1 : 1;

    const final: Observation = {
      id: input.id ?? randomUUID(),
      title: input.title ?? "",
      severity: input.severity ?? "low",
      description: input.description ?? "",
      photoUri: input.photoUri ?? null,
      location_lat: input.location_lat ?? null,
      location_lon: input.location_lon ?? null,
      createdAt: input.createdAt ?? now,
      updatedAt: now,
      deviceId,
      version: nextVersion,
      deleted: input.deleted ?? false,
    };

    await tx.runAsync(
      `INSERT OR REPLACE INTO observations
       (id, title, severity, description, photoUri,
        location_lat, location_lon,
        createdAt, updatedAt, deviceId, version, deleted)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        final.id,
        final.title,
        final.severity,
        final.description,
        final.photoUri,
        final.location_lat,
        final.location_lon,
        final.createdAt,
        final.updatedAt,
        final.deviceId,
        final.version,
        final.deleted ? 1 : 0,
      ]
    );

    if (!localOnly) {
      const op: OutboxOp = {
        opId: randomUUID(),
        entityId: final.id,
        opType: "upsert",
        payload: final,
        createdAt: now,
        tryCount: 0,
        lastError: null,
      };

      await addToOutbox(tx, op);
    }

    result = final;
  });

  return result!;
}

/* ----------------------------------------------------
    DELETE (SOFT)
---------------------------------------------------- */

export async function deleteObservation(id: string) {
  const now = new Date().toISOString();

  return await runTransaction(async (tx) => {
    await tx.runAsync(
      `UPDATE observations SET deleted = 1, updatedAt = ?, version = version + 1 WHERE id = ?`,
      [now, id]
    );

    const op: OutboxOp = {
      opId: randomUUID(),
      entityId: id,
      opType: "delete",
      payload: { id, deleted: true, updatedAt: now },
      createdAt: now,
      tryCount: 0,
      lastError: null,
    };

    await addToOutbox(tx, op);
  });
}

/* ----------------------------------------------------
    OUTBOX
---------------------------------------------------- */

export async function getOutbox(): Promise<OutboxOp[]> {
  const db = getDb();
  const rows = await db.getAllAsync(
    `SELECT * FROM outbox ORDER BY createdAt ASC`
  );

  return rows.map((row: any) => ({
    opId: row.opId,
    entityId: row.entityId,
    opType: row.opType,
    payload: JSON.parse(row.payload),
    createdAt: row.createdAt,
    tryCount: row.tryCount,
    lastError: row.lastError,
  }));
}

async function addToOutbox(tx: any, op: OutboxOp) {
  await tx.runAsync(
    `INSERT INTO outbox
       (opId, entityId, opType, payload, createdAt, tryCount, lastError)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      op.opId,
      op.entityId,
      op.opType,
      JSON.stringify(op.payload),
      op.createdAt,
      op.tryCount,
      op.lastError,
    ]
  );
}

export async function removeOutboxOperation(opId: string) {
  const db = getDb();
  await db.runAsync(`DELETE FROM outbox WHERE opId = ?`, [opId]);
}
