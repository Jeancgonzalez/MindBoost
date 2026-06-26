// app/(tabs)/ejercicios.tsx

import { useTheme } from "@/hooks/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";

type ExerciseCardProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  color: string;
  onPress?: () => void;
  isDark: boolean;
};

const ExerciseCard: React.FC<ExerciseCardProps> = ({
  icon,
  title,
  description,
  color,
  onPress,
  isDark,
}) => {
  // ✅ MISMA PALETA EXACTA QUE HOME/FLASHCARDS
  const cardBg = isDark ? "#0B1120" : "#FFFFFF";
  const borderColor = isDark ? "#1F2937" : "#E5E7EB";
  const titleColor = isDark ? "#F9FAFB" : "#111827";
  const subtitleColor = isDark ? "#9CA3AF" : "#6B7280";

  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: isDark ? "#0B1120" : "#E5E7EB" }}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: cardBg, borderColor },
        pressed && { transform: [{ scale: 0.98 }], opacity: 0.96 },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Abrir ejercicio ${title}`}
    >
      {/* Icono sin meter colores oscuros nuevos */}
      <View style={[styles.iconWrap, { borderColor }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>

      <View style={styles.cardText}>
        <Text style={[styles.cardTitle, { color: titleColor }]} numberOfLines={1}>
          {title}
        </Text>
        <Text style={[styles.cardDesc, { color: subtitleColor }]} numberOfLines={2}>
          {description}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={20}
        color={subtitleColor}
      />
    </Pressable>
  );
};

export default function EjerciciosScreen() {
  const router = useRouter();
  const { colorScheme } = useTheme();
  const isDark = colorScheme === "dark";

  // ✅ PALLETA GLOBAL IGUALITA A HOME/FLASHCARDS
  const bg = isDark ? "#020617" : "#F5F7FB";
  const titleColor = isDark ? "#F9FAFB" : "#111827";
  const subtitleColor = isDark ? "#9CA3AF" : "#6B7280";

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={bg}
      />

      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            backgroundColor: bg,
            paddingTop:
              Platform.OS === "android"
                ? (StatusBar.currentHeight || 8) + 8
                : 12,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ✅ Header simple (sin tarjeta) como Home */}
        <Text style={[styles.title, { color: titleColor }]}>
          Entrenamiento práctico
        </Text>
        <Text style={[styles.subtitle, { color: subtitleColor }]}>
          Elige una actividad para potenciar tu mente.
        </Text>

        <View style={styles.list}>
          <ExerciseCard
            icon="keypad-outline"
            title="Memoria numérica"
            description="Entrena tu memoria recordando secuencias de números."
            color="#FF6B6B"
            isDark={isDark}
            onPress={() => router.push("/memoria-numerica")}
          />

          <ExerciseCard
            icon="bulb-outline"
            title="Retos lógicos"
            description="Resuelve acertijos de lógica contra el reloj."
            color="#7B61FF"
            isDark={isDark}
            onPress={() => router.push("/retoslogicos")}
          />

          <ExerciseCard
            icon="school-outline"
            title="Mnemotecnias guiadas"
            description="Aprende técnicas para recordar y aplicarlas al estudio."
            color="#34C759"
            isDark={isDark}
            onPress={() => router.push("/mnemotecnias")}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },

  container: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    marginTop: 8,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
    marginBottom: 16,
  },

  list: {
    gap: 12,
  },

  card: {
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
  },

  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    borderWidth: 1,
    // ✅ sin background extra: usa solo cardBg + borde
  },

  cardText: {
    flex: 1,
    marginRight: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  cardDesc: {
    fontSize: 13,
    marginTop: 2,
    lineHeight: 18,
  },
});

