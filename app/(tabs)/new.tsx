import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { getObservation, upsertObservation } from "../../src/domain/repo";

export default function NewObservationScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const editingId = params.id as string | undefined;

  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [severity, setSeverity] = useState<"low" | "medium" | "high">("low");
  const [description, setDescription] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(
    null
  );

  /* ----------------------------------------------------
        CARGAR DATOS SI ESTAMOS EDITANDO
  ---------------------------------------------------- */

  useEffect(() => {
    async function load() {
      if (!editingId) {
        setLoading(false);
        return;
      }

      const obs = await getObservation(editingId);
      if (!obs) {
        Alert.alert("Error", "La observación no existe");
        router.replace("/");
        return;
      }

      setTitle(obs.title);
      setSeverity(obs.severity);
      setDescription(obs.description ?? "");
      setPhotoUri(obs.photoUri ?? null);
      if (obs.location_lat) {
        setLocation({
          lat: obs.location_lat,
          lon: obs.location_lon!,
        });
      }

      setLoading(false);
    }

    load();
  }, [editingId]);

  if (loading) {
    return (
      <View style={styles.loading}>
        <Text>Cargando...</Text>
      </View>
    );
  }

  /* ----------------------------------------------------
        FOTO
  ---------------------------------------------------- */

  async function pickImage() {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      return Alert.alert("Permiso requerido", "Se necesita la cámara");
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      base64: false,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function pickFromGallery() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      return Alert.alert("Permiso requerido", "Se necesita la galería");
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.7,
      base64: false,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  /* ----------------------------------------------------
        UBICACIÓN
  ---------------------------------------------------- */

  async function getLocation() {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) {
      return Alert.alert("Permiso requerido", "Necesitamos tu ubicación");
    }

    const pos = await Location.getCurrentPositionAsync({});
    setLocation({
      lat: pos.coords.latitude,
      lon: pos.coords.longitude,
    });

    Alert.alert("Ubicación obtenida");
  }

  /* ----------------------------------------------------
        GUARDAR
  ---------------------------------------------------- */

  async function onSave() {
    if (!title.trim()) {
      return Alert.alert("Falta el título");
    }

    const saved = await upsertObservation({
      id: editingId, // si existe → UPDATE, si no → INSERT
      title,
      severity,
      description,
      photoUri,
      location_lat: location?.lat ?? null,
      location_lon: location?.lon ?? null,
    });

    Alert.alert(editingId ? "Observación actualizada" : "Observación creada");
    resetForm();
    router.replace("/");
  }

  function resetForm() {
    setTitle("");
    setSeverity("low");
    setDescription("");
    setPhotoUri(null);
    setLocation(null);
  }

  /* ----------------------------------------------------
        UI
  ---------------------------------------------------- */

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {editingId ? "Editar Observación" : "Nueva Observación"}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Título"
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.label}>Severidad</Text>
      <View style={styles.severityRow}>
        {["low", "medium", "high"].map((s) => (
          <TouchableOpacity
            key={s}
            style={[
              styles.severityBtn,
              severity === s && styles.severityBtnActive,
            ]}
            onPress={() => setSeverity(s as any)}
          >
            <Text
              style={[
                styles.severityText,
                severity === s && styles.severityTextActive,
              ]}
            >
              {s.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={[styles.input, { height: 90 }]}
        placeholder="Descripción"
        value={description}
        onChangeText={setDescription}
        multiline
      />

      <View style={styles.photoRow}>
        <TouchableOpacity style={styles.photoBtn} onPress={pickImage}>
          <Text style={styles.photoBtnText}>Tomar Foto</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.photoBtn} onPress={pickFromGallery}>
          <Text style={styles.photoBtnText}>Galería</Text>
        </TouchableOpacity>
      </View>

      {photoUri && (
        <Image source={{ uri: photoUri }} style={styles.photoPreview} />
      )}

      <TouchableOpacity style={styles.locBtn} onPress={getLocation}>
        <Text style={styles.locBtnText}>
          {location ? "Ubicación lista ✔" : "Obtener Ubicación"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.saveBtn} onPress={onSave}>
        <Text style={styles.saveText}>
          {editingId ? "Guardar Cambios" : "Guardar"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

/* ----------------------------------------------------
    STYLES
---------------------------------------------------- */
const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F7F7F7",
  },

  title: {
    fontWeight: "800",
    fontSize: 28,
    marginBottom: 20,
    color: "#1F2937",
  },

  input: {
    borderColor: "#D1D5DB",
    backgroundColor: "white",
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
  },

  label: {
    marginTop: 8,
    fontWeight: "700",
    color: "#374151",
    fontSize: 15,
    marginBottom: 4,
  },

  // -------- SEVERIDAD --------
  severityRow: {
    flexDirection: "row",
    marginBottom: 18,
  },

  severityBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    marginRight: 10,
    backgroundColor: "white",
  },

  severityBtnActive: {
    backgroundColor: "#7C3AED",
    borderColor: "#7C3AED",
  },

  severityText: {
    color: "#374151",
    fontWeight: "600",
  },

  severityTextActive: {
    color: "white",
    fontWeight: "700",
  },

  // -------- FOTO --------
  photoRow: {
    flexDirection: "row",
    gap: 12,
    marginVertical: 10,
  },

  photoBtn: {
    flex: 1,
    backgroundColor: "#3B82F6",
    paddingVertical: 12,
    borderRadius: 10,
  },

  photoBtnText: {
    color: "white",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 15,
  },

  photoPreview: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    marginTop: 15,
    borderColor: "#E5E7EB",
    borderWidth: 1,
  },

  // -------- UBICACIÓN --------
  locBtn: {
    backgroundColor: "#10B981",
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 20,
  },

  locBtnText: {
    color: "white",
    textAlign: "center",
    fontWeight: "700",
    fontSize: 16,
  },

  // -------- GUARDAR --------
  saveBtn: {
    marginTop: 30,
    backgroundColor: "#7C3AED",
    paddingVertical: 16,
    borderRadius: 14,
  },

  saveText: {
    color: "white",
    textAlign: "center",
    fontWeight: "800",
    fontSize: 18,
  },
});
