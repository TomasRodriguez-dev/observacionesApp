import dayjs from "dayjs";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Observation } from "../src/domain/models";
import { deleteObservation, getObservation } from "../src/domain/repo";

export default function DetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const id = params.id as string;

  const [obs, setObs] = useState<Observation | null>(null);
  const [loading, setLoading] = useState(true);

  /* ----------------------------------------------------
      Cargar observación
  ---------------------------------------------------- */

  useEffect(() => {
    async function load() {
      const data = await getObservation(id);
      if (!data) {
        Alert.alert("Error", "Observación no encontrada");
        router.replace("/");
        return;
      }
      setObs(data);
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading || !obs) {
    return (
      <View style={styles.loading}>
        <Text>Cargando...</Text>
      </View>
    );
  }

  /* ----------------------------------------------------
      Eliminar (soft delete)
  ---------------------------------------------------- */

  async function onDelete() {
    Alert.alert(
      "Eliminar",
      "¿Seguro que querés eliminar esta observación?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            await deleteObservation(obs!.id);
            Alert.alert("Observación eliminada");
            router.replace("/");
          },
        },
      ]
    );
  }

  /* ----------------------------------------------------
      UI
  ---------------------------------------------------- */

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{obs.title}</Text>

      <View style={[styles.severity, styles[`sev_${obs.severity}`]]}>
        <Text style={styles.severityText}>{obs.severity.toUpperCase()}</Text>
      </View>

      {obs.photoUri && (
        <Image source={{ uri: obs.photoUri }} style={styles.photo} />
      )}

      <Text style={styles.label}>Descripción</Text>
      <Text style={styles.text}>{obs.description || "—"}</Text>

      <Text style={styles.label}>Fecha</Text>
      <Text style={styles.text}>
        {dayjs(obs.updatedAt).format("DD/MM/YYYY HH:mm")}
      </Text>

      {obs.location_lat && (
        <>
          <Text style={styles.label}>Ubicación</Text>
          <Text style={styles.text}>
            📍 {obs.location_lat.toFixed(5)}, {obs.location_lon?.toFixed(5)}
          </Text>
        </>
      )}

      {/* Botón EDITAR */}
      <TouchableOpacity
        style={[styles.button, styles.buttonEdit]}
        onPress={() => router.push(`/(tabs)/new?id=${obs.id}`)}
      >
        <Text style={styles.buttonText}>Editar</Text>
      </TouchableOpacity>

      {/* Botón ELIMINAR */}
      <TouchableOpacity style={[styles.button, styles.buttonDelete]} onPress={onDelete}>
        <Text style={styles.buttonText}>Eliminar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

/* ----------------------------------------------------
    STYLES
---------------------------------------------------- */

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  container: {
    flex: 1,
    padding: 18,
  },

  title: {
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 10,
    marginTop: 10
  },

  severity: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginBottom: 15,
  },
  severityText: {
    color: "white",
    fontWeight: "700",
  },
  sev_low: {
    backgroundColor: "#10b981",
  },
  sev_medium: {
    backgroundColor: "#f59e0b",
  },
  sev_high: {
    backgroundColor: "#ef4444",
  },

  photo: {
    width: "100%",
    height: 260,
    borderRadius: 12,
    marginBottom: 20,
  },

  label: {
    fontWeight: "700",
    marginTop: 10,
    fontSize: 16,
  },

  text: {
    fontSize: 15,
    marginBottom: 6,
  },

  button: {
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
  },
  buttonEdit: {
    backgroundColor: "#3b82f6",
  },
  buttonDelete: {
    backgroundColor: "#ef4444",
  },
  buttonText: {
    color: "white",
    fontWeight: "700",
    textAlign: "center",
    fontSize: 16,
  },
});
