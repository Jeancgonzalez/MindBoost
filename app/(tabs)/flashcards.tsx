import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Pressable,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useFlashcards } from "@/hooks/useFlashcards";
import { FlashcardSet } from "@/app/data/types";
import { useTheme } from "@/hooks/ThemeContext";

export default function FlashcardsScreen() {
  const { sets, isLoading, createSet, deleteSet, duplicateSet } =
    useFlashcards();
  const { colorScheme } = useTheme();
  const isDark = colorScheme === "dark";

  // 🎨 Paleta alineada con HomeScreen
  const bg = isDark ? "#020617" : "#F5F7FB";
  const cardBg = isDark ? "#0B1120" : "#FFFFFF";
  const titleColor = isDark ? "#F9FAFB" : "#111827";
  const textMuted = isDark ? "#9CA3AF" : "#6B7280";
  const textSubtle = isDark ? "#6B7280" : "#8A8A8E";

  const handleCreateSet = async () => {
    const result = await createSet(
      "Nuevo Mazo",
      "Descripción breve",
      "General"
    );
    if (result.success && result.newSetId) {
      router.push({
        pathname: "/FlashcardSetScreen",
        params: { setId: result.newSetId },
      });
    } else {
      Alert.alert("Error", result.message || "No se pudo crear el mazo.");
    }
  };

  const confirmDelete = (setId: string, title: string) => {
    Alert.alert(
      "Confirmar Eliminación",
      `¿Estás seguro de que quieres eliminar el mazo "${title}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => deleteSet(setId),
        },
      ]
    );
  };

  // ✅ abrir mazo tocando la tarjeta
  const openSet = (id: string) => {
    router.push({ pathname: "/FlashcardSetScreen", params: { setId: id } });
  };

  const renderSetItem = ({ item }: { item: FlashcardSet }) => (
    <View style={[styles.setItem, { backgroundColor: cardBg }]}>
      {/* ✅ Parte clickeable del mazo */}
      <Pressable style={styles.setItemInfo} onPress={() => openSet(item.id)}>
        <Text
          style={[styles.setItemTitle, { color: titleColor }]}
          numberOfLines={1}
        >
          {item.title}
        </Text>
        <Text
          style={[styles.setItemDesc, { color: textMuted }]}
          numberOfLines={2}
        >
          {item.description}
        </Text>
        <Text style={[styles.setItemCards, { color: textSubtle }]}>
          {item.cards.length} tarjeta(s)
        </Text>
      </Pressable>

      {/* ✅ Acciones a la derecha (NO abren mazo) */}
      <View style={styles.setItemActions}>
        <Pressable
          onPress={() =>
            router.push({
              pathname: "/FlashcardSetScreen",
              params: { setId: item.id },
            })
          }
          style={styles.actionButton}
        >
          <Ionicons name="pencil-outline" size={22} color="#38BDF8" />
        </Pressable>

        <Pressable
          onPress={() => duplicateSet(item.id)}
          style={styles.actionButton}
        >
          <Ionicons name="copy-outline" size={22} color="#34C759" />
        </Pressable>

        <Pressable
          onPress={() => confirmDelete(item.id, item.title)}
          style={styles.actionButton}
        >
          <Ionicons name="trash-outline" size={22} color="#FF3B30" />
        </Pressable>
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
        <View style={styles.centered}>
          <ActivityIndicator
            size="large"
            color={isDark ? "#FFFFFF" : "#000000"}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
      <View style={styles.container}>
        <Text style={[styles.title, { color: titleColor }]}>Mis Mazos</Text>

        {sets.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: textMuted }]}>
              Aún no tienes mazos.
            </Text>
            <Text style={[styles.emptySubText, { color: textSubtle }]}>
              ¡Crea uno para empezar a estudiar!
            </Text>
          </View>
        ) : (
          <FlatList
            data={sets}
            renderItem={renderSetItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}

        <Pressable
          style={[
            styles.createButton,
            { backgroundColor: isDark ? "#0EA5E9" : "#007AFF" },
          ]}
          onPress={handleCreateSet}
        >
          <Ionicons name="add-circle" size={24} color="#FFFFFF" />
          <Text style={styles.buttonText}>Crear Nuevo Mazo</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 28,
  },
  listContent: {
    paddingBottom: 170, // 🔼 espacio para no tapar con botón flotante
  },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },

  title: {
    fontSize: 30,
    fontWeight: "700",
    marginBottom: 18,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 40,
    paddingHorizontal: 16,
  },
  emptyText: {
    fontSize: 18,
    textAlign: "center",
  },
  emptySubText: {
    fontSize: 14,
    marginTop: 8,
    textAlign: "center",
  },

  createButton: {
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    position: "absolute",
    bottom: 110,
    left: 20,
    right: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 8,
  },

  setItem: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },

  // ✅ ahora sí es clickeable
  setItemInfo: { flex: 1 },

  setItemTitle: { fontSize: 18, fontWeight: "600" },
  setItemDesc: { fontSize: 14, marginTop: 4 },
  setItemCards: {
    fontSize: 12,
    marginTop: 8,
    fontStyle: "italic",
  },

  setItemActions: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 8,
  },
  actionButton: {
    padding: 6,
  },
});



