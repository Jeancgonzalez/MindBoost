import { ThemeProvider, useTheme } from "@/hooks/ThemeContext";
import { ChatProvider } from "@/hooks/chatContext"; // 👈 importar el proveedor de chat
import { DarkTheme, DefaultTheme, ThemeProvider as NavThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

function InnerLayout() {
  const { colorScheme } = useTheme();

  return (
    <NavThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: "modal", title: "Modal" }} />
      </Stack>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
    </NavThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <ChatProvider>
      <InnerLayout />
      </ChatProvider>
    </ThemeProvider>
  );
}
