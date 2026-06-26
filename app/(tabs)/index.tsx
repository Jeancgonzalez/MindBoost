import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '@/hooks/ThemeContext';

export default function HomeScreen() {
  const router = useRouter();
  const { colorScheme } = useTheme();
  const isDark = colorScheme === 'dark';

  const bg = isDark ? '#020617' : '#F5F7FB';
  const cardBg = isDark ? '#0B1120' : '#FFFFFF';
  const titleColor = isDark ? '#F9FAFB' : '#111827';
  const subtitleColor = isDark ? '#9CA3AF' : '#6B7280';
  const borderColor = isDark ? '#1F2937' : '#E5E7EB';

  const goToSettings = () => {
    router.push('/(tabs)/settings');
  };

  const goToPomodoro = () => {
    router.push('/(tabs)/pomodoro');
  };

  const goToFlashcards = () => {
    router.push('/(tabs)/flashcards');
  };

  const goToZenBot = () => {
    router.push('/(tabs)/chatbot');
  };

  const goToEjercicios = () => {
    router.push('/(tabs)/ejercicios');
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={bg}
      />

      <View
        style={[
          styles.container,
          {
            backgroundColor: bg,
            paddingTop:
              Platform.OS === 'android'
                ? (StatusBar.currentHeight || 8) + 8
                : 8,
          },
        ]}
      >
        {/* HEADER CON BOTÓN DE CONFIGURACIÓN */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: titleColor }]}>MindBoost</Text>
            <Text style={[styles.subtitle, { color: subtitleColor }]}>
              Organiza tu estudio, entrena tu mente y mantén el foco.
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.settingsButton,
              { borderColor, backgroundColor: cardBg },
            ]}
            onPress={goToSettings}
            activeOpacity={0.7}
          >
            <Ionicons
              name="settings-outline"
              size={22}
              color={isDark ? '#38BDF8' : '#007AFF'}
            />
          </TouchableOpacity>
        </View>

        {/* CONTENIDO PRINCIPAL */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Card Pomodoro */}
          <TouchableOpacity
            style={[styles.cardLarge, { backgroundColor: cardBg }]}
            onPress={goToPomodoro}
            activeOpacity={0.85}
          >
            <View style={styles.cardIconWrapper}>
              <Ionicons name="timer-outline" size={28} color="#FF6B6B" />
            </View>
            <View style={styles.cardTextWrapper}>
              <Text style={[styles.cardTitle, { color: titleColor }]}>
                Sesión Pomodoro
              </Text>
              <Text style={[styles.cardSubtitle, { color: subtitleColor }]}>
                Divide tu estudio en bloques con descansos inteligentes.
              </Text>
            </View>
          </TouchableOpacity>

          {/* Card Flashcards */}
          <TouchableOpacity
            style={[styles.card, { backgroundColor: cardBg }]}
            onPress={goToFlashcards}
            activeOpacity={0.85}
          >
            <View style={styles.cardLeft}>
              <View style={styles.cardIconWrapperSmall}>
                <Ionicons name="albums-outline" size={24} color="#4ECDC4" />
              </View>
              <View style={styles.cardTextWrapper}>
                <Text style={[styles.cardTitle, { color: titleColor }]}>
                  Flashcards
                </Text>
                <Text style={[styles.cardSubtitle, { color: subtitleColor }]}>
                  Repasa conceptos clave con tarjetas de memoria.
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={subtitleColor} />
          </TouchableOpacity>

          {/* Card ZenBot */}
          <TouchableOpacity
            style={[styles.card, { backgroundColor: cardBg }]}
            onPress={goToZenBot}
            activeOpacity={0.85}
          >
            <View style={styles.cardLeft}>
              <View style={styles.cardIconWrapperSmall}>
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={24}
                  color="#7B61FF"
                />
              </View>
              <View style={styles.cardTextWrapper}>
                <Text style={[styles.cardTitle, { color: titleColor }]}>
                  ZenBot
                </Text>
                <Text style={[styles.cardSubtitle, { color: subtitleColor }]}>
                  Hazle preguntas a tu asistente de estudio con IA.
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={subtitleColor} />
          </TouchableOpacity>

          {/* Card Ejercicios */}
          <TouchableOpacity
            style={[styles.card, { backgroundColor: cardBg }]}
            onPress={goToEjercicios}
            activeOpacity={0.85}
          >
            <View style={styles.cardLeft}>
              <View style={styles.cardIconWrapperSmall}>
                <Ionicons name="barbell-outline" size={24} color="#FFA726" />
              </View>
              <View style={styles.cardTextWrapper}>
                <Text style={[styles.cardTitle, { color: titleColor }]}>
                  Ejercicios prácticos
                </Text>
                <Text style={[styles.cardSubtitle, { color: subtitleColor }]}>
                  Refuerza lo aprendido con retos y mini ejercicios.
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={subtitleColor} />
          </TouchableOpacity>
        </ScrollView>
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
    paddingHorizontal: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingBottom: 24,
    gap: 12,
  },
  cardLarge: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 18,
    marginBottom: 8,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    justifyContent: 'space-between',
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  cardIconWrapper: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFECEC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  cardIconWrapperSmall: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardTextWrapper: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  cardSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
});
