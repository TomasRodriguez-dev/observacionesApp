import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { initDb } from "../src/db/sqlite";

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function boot() {
      try {
        await initDb();   // 🟣 ESPERAMOS la DB antes de seguir
        setReady(true);
      } catch (e) {
        console.error("DB init error:", e);
      }
    }
    boot();
  }, []);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ fontSize: 18, fontWeight: "600" }}>
          Cargando base de datos…
        </Text>
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
