// app/(tabs)/perfil.tsx

import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
  ScrollView,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { collection, getDocs, query, updateDoc, where } from "firebase/firestore";

import { db } from "../../firebaseConfig";
import { useTheme } from "@/hooks/ThemeContext";
import { useChat } from "@/hooks/chatContext";

export default function PerfilScreen() {
  const { colorScheme } = useTheme();
  const isDark = colorScheme === "dark";

  const { clearChat } = useChat();

  const [userData, setUserData] = useState({ userName: "", userEmail: "" });
  const [isEditing, setIsEditing] = useState(false);
  const [tempData, setTempData] = useState({ userName: "", userEmail: "" });

  // ✅ Paleta GLOBAL igual a Home / Flashcards
  const bg = isDark ? "#020617" : "#F5F7FB";
  const cardBg = isDark ? "#0B1120" : "#FFFFFF";
  const borderColor = isDark ? "#1F2937" : "#E5E7EB";
  const titleColor = isDark ? "#F9FAFB" : "#111827";
  const subtitleColor = isDark ? "#9CA3AF" : "#6B7280";
  const inputBg = isDark ? "#020617" : "#F5F7FB";

  const accent = isDark ? "#38BDF8" : "#007AFF";
  const destructive = "#FF3B30";

  useEffect(() => {
    loadUserData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadUserData();
    }, [])
  );

  const loadUserData = async () => {
    try {
      const savedName = await AsyncStorage.getItem("userName");
      const savedEmail = await AsyncStorage.getItem("userEmail");

      setUserData({
        userName: savedName || "",
        userEmail: savedEmail || "",
      });
    } catch (error) {
      console.error("Error cargando datos del usuario:", error);
    }
  };

  const startEditing = () => {
    setTempData({
      userName: userData.userName,
      userEmail: userData.userEmail,
    });
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setTempData({ userName: "", userEmail: "" });
  };

  const saveUserData = async () => {
    if (!tempData.userName.trim() || !tempData.userEmail.trim()) {
      Alert.alert("Error", "Por favor ingresa un nombre y correo válido");
      return;
    }

    try {
      const currentUserEmail = await AsyncStorage.getItem("userEmail");
      if (!currentUserEmail) {
        Alert.alert("Error", "No se pudo identificar al usuario");
        return;
      }

      const q = query(
        collection(db, "cuentas"),
        where("correo", "==", currentUserEmail)
      );

      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        Alert.alert("Error", "No se encontró el usuario en la base de datos");
        return;
      }

      const userDoc = querySnapshot.docs[0];
      await updateDoc(userDoc.ref, {
        nombre: tempData.userName.trim(),
        correo: tempData.userEmail.trim(),
      });

      await AsyncStorage.setItem("userName", tempData.userName.trim());
      await AsyncStorage.setItem("userEmail", tempData.userEmail.trim());

      setUserData({
        userName: tempData.userName.trim(),
        userEmail: tempData.userEmail.trim(),
      });

      setIsEditing(false);
      Alert.alert("Éxito", "Datos guardados correctamente");
    } catch (error) {
      console.error("Error al guardar:", error);
      Alert.alert("Error", "No se pudo guardar la información");
    }
  };

  const handleLogout = async () => {
    Alert.alert("Cerrar Sesión", "¿Seguro que quieres cerrar sesión?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Cerrar Sesión",
        style: "destructive",
        onPress: async () => {
          await AsyncStorage.removeItem("userName");
          await AsyncStorage.removeItem("userEmail");
          clearChat();
          router.push("/login");
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={bg}
      />

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: titleColor }]}>Mi perfil</Text>

        {/* Card perfil */}
        <View
          style={[
            styles.profileCard,
            { backgroundColor: cardBg, borderColor },
          ]}
        >
          <Ionicons
            name="person-circle-outline"
            size={86}
            color={accent}
            style={{ marginBottom: 8 }}
          />

          {isEditing ? (
            <View style={styles.editContainer}>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: inputBg,
                    borderColor,
                    color: titleColor,
                  },
                ]}
                value={tempData.userName}
                onChangeText={(text) =>
                  setTempData((prev) => ({ ...prev, userName: text }))
                }
                placeholder="Tu nombre"
                placeholderTextColor={subtitleColor}
                autoFocus
                maxLength={30}
              />

              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: inputBg,
                    borderColor,
                    color: titleColor,
                  },
                ]}
                value={tempData.userEmail}
                onChangeText={(text) =>
                  setTempData((prev) => ({ ...prev, userEmail: text }))
                }
                placeholder="Tu correo"
                placeholderTextColor={subtitleColor}
                keyboardType="email-address"
                autoCapitalize="none"
                maxLength={50}
              />

              <View style={styles.editButtons}>
                <Pressable
                  style={[
                    styles.smallButton,
                    { borderColor, backgroundColor: "transparent" },
                  ]}
                  onPress={cancelEditing}
                >
                  <Text style={[styles.smallButtonText, { color: subtitleColor }]}>
                    Cancelar
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.smallButton,
                    { backgroundColor: accent, borderColor: accent },
                  ]}
                  onPress={saveUserData}
                >
                  <Text style={[styles.smallButtonText, { color: "#FFF" }]}>
                    Guardar
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <>
              <Text style={[styles.userName, { color: titleColor }]}>
                {userData.userName || "Nombre de usuario"}
              </Text>
              <Text style={[styles.userEmail, { color: subtitleColor }]}>
                {userData.userEmail || "usuario@email.com"}
              </Text>
            </>
          )}
        </View>

        {/* Acciones (solo si no edita) */}
        {!isEditing && (
          <View style={{ gap: 10 }}>
            <Pressable
              style={[
                styles.button,
                { backgroundColor: cardBg, borderColor },
              ]}
              onPress={startEditing}
            >
              <Ionicons
                name="pencil-outline"
                size={20}
                color={accent}
                style={styles.buttonIcon}
              />
              <Text style={[styles.buttonText, { color: accent }]}>
                {userData.userName ? "Editar perfil" : "Completar perfil"}
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.button,
                { backgroundColor: cardBg, borderColor },
              ]}
              onPress={handleLogout}
            >
              <Ionicons
                name="log-out-outline"
                size={20}
                color={destructive}
                style={styles.buttonIcon}
              />
              <Text style={[styles.buttonText, { color: destructive }]}>
                Cerrar sesión
              </Text>
            </Pressable>
          </View>
        )}

        {/* separador suave inferior */}
        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },

  container: {
    paddingHorizontal: 16,
    paddingTop:
      Platform.OS === "android"
        ? (StatusBar.currentHeight || 8) + 8
        : 12,
    paddingBottom: 24,
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 14,
    marginTop: 8,
  },

  profileCard: {
    borderRadius: 18,
    padding: 18,
    alignItems: "center",
    borderWidth: 1,
    marginBottom: 18,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: { elevation: 3 },
    }),
  },

  userName: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    marginTop: 6,
  },
  userEmail: {
    fontSize: 14,
    marginTop: 4,
    textAlign: "center",
  },

  editContainer: {
    width: "100%",
    marginTop: 8,
  },

  input: {
    width: "100%",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 10,
  },

  editButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
    justifyContent: "flex-end",
  },

  smallButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    minWidth: 90,
    alignItems: "center",
    borderWidth: 1,
  },
  smallButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },

  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  buttonIcon: { marginRight: 8 },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});

