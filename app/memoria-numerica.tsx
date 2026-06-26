import { useTheme } from "@/hooks/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

export default function MemoriaNumericaScreen() {
  const { colorScheme } = useTheme();
  const isDark = colorScheme === "dark";
  const router = useRouter();

  // -----------------------------
  // ESTADOS DEL JUEGO
  // -----------------------------
  const [gameStarted, setGameStarted] = useState(false);
  const [digits, setDigits] = useState(5);
  const [generatedNumber, setGeneratedNumber] = useState("");
  const [userInput, setUserInput] = useState("");
  const [showNumbers, setShowNumbers] = useState(true);
  const [attempts, setAttempts] = useState(3);
  const [score, setScore] = useState(0);

  // -----------------------------
  // RANDOM NUMBER GENERATOR
// -----------------------------
const generateRandomNumber = (len: number) => {
  let number = "";
  for (let i = 0; i < len; i++) {
    number += Math.floor(Math.random() * 10).toString();
  }
  return number;
};

  // Nueva ronda
const startNewRound = (len = digits) => {
  const num = generateRandomNumber(len);
  setGeneratedNumber(num);
  setUserInput("");
  setShowNumbers(true);
};

  // Reiniciar juego completo
  const restartGame = () => {
    setAttempts(3);
    setScore(0);
    setGameStarted(false);
  };

  // Ocultar número después de 3s
  useEffect(() => {
    if (showNumbers) {
      const timer = setTimeout(() => {
        setShowNumbers(false);
      },4000);
      return () => clearTimeout(timer);
    }
  }, [showNumbers]);

  // -----------------------------
  // VALIDAR RESPUESTA
  // -----------------------------
  const checkAnswer = () => {
    if (userInput === generatedNumber) {
      setScore(score + 1);
      Alert.alert("¡Correcto!", "Recordaste el número perfecto.");
      startNewRound();
      return;
    }

    // ❌ Falló
    const newAttempts = attempts - 1;
    setAttempts(newAttempts);

    if (newAttempts <= 0) {
      Alert.alert(
        "Fin del juego",
        "Fallaste 3 veces. Vamos a reiniciar."
      );
      restartGame();
      return;
    }

    Alert.alert(
      "Incorrecto",
      `Te quedan ${newAttempts} intento(s).`
    );

    setShowNumbers(true);
  };

  // -----------------------------
  // INICIAR JUEGO TRAS ELEGIR DIFICULTAD
// -----------------------------
const startGameWithDifficulty = (levelDigits: number) => {
  setDigits(levelDigits);
  setGameStarted(true);
  startNewRound(levelDigits); // 👈 usa los dígitos correctos desde ya
};

  // -----------------------------
  // PALETA GLOBAL
  // -----------------------------
  const bg = isDark ? "#020617" : "#F5F7FB";
  const titleColor = isDark ? "#F9FAFB" : "#111827";
  const subtitleColor = isDark ? "#9CA3AF" : "#6B7280";
  const cardBg = isDark ? "#0B1120" : "#FFFFFF";
  const borderColor = isDark ? "#1F2937" : "#E5E7EB";
  const inputBg = isDark ? "#111827" : "#FFFFFF";

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={bg}
      />

      <View
        style={[
          styles.container,
          {
            backgroundColor: bg,
            paddingTop:
              Platform.OS === "android"
                ? (StatusBar.currentHeight || 8) + 8
                : 12,
          },
        ]}
      >
        {/* HEADER */}
        <Pressable
          style={{ flexDirection: "row", alignItems: "center", marginBottom: 20 }}
          onPress={() => router.back()}
        >
          <Ionicons
            name="chevron-back"
            size={24}
            color={subtitleColor}
          />
          <Text style={{ color: subtitleColor, marginLeft: 4 }}>Volver</Text>
        </Pressable>

        {/* 🍀 PANTALLA INICIAL */}
        {!gameStarted && (
          <>
            <Text style={[styles.title, { color: titleColor }]}>
              Memoria Numérica
            </Text>
            <Text style={[styles.subtitle, { color: subtitleColor }]}>
              Selecciona la dificultad:
            </Text>

            <View style={styles.list}>
              <Pressable
                style={[styles.button, { backgroundColor: "#34C759" }]}
                onPress={() => startGameWithDifficulty(3)}
              >
                <Text style={styles.buttonText}>Fácil (3 dígitos)</Text>
              </Pressable>

              <Pressable
                style={[styles.button, { backgroundColor: "#FF9F0A" }]}
                onPress={() => startGameWithDifficulty(5)}
              >
                <Text style={styles.buttonText}>Medio (5 dígitos)</Text>
              </Pressable>

              <Pressable
                style={[styles.button, { backgroundColor: "#FF3B30" }]}
                onPress={() => startGameWithDifficulty(7)}
              >
                <Text style={styles.buttonText}>Difícil (7 dígitos)</Text>
              </Pressable>
            </View>
          </>
        )}

        {/* 🎮 JUEGO */}
        {gameStarted && (
          <>
            <Text style={[styles.title, { color: titleColor }]}>
              ¡Memoriza el número!
            </Text>
            <Text style={[styles.subtitle, { color: subtitleColor }]}>
              Puntaje: {score} | Intentos: {attempts}
            </Text>

            <View
              style={[
                styles.card,
                { backgroundColor: cardBg, borderColor },
              ]}
            >
              {showNumbers ? (
                <Text style={[styles.number, { color: titleColor }]}>
                  {generatedNumber}
                </Text>
              ) : (
                <>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: inputBg,
                        color: titleColor,
                        borderColor,
                      },
                    ]}
                    value={userInput}
                    onChangeText={setUserInput}
                    keyboardType="numeric"
                    placeholder="Escribe el número"
                    placeholderTextColor={subtitleColor}
                  />

                  <Pressable onPress={checkAnswer} style={[styles.button]}>
                    <Text style={styles.buttonText}>Comprobar</Text>
                  </Pressable>
                </>
              )}
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },

  container: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },

  list: {
    gap: 12,
    marginTop: 10,
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 4,
  },

  subtitle: {
    fontSize: 14,
    marginBottom: 16,
  },

  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    alignItems: "center",
  },

  number: {
    fontSize: 40,
    fontWeight: "700",
  },

  input: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginTop: 10,
    fontSize: 18,
  },

  button: {
    marginTop: 14,
    backgroundColor: "#34C759",
    paddingVertical: 12,
    borderRadius: 14,
    width: "100%",
    alignItems: "center",
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});
