import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { getOutbox } from "../../src/domain/repo";
import { syncAll } from "../../src/domain/sync";
import { getDeviceId, getLastSyncAt } from "../../src/storage/kv";

export default function SettingsScreen() {
  const [deviceId, setDeviceId] = useState("");
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [outboxCount, setOutboxCount] = useState(0);

  async function loadInfo() {
    const devId = await getDeviceId();
    const last = await getLastSyncAt();
    const outbox = await getOutbox();

    setDeviceId(devId);
    setLastSync(last);
    setOutboxCount(outbox.length);
  }

  useFocusEffect(
    useCallback(() => {
      loadInfo();
    }, [])
  );

  async function runSync() {
    try {
      const msg = await syncAll();   
      Alert.alert("Sync", msg);
    } catch (err: any) {
      console.log("Error en sync:", err);
      Alert.alert("Error", err.message ?? "Error al sincronizar");
    }

    await loadInfo();
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Configuración</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Device ID</Text>
        <Text style={styles.value}>{deviceId}</Text>

        <Text style={styles.label}>Última Sincronización</Text>
        <Text style={styles.value}>
          {lastSync ? lastSync : "Nunca sincronizado"}
        </Text>

        <Text style={styles.label}>Outbox pendiente</Text>
        <Text style={styles.value}>{outboxCount} operaciones</Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={runSync}>
        <Text style={styles.buttonText}>Sincronizar Ahora</Text>
      </TouchableOpacity>
    </View>
  );
}


/* ----------------------------------------------------
    STYLES
---------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 18,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 20,
  },

  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: "#0003",
    marginBottom: 20,
  },

  label: {
    marginTop: 10,
    color: "#555",
    fontSize: 14,
  },
  value: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
  },

  button: {
    backgroundColor: "#7c3aed",
    padding: 14,
    borderRadius: 12,
  },
  buttonText: {
    color: "white",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 16,
  },
});
