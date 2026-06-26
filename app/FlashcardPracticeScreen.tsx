import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Pressable,
  StatusBar,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, router } from "expo-router";
import { useFlashcards } from "@/hooks/useFlashcards";
import { useTheme } from "@/hooks/ThemeContext";
import type { Flashcard } from "@/app/data/types";

export default function FlashcardPracticeScreen() {
  const { setId } = useLocalSearchParams<{ setId: string }>();
  const { sets } = useFlashcards();
  const { colorScheme } = useTheme();
  const isDark = colorScheme === "dark";

  // 🎨 Paleta exacta app
  const bg = isDark ? "#020617" : "#F5F7FB";
  const cardBg = isDark ? "#0B1120" : "#FFFFFF";
  const borderColor = isDark ? "#1F2937" : "#E5E7EB";
  const titleColor = isDark ? "#F9FAFB" : "#111827";
  const subtitleColor = isDark ? "#9CA3AF" : "#6B7280";
  const accent = isDark ? "#38BDF8" : "#007AFF";

  const currentSet = useMemo(
    () => sets.find((s) => s.id === setId),
    [sets, setId]
  );

  const originalCards = currentSet?.cards ?? [];

  const [isShuffled, setIsShuffled] = useState(false);
  const [orderSeed, setOrderSeed] = useState(0);
  const [index, setIndex] = useState(0);
  const [showBack, setShowBack] = useState(false);

  // ✅ Orden de tarjetas (normal o mezclado)
  const cards: Flashcard[] = useMemo(() => {
    if (!isShuffled) return originalCards;
    const copy = [...originalCards];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [originalCards, isShuffled, orderSeed]);

  const total = cards.length;
  const current = cards[index];

  const goNext = () => {
    if (index < total - 1) {
      setIndex((i) => i + 1);
      setShowBack(false);
    }
  };
  const goPrev = () => {
    if (index > 0) {
      setIndex((i) => i - 1);
      setShowBack(false);
    }
  };

  const restart = () => {
    setIndex(0);
    setShowBack(false);
    if (isShuffled) setOrderSeed((s) => s + 1);
  };

  if (!currentSet) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
        <Text style={[styles.error, { color: "#FF453A" }]}>
          Mazo no encontrado.
        </Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ color: accent, textAlign: "center" }}>Volver</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  if (total === 0) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
        <StatusBar
          barStyle={isDark ? "light-content" : "dark-content"}
          backgroundColor={bg}
        />
        <View style={styles.centered}>
          <Text style={[styles.title, { color: titleColor }]}>
            {currentSet.title}
          </Text>
          <Text style={[styles.subtitle, { color: subtitleColor }]}>
            Este mazo no tiene tarjetas para practicar.
          </Text>

          <Pressable
            onPress={() => router.back()}
            style={[styles.primaryBtn, { backgroundColor: accent }]}
          >
            <Text style={styles.primaryBtnText}>Volver al mazo</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ✅ padding superior bonito y consistente con la app
  const topPad =
    Platform.OS === "android"
      ? (StatusBar.currentHeight || 0) + 10
      : 10;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={bg}
      />

      <View
        style={[
          styles.container,
          { backgroundColor: bg, paddingTop: topPad },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={22} color={accent} />
            <Text style={[styles.backText, { color: accent }]}>Mazo</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setIsShuffled((v) => !v);
              setOrderSeed((s) => s + 1);
              setIndex(0);
              setShowBack(false);
            }}
            style={[
              styles.shuffleBtn,
              { borderColor, backgroundColor: cardBg },
            ]}
          >
            <Ionicons
              name="shuffle"
              size={18}
              color={isShuffled ? accent : subtitleColor}
            />
            <Text
              style={[
                styles.shuffleText,
                { color: isShuffled ? accent : subtitleColor },
              ]}
            >
              Mezclar
            </Text>
          </Pressable>
        </View>

        {/* Título del mazo (para estética y contexto) */}
        <Text style={[styles.setTitle, { color: titleColor }]} numberOfLines={1}>
          {currentSet.title}
        </Text>

        {/* Progreso */}
        <Text style={[styles.progress, { color: subtitleColor }]}>
          {index + 1} / {total}
        </Text>

        {/* Carta */}
        <Pressable
          onPress={() => setShowBack((v) => !v)}
          style={[styles.card, { backgroundColor: cardBg, borderColor }]}
        >
          <Text style={[styles.cardLabel, { color: subtitleColor }]}>
            {showBack ? "Respuesta" : "Pregunta"}
          </Text>

          <Text style={[styles.cardText, { color: titleColor }]}>
            {showBack ? current.back : current.front}
          </Text>

          <Text style={[styles.tapHint, { color: subtitleColor }]}>
            Toca para voltear
          </Text>
        </Pressable>

        {/* Controles */}
        <View style={styles.controls}>
          <Pressable
            onPress={goPrev}
            disabled={index === 0}
            style={[
              styles.controlBtn,
              {
                backgroundColor: cardBg,
                borderColor,
                opacity: index === 0 ? 0.5 : 1,
              },
            ]}
          >
            <Ionicons name="chevron-back" size={18} color={titleColor} />
            <Text style={[styles.controlText, { color: titleColor }]}>
              Anterior
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setShowBack((v) => !v)}
            style={[
              styles.controlBtn,
              { backgroundColor: accent, borderColor: accent },
            ]}
          >
            <Ionicons name="sync" size={18} color="#FFF" />
            <Text style={[styles.controlText, { color: "#FFF" }]}>
              {showBack ? "Ver pregunta" : "Ver respuesta"}
            </Text>
          </Pressable>

          <Pressable
            onPress={goNext}
            disabled={index === total - 1}
            style={[
              styles.controlBtn,
              {
                backgroundColor: cardBg,
                borderColor,
                opacity: index === total - 1 ? 0.5 : 1,
              },
            ]}
          >
            <Text style={[styles.controlText, { color: titleColor }]}>
              Siguiente
            </Text>
            <Ionicons name="chevron-forward" size={18} color={titleColor} />
          </Pressable>
        </View>

        {/* Reiniciar */}
        <Pressable onPress={restart} style={styles.restart}>
          <Ionicons name="refresh" size={16} color={subtitleColor} />
          <Text style={[styles.restartText, { color: subtitleColor }]}>
            Reiniciar práctica
          </Text>
        </Pressable>

        {/* Espacio para no chocar con tabs */}
        <View style={{ height: 110 }} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { flex: 1, paddingHorizontal: 16 },

  centered: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  backBtn: { flexDirection: "row", alignItems: "center" },
  backText: { fontSize: 16, fontWeight: "700", marginLeft: 2 },

  shuffleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
  },
  shuffleText: { fontSize: 13, fontWeight: "700" },

  setTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },

  progress: {
    fontSize: 13,
    marginBottom: 10,
    textAlign: "center",
  },

  card: {
    minHeight: 240,
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  cardText: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 28,
  },
  tapHint: {
    marginTop: 12,
    fontSize: 12,
    fontStyle: "italic",
  },

  controls: {
    marginTop: 14,
    flexDirection: "row",
    gap: 8,
    justifyContent: "space-between",
  },
  controlBtn: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  controlText: { fontSize: 13, fontWeight: "700" },

  restart: {
    marginTop: 10,
    alignSelf: "center",
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  restartText: { fontSize: 12, fontWeight: "700" },

  title: { fontSize: 22, fontWeight: "700" },
  subtitle: { fontSize: 14, marginTop: 6, textAlign: "center" },

  primaryBtn: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  primaryBtnText: { color: "#FFF", fontWeight: "700" },

  error: { textAlign: "center", marginTop: 40, fontSize: 16 },
});

