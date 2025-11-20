import dayjs from "dayjs";
import { Observation, OutboxOp } from "./models";

// DB simulada en memoria
let SERVER_DB: Record<string, Observation> = {};


/* ----------------------------------------------------
    PUSH simulado (aplica idempotencia LWW)
---------------------------------------------------- */
export async function applyServerPush(op: OutboxOp) {
  const obs: Observation = op.payload;

  const existing = SERVER_DB[obs.id];

  if (!existing || dayjs(obs.updatedAt).isAfter(existing.updatedAt)) {
    SERVER_DB[obs.id] = obs;
  }

  return true;
}


/* ----------------------------------------------------
    PULL simulado (delta)
---------------------------------------------------- */
export async function fetchServerDelta(
  since: string | null
): Promise<{ changes: Observation[]; serverTime: string }> {
  
  const changes = Object.values(SERVER_DB).filter((obs) => {
    if (!since) return true;
    return dayjs(obs.updatedAt).isAfter(since);
  });

  return {
    changes,
    serverTime: dayjs().toISOString(),
  };
}
