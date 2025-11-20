import dayjs from "dayjs";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Observation } from "../../src/domain/models";
import { getAllObservations } from "../../src/domain/repo";

export default function HomeScreen() {
  const router = useRouter();

  const [items, setItems] = useState<Observation[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const data = await getAllObservations();
    setItems(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };
  /* ----------------------------------------------------
      Render Item
  ---------------------------------------------------- */
  const renderItem = ({ item }: { item: Observation }) => {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/detail?id=${item.id}`)} 
      >
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{item.title}</Text>

          <View style={[styles.severity, styles[`sev_${item.severity}`]]}>
            <Text style={styles.severityText}>{item.severity.toUpperCase()}</Text>
          </View>
        </View>

        {item.photoUri && (
          <Image source={{ uri: item.photoUri }} style={styles.photo} />
        )}

        <Text style={styles.dateText}>
          {dayjs(item.updatedAt).format("DD/MM/YYYY HH:mm")} 
        </Text>

        {item.location_lat && (
          <Text style={styles.locText}>
            📍 {item.location_lat.toFixed(5)}, {item.location_lon?.toFixed(5)}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  /* ----------------------------------------------------
      UI
  ---------------------------------------------------- */
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Observaciones</Text>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 40 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>No hay observaciones aún</Text>
        }
      />
    </View>
  );
}

/* ----------------------------------------------------
    STYLES
---------------------------------------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 15,
    paddingTop: 20,
  },

  title: {
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 15,
    marginTop: 15
  },

  empty: {
    textAlign: "center",
    marginTop: 30,
    color: "#666",
  },

  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#0003",
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    flex: 1,
  },

  photo: {
    width: "100%",
    height: 180,
    borderRadius: 10,
    marginTop: 10,
  },

  dateText: {
    fontSize: 12,
    marginTop: 4,
    color: "#777",
  },

  locText: {
    marginTop: 3,
    color: "#444",
    fontSize: 12,
  },

  severity: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  severityText: {
    color: "white",
    fontWeight: "700",
    fontSize: 12,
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
});
