import { useChat } from "@/hooks/chatContext";
import { useTheme } from "@/hooks/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type ChatMessage = {
  sender: "user" | "bot";
  text: string;
};

export default function ChatbotScreen() {
  const { colorScheme } = useTheme();
  const isDark = colorScheme === "dark";
  const { messages, setMessages } = useChat();

  const [input, setInput] = useState("");

  // ✅ usamos data invertida para que el último quede abajo visualmente
  const data = useMemo(
    () => [...(messages as ChatMessage[])].reverse(),
    [messages]
  );

  // 🎨 Paleta EXACTA de tu app
  const bg = isDark ? "#020617" : "#F5F7FB";
  const cardBg = isDark ? "#0B1120" : "#FFFFFF";
  const borderColor = isDark ? "#1F2937" : "#E5E7EB";
  const titleColor = isDark ? "#F9FAFB" : "#111827";
  const subtitleColor = isDark ? "#9CA3AF" : "#6B7280";
  const accent = isDark ? "#38BDF8" : "#007AFF";

  // ✅ espacio fijo para evitar TabBar (igual lógica que tus otras pantallas)
  const TAB_BAR_SPACER = 80; // si quieres, 75–90 según tu tab bar real

  const sendMessage = async () => {
    const text = input.trim();
    if (!text) return;

    setMessages((prev) => [...prev, { sender: "user", text }]);
    setInput("");

    try {
      setMessages((prev) => [...prev, { sender: "bot", text: "Pensando..." }]);

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyC21Y9ne3DyEoDBmllH5HhxwYtEx5Xr_qo",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text }] }],
          }),
        }
      );

      const data = await response.json();
      const botReply =
        data.candidates?.[0]?.content?.parts?.[0]?.text || "No entendí 😅";

      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { sender: "bot", text: botReply };
        return updated;
      });
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Error al conectar con el servidor." },
      ]);
    }
  };

  const renderItem = ({ item }: { item: ChatMessage }) => {
    const isUser = item.sender === "user";

    return (
      <View
        style={[
          styles.bubble,
          isUser
            ? { alignSelf: "flex-end", backgroundColor: accent }
            : {
                alignSelf: "flex-start",
                backgroundColor: cardBg,
                borderWidth: 1,
                borderColor,
              },
        ]}
      >
        <Text
          style={[
            styles.messageText,
            { color: isUser ? "#FFFFFF" : titleColor },
          ]}
        >
          {item.text}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={bg}
        translucent={true} // 🔥 IMPORTANTE: Hacer el StatusBar translúcido
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 6 : 0}
      >
        <View style={[styles.container, { backgroundColor: bg }]}>
          {/* ✅ FlatList invertida con margen superior para el StatusBar */}
          <FlatList
            data={data}
            renderItem={renderItem}
            keyExtractor={(_, i) => String(i)}
            inverted
            contentContainerStyle={{
              paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 10, // Margen para StatusBar
              paddingHorizontal: 6,
              gap: 6,
              paddingBottom: 10, 
            }}
            style={styles.flatList} //
            showsVerticalScrollIndicator={false}
          />

          {/* ✅ Input abajo, solo levantado por spacer fijo */}
          <View style={{ marginBottom: TAB_BAR_SPACER }}>
            <View
              style={[
                styles.inputWrap,
                { backgroundColor: cardBg, borderColor },
              ]}
            >
              <TextInput
                style={[styles.input, { color: titleColor }]}
                value={input}
                onChangeText={setInput}
                placeholder="Escribe un mensaje..."
                placeholderTextColor={subtitleColor}
                multiline
              />

              <Pressable
                onPress={sendMessage}
                style={({ pressed }) => [
                  styles.sendButton,
                  { backgroundColor: accent },
                  pressed && { opacity: 0.9, transform: [{ scale: 0.97 }] },
                ]}
              >
                <Ionicons name="send" size={18} color="#FFF" />
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { 
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0, // SafeArea para Android
  },

  container: {
    flex: 1,
    paddingHorizontal: 12,
  },

  flatList: {
    flex: 1,
    marginTop: Platform.OS === 'ios' ? 0 : 0, // Ajuste para iOS si es necesario
  },

  bubble: {
    maxWidth: "82%",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 14,
  },

  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },

  inputWrap: {
    flexDirection: "row",
    alignItems: "flex-end",
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 8,
  },

  input: {
    flex: 1,
    fontSize: 15,
    maxHeight: 110,
    paddingVertical: 4,
  },

  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});