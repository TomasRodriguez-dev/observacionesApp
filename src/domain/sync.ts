import * as Network from "expo-network";
import { getLastSyncAt, setLastSyncAt } from "../storage/kv";
import { applyServerPush, fetchServerDelta } from "./fakeServer";
import { Observation } from "./models";
import {
  getOutbox,
  removeOutboxOperation,
  upsertObservation,
} from "./repo";

/* ----------------------------------------------------
    PUSH (Cliente → Servidor)
---------------------------------------------------- */

// src/domain/sync.ts
export async function syncPush() {
  const outbox = await getOutbox();

  if (outbox.length === 0) return;

  for (const op of outbox) {
    try {
      const result = await applyServerPush(op);
      console.log("🟢 SERVIDOR RESPONDE OK:", op.opId, result);

      await removeOutboxOperation(op.opId);

    } catch (err) {
      console.log("❌ ERROR PUSH:", op.opId, err);
    }
  }

  console.log("PUSH finalizado");
}


/* ----------------------------------------------------
    PULL (Servidor → Cliente)
---------------------------------------------------- */

export async function syncPull() {
  const since = await getLastSyncAt();  
  const { changes, serverTime } = await fetchServerDelta(since);

  if (changes.length === 0) {
    await setLastSyncAt(serverTime);   
    return;
  }

  for (const obs of changes) {
    await applyRemoteChange(obs);
  }

  await setLastSyncAt(serverTime);

  console.log("PULL finalizado");
}

/* ----------------------------------------------------
    LWW
---------------------------------------------------- */

async function applyRemoteChange(remote: Observation) {
  await upsertObservation(remote, true); 
}


/* ----------------------------------------------------
    SYNC COMPLETO
---------------------------------------------------- */

export async function syncAll() {
  console.log("🔄 Iniciando SYNC...");

  const state = await Network.getNetworkStateAsync();
  if (!state.isConnected || !state.isInternetReachable) {
    console.log("❌ No hay internet → Sync cancelado");
    throw new Error("No hay conexión a internet");
  }

  await syncPush();
  await syncPull();

  console.log("✅ Sync completo");
  return "Sincronización completada con éxito";
}
