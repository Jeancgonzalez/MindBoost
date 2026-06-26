import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { useTheme } from '@/hooks/ThemeContext';

export default function TabLayout() {
  const { colorScheme } = useTheme();
  const isDark = colorScheme === 'dark';

  const baseTabBarStyle = {
    position: 'absolute' as const,
    // ⬇️ SUBIMOS MÁS LA BARRA EN ANDROID
    bottom: Platform.OS === 'android' ? 40 : 20,
    left: 16,
    right: 16,
    height: 56, // un poco más delgada que antes
    borderRadius: 18,
    paddingTop: 4,
    paddingBottom: 8,
    backgroundColor: isDark ? '#111827' : '#FFFFFF',
    borderTopWidth: 0,
    elevation: 6, // sombra Android
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
  };

  return (
    <Tabs
      initialRouteName="login"
      screenOptions={{
        tabBarActiveTintColor: isDark ? '#38BDF8' : '#007AFF',
        tabBarInactiveTintColor: '#9CA3AF',
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarStyle: baseTabBarStyle,
        tabBarLabelStyle: { fontSize: 11 },
      }}
    >
      {/* ===== TABS VISIBLES ===== */}

      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="flashcards"
        options={{
          title: 'Flashcards',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'albums' : 'albums-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'person' : 'person-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="chatbot"
        options={{
          title: 'ZenBot',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? 'chatbubble' : 'chatbubble-outline'}
              size={24}
              color={color}
            />
          ),
        }}
      />

      {/* ===== PANTALLAS OCULTAS (SIN TAB) ===== */}

      <Tabs.Screen
        name="pomodoro"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="ejercicios"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="FlashcardSetScreen"
        options={{
          href: null,
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          href: null, // Configuración accesible pero sin tab
        }}
      />

      <Tabs.Screen
        name="login"
        options={{
          href: null,
          tabBarStyle: { display: 'none' }, // oculta barra en login
        }}
      />

      <Tabs.Screen
        name="registro"
        options={{
          href: null,
          tabBarStyle: { display: 'none' }, // oculta barra en registro
          headerShown: false,
        }}
      />
    </Tabs>
  );
}


