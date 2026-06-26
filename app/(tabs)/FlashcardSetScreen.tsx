import { Flashcard } from "@/app/data/types";
import { FlashcardForm } from "@/components/ui/FlashcardForm";
import { useTheme } from "@/hooks/ThemeContext";
import { MAX_CARDS_PER_SET, useFlashcards } from "@/hooks/useFlashcards";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

export default function FlashcardSetScreen() {
  const { colorScheme } = useTheme();
  const isDark = colorScheme === "dark";

  // 🎨 Misma paleta que Home y Mis Mazos
  const bg = isDark ? "#020617" : "#F5F7FB";
  const cardBg = isDark ? "#0B1120" : "#FFFFFF";
  const titleColor = isDark ? "#F9FAFB" : "#111827";
  const subtitleColor = isDark ? "#9CA3AF" : "#6B7280";
  const borderColor = isDark ? "#1F2937" : "#E5E7EB";

  const { setId } = useLocalSearchParams<{ setId: string }>();
  const {
    sets,
    isLoading,
    createCard,
    updateCard,
    deleteCard,
    updateSet,
    deleteSet,
  } = useFlashcards();

  const currentSet = useMemo(
    () => sets.find((s) => s.id === setId),
    [sets, setId]
  );

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isFormVisible, setFormVisible] = useState(false);
  const [editingCard, setEditingCard] = useState<Flashcard | null>(null);

  useEffect(() => {
    if (currentSet) {
      setTitle(currentSet.title);
      setDescription(currentSet.description);
    }
  }, [currentSet]);

  const handleSaveChanges = () => {
    if (!setId || !title.trim()) {
      Alert.alert("Error", "El título no puede estar vacío.");
      setTitle(currentSet?.title || "");
      return;
    }
    updateSet(setId, { title, description });
  };

  const confirmDeleteSet = () => {
    if (!currentSet) return;
    Alert.alert("Eliminar Mazo", `¿Deseas eliminar "${currentSet.title}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          await deleteSet(setId!);
          if (router.canGoBack()) router.back();
        },
      },
    ]);
  };

  const handleAddCard = () => {
    if (currentSet && currentSet.cards.length >= MAX_CARDS_PER_SET) {
      Alert.alert(
        "Límite Alcanzado",
        `No puedes añadir más de ${MAX_CARDS_PER_SET} tarjetas.`
      );
      return;
    }
    setEditingCard(null);
    setFormVisible(true);
  };

  const handleEditCard = (card: Flashcard) => {
    setEditingCard(card);
    setFormVisible(true);
  };

  const confirmDeleteCard = (cardId: string) => {
    Alert.alert("Confirmar", "¿Seguro que quieres eliminar esta tarjeta?", [
      { text: "Cancelar" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => deleteCard(setId!, cardId),
      },
    ]);
  };

  const handleFormSubmit = async (cardData: Omit<Flashcard, "id">) => {
    const result = editingCard
      ? await updateCard(setId!, editingCard.id, cardData)
      : await createCard(setId!, cardData);

    if (result.success) {
      setFormVisible(false);
      setEditingCard(null);
    } else {
      Alert.alert("Error", result.message || "No se pudo guardar la tarjeta.");
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
        <ActivityIndicator
          size="large"
          style={styles.centered}
          color={isDark ? "#FFFFFF" : "#000000"}
        />
      </SafeAreaView>
    );
  }

  if (!currentSet) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
        <View style={styles.container}>
          <Text style={[styles.errorText, { color: "#FF453A" }]}>
            Mazo no encontrado.
          </Text>
          <Pressable onPress={() => router.push("/flashcards")}>
            <Text
              style={[
                styles.backButtonText,
                { color: isDark ? "#38BDF8" : "#007AFF" },
              ]}
            >
              Volver a Mis Mazos
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flexContainer}
      >
        <View style={[styles.container, { backgroundColor: bg }]}>
          {/* Header con back y borrar mazo */}
          <View style={styles.header}>
            <Pressable
              onPress={() => router.push("/flashcards")}
              style={styles.backButton}
            >
              <Ionicons
                name="chevron-back"
                size={24}
                color={isDark ? "#38BDF8" : "#007AFF"}
              />
              <Text
                style={[
                  styles.backButtonText,
                  { color: isDark ? "#38BDF8" : "#007AFF" },
                ]}
              >
                Mis Mazos
              </Text>
            </Pressable>

            <Pressable
              onPress={confirmDeleteSet}
              style={[styles.deleteSetButton, { borderColor }]}
            >
              <Ionicons name="trash-outline" size={22} color="#FF3B30" />
            </Pressable>
          </View>

          {/* Título y descripción del mazo */}
          <TextInput
            style={[
              styles.titleInput,
              {
                color: titleColor,
                borderColor,
              },
            ]}
            value={title}
            onChangeText={setTitle}
            onEndEditing={handleSaveChanges}
            placeholder="Título del Mazo"
            placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
          />
          <TextInput
            style={[
              styles.descriptionInput,
              {
                color: subtitleColor,
                borderColor,
              },
            ]}
            value={description}
            onChangeText={setDescription}
            onEndEditing={handleSaveChanges}
            placeholder="Añade una descripción..."
            placeholderTextColor={isDark ? "#4B5563" : "#9CA3AF"}
            multiline
          />

          <Text style={[styles.cardCount, { color: subtitleColor }]}>
            Tarjetas: {currentSet.cards.length}/{MAX_CARDS_PER_SET}
          </Text>

          {/* ✅ BOTÓN PRACTICAR FLASHCARDS */}
          <Pressable
            style={[
              styles.practiceButton,
              {
                backgroundColor: isDark ? "#0EA5E9" : "#007AFF",
                borderColor,
              },
            ]}
            onPress={() =>
              router.push({
                pathname: "/FlashcardPracticeScreen",
                params: { setId: currentSet.id },
              })
            }
          >
            <Ionicons name="play-outline" size={20} color="#FFF" />
            <Text style={styles.practiceButtonText}>
              Practicar Flashcards
            </Text>
          </Pressable>

          {/* Lista de tarjetas */}
          <FlatList
            data={currentSet.cards}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View
                style={[
                  styles.cardItem,
                  {
                    backgroundColor: cardBg,
                    borderColor,
                  },
                ]}
              >
                <Text
                  style={[styles.cardFront, { color: titleColor }]}
                  numberOfLines={2}
                >
                  {item.front}
                </Text>
                <View style={styles.cardActions}>
                  <Pressable onPress={() => handleEditCard(item)}>
                    <Ionicons name="pencil-outline" size={22} color="#38BDF8" />
                  </Pressable>
                  <Pressable
                    onPress={() => confirmDeleteCard(item.id)}
                    style={{ marginLeft: 15 }}
                  >
                    <Ionicons name="trash-outline" size={22} color="#FF3B30" />
                  </Pressable>
                </View>
              </View>
            )}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={[styles.emptyListText, { color: subtitleColor }]}>
                  Este mazo no tiene tarjetas.
                </Text>
              </View>
            }
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 170 }} // 🔼 espacio para el botón flotante
          />

          {/* Botón flotante añadir tarjeta */}
          <Pressable
            style={[
              styles.addButton,
              { backgroundColor: isDark ? "#22C55E" : "#34C759" },
            ]}
            onPress={handleAddCard}
          >
            <Ionicons name="add" size={24} color="white" />
            <Text style={styles.addButtonText}>Añadir Tarjeta</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <Modal
        visible={isFormVisible}
        animationType="slide"
        onRequestClose={() => setFormVisible(false)}
      >
        <FlashcardForm
          initialData={editingCard}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setFormVisible(false);
            setEditingCard(null);
          }}
        />
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flexContainer: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 28, // 🔽 baja un poco el header (Mis Mazos + borrar)
  },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  backButton: { flexDirection: "row", alignItems: "center" },
  backButtonText: { fontSize: 17 },
  deleteSetButton: {
    padding: 6,
    borderRadius: 999,
    borderWidth: 1,
  },

  titleInput: {
    fontSize: 26,
    fontWeight: "700",
    paddingVertical: 6,
    marginBottom: 6,
    borderBottomWidth: 1,
  },
  descriptionInput: {
    fontSize: 16,
    paddingVertical: 6,
    marginBottom: 10,
    borderBottomWidth: 1,
  },
  cardCount: {
    fontSize: 14,
    marginBottom: 12,
    fontStyle: "italic",
  },

  // ✅ estilos del botón practicar
  practiceButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 14,
    gap: 8,
    borderWidth: 1,
  },
  practiceButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },

  errorText: { textAlign: "center", fontSize: 16, marginBottom: 10 },

  addButton: {
    position: "absolute", // 🔥 botón flotante
    left: 20,
    right: 20,
    bottom: 110, // ⬆️ lo subimos para que no choque con barra nativa ni tabs
    paddingVertical: 14,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
    marginLeft: 8,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyListText: { fontSize: 16 },

  cardItem: {
    padding: 16,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
  },
  cardFront: { fontSize: 16, flex: 1, marginRight: 8 },
  cardActions: { flexDirection: "row" },
});

