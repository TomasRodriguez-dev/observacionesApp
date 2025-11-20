import { randomUUID } from "expo-crypto";
import * as Device from "expo-device";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

/* ----------------------------------------------------
    HELPERS
---------------------------------------------------- */

async function safeGetString(key: string): Promise<string | null> {
  try {
    const v = await SecureStore.getItemAsync(key);
    return v ?? null;
  } catch {
    return null;
  }
}

async function safeSetString(key: string, value: string) {
  try {
    await SecureStore.setItemAsync(key, value);
  } catch (err) {
    console.warn("SecureStore error:", err);
  }
}

async function safeGetNumber(key: string): Promise<number | null> {
  const val = await safeGetString(key);
  if (!val) return null;
  const parsed = Number(val);
  return isNaN(parsed) ? null : parsed;
}

async function safeSetNumber(key: string, value: number) {
  await safeSetString(key, value.toString());
}

/* ----------------------------------------------------
    DEVICE ID — persistido una sola vez
---------------------------------------------------- */

const DEVICE_ID_KEY = "deviceId";

export async function getDeviceId(): Promise<string> {
  let id = await safeGetString(DEVICE_ID_KEY);

  if (!id) {
    id = `${Device.osBuildId ?? Platform.OS}-${randomUUID()}`;
    await safeSetString(DEVICE_ID_KEY, id);
  }

  return id;
}

/* ----------------------------------------------------
    LAST SYNC — timestamp ISO
---------------------------------------------------- */

const LAST_SYNC_KEY = "lastSyncAt";

export async function getLastSyncAt(): Promise<string | null> {
  return await safeGetString(LAST_SYNC_KEY);
}

export async function setLastSyncAt(date: string | Date): Promise<string> {
  const iso = typeof date === "string" ? date : date.toISOString();
  await safeSetString(LAST_SYNC_KEY, iso);
  return iso;
}

/* ----------------------------------------------------
    FLAGS GENÉRICOS
---------------------------------------------------- */

export async function setFlag(key: string, value: boolean) {
  await safeSetNumber(`flag:${key}`, value ? 1 : 0);
}

export async function getFlag(key: string): Promise<boolean> {
  const n = await safeGetNumber(`flag:${key}`);
  return n === 1;
}
