export type Observation = {
  id: string;
  title: string;
  severity: "low" | "medium" | "high";
  description: string;

  photoUri: string | null;
  location_lat: number | null;
  location_lon: number | null;

  createdAt: string;  // ISO
  updatedAt: string;  // ISO
  deviceId: string;
  version: number;    // incremental para resolución LWW
  deleted: boolean;   // true | false
};

export type OutboxOp = {
  opId: string;
  entityId: string;
  opType: "upsert" | "delete";
  payload: any;           // objeto Observation completo o parcial
  createdAt: string;      // ISO
  tryCount: number;
  lastError: string | null;
};

/**
 * Payload desde el servidor simulado (PULL)
 */
export type PullResponse = {
  changes: Observation[];
  serverTime: string;
};

/**
 * Respuesta del servidor simulado (PUSH)
 */
export type PushResponse = {
  successOpIds: string[];
  failedOps: { opId: string; error: string }[];
};
