import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Pressable,
  TextInput,
  Keyboard,
  TouchableWithoutFeedback,
  StatusBar,
  Platform,
} from 'react-native';
import { usePomodoro, SessionType, PomodoroConfig } from '@/hooks/usePomodoro';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/ThemeContext';

const sessionLabels: Record<SessionType, string> = {
  work: 'TRABAJO',
  shortBreak: 'DESC. CORTO',
  longBreak: 'DESC. LARGO',
};

const sessionColors: Record<SessionType, string> = {
  work: '#D95550',
  shortBreak: '#4C9195',
  longBreak: '#457CA3',
};

export default function PomodoroScreen() {
  const {
    config,
    updateConfig,
    displayMinutes,
    displaySeconds,
    isActive,
    currentSession,
    cyclesCompleted,
    toggleTimer,
    reset,
    skipSession,
  } = usePomodoro();

  const [localConfig, setLocalConfig] = useState(config);

  // 🔥 Tema global (modo oscuro / claro desde Settings)
  const { colorScheme } = useTheme();
  const isDark = colorScheme === 'dark';

  // 🎨 Colores mejorados para que no se vea “demasiado blanco”
  const bg = isDark ? '#020617' : '#E5E7EB';          // fondo general un poquito gris
  const cardBg = isDark ? '#0B1120' : '#FFFFFF';      // tarjetas (círculo e inputs)
  const textPrimary = isDark ? '#F9FAFB' : '#111827';
  const textSecondary = isDark ? '#9CA3AF' : '#4B5563';
  const labelColor = isDark ? '#E5E7EB' : '#111827';

  const overlayBg = isDark ? 'rgba(15,23,42,0.9)' : '#FFFFFF'; // panel de config tipo tarjeta
  const overlayBorder = isDark ? '#1F2937' : '#CBD5F5';

  const secondaryBtnBg = isDark ? 'rgba(15,23,42,0.8)' : '#CBD5F5'; // botones secundarios más visibles
  const secondaryIconColor = isDark ? '#E5E7EB' : '#111827';

  const timerBorderColor = sessionColors[currentSession]; // acento del círculo y botón central

  useEffect(() => {
    if (!isActive) {
      updateConfig(localConfig);
    }
  }, [localConfig, isActive, updateConfig]);

  const handleConfigChange = (key: keyof PomodoroConfig, value: string) => {
    const numberValue = parseInt(value, 10);
    if (!isNaN(numberValue) && numberValue > 0) {
      setLocalConfig(prev => ({ ...prev, [key]: numberValue }));
    } else if (value === '') {
      setLocalConfig(prev => ({ ...prev, [key]: 0 }));
    }
  };

  const handleBlur = (key: keyof PomodoroConfig) => {
    if (localConfig[key] === 0) {
      setLocalConfig(prev => ({ ...prev, [key]: 1 }));
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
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
                  : 16,
              paddingBottom: 120, // espacio para la barra flotante
            },
          ]}
        >
          {/* Header: ciclos */}
          <View style={styles.header}>
            <Text style={[styles.cyclesText, { color: textSecondary }]}>
              Ciclos completados: {cyclesCompleted}
            </Text>
          </View>

          {/* Timer principal */}
          <View style={styles.timerContainer}>
            <View
              style={[
                styles.timerCircle,
                { borderColor: timerBorderColor, backgroundColor: cardBg },
              ]}
            >
              <Text style={[styles.timerText, { color: textPrimary }]}>
                {displayMinutes}:{displaySeconds}
              </Text>
            </View>

            <Text style={[styles.modeText, { color: textSecondary }]}>
              {sessionLabels[currentSession]}
            </Text>
          </View>

          {/* Controles */}
          <View style={styles.controlsContainer}>
            <Pressable
              onPress={reset}
              style={[
                styles.controlButton,
                styles.secondaryButton,
                { backgroundColor: secondaryBtnBg },
              ]}
            >
              <Ionicons
                name="refresh-outline"
                size={24}
                color={secondaryIconColor}
              />
            </Pressable>

            <Pressable
              onPress={toggleTimer}
              style={[
                styles.controlButton,
                styles.primaryButton,
                { backgroundColor: cardBg },
              ]}
            >
              <Ionicons
                name={isActive ? 'pause-outline' : 'play-outline'}
                size={36}
                color={timerBorderColor}
              />
            </Pressable>

            <Pressable
              onPress={skipSession}
              disabled={!isActive}
              style={[
                styles.controlButton,
                styles.secondaryButton,
                { backgroundColor: secondaryBtnBg },
                !isActive && { opacity: 0.4 },
              ]}
            >
              <Ionicons
                name="play-skip-forward-outline"
                size={24}
                color={secondaryIconColor}
              />
            </Pressable>
          </View>

          {/* Configuración de tiempos */}
          <View
            style={[
              styles.settings,
              {
                backgroundColor: overlayBg,
                borderColor: overlayBorder,
                borderWidth: 1,
              },
            ]}
          >
            <Text style={[styles.settingsTitle, { color: textPrimary }]}>
              Configurar tiempos (minutos)
            </Text>
            <View style={styles.inputRow}>
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: labelColor }]}>
                  Trabajo
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: textPrimary,
                      backgroundColor: isDark
                        ? 'rgba(15,23,42,0.9)'
                        : '#E5E7EB',
                    },
                  ]}
                  value={String(localConfig.work || '')}
                  onChangeText={text => handleConfigChange('work', text)}
                  onBlur={() => handleBlur('work')}
                  keyboardType="number-pad"
                  editable={!isActive}
                  placeholderTextColor={textSecondary}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: labelColor }]}>
                  Desc. corto
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: textPrimary,
                      backgroundColor: isDark
                        ? 'rgba(15,23,42,0.9)'
                        : '#E5E7EB',
                    },
                  ]}
                  value={String(localConfig.shortBreak || '')}
                  onChangeText={text => handleConfigChange('shortBreak', text)}
                  onBlur={() => handleBlur('shortBreak')}
                  keyboardType="number-pad"
                  editable={!isActive}
                  placeholderTextColor={textSecondary}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: labelColor }]}>
                  Desc. largo
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      color: textPrimary,
                      backgroundColor: isDark
                        ? 'rgba(15,23,42,0.9)'
                        : '#E5E7EB',
                    },
                  ]}
                  value={String(localConfig.longBreak || '')}
                  onChangeText={text => handleConfigChange('longBreak', text)}
                  onBlur={() => handleBlur('longBreak')}
                  keyboardType="number-pad"
                  editable={!isActive}
                  placeholderTextColor={textSecondary}
                />
              </View>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  header: {
    width: '100%',
    alignItems: 'center',
    marginTop: 4,
  },
  cyclesText: {
    fontSize: 16,
    fontWeight: '600',
    opacity: 0.9,
  },
  timerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  timerText: {
    fontSize: 64,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
    textShadowColor: 'rgba(0,0,0,0.08)',
    textShadowOffset: { width: 1, height: 2 },
    textShadowRadius: 3,
  },
  modeText: {
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  controlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    marginBottom: 16,
    gap: 24,
  },
  controlButton: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 50,
  },
  primaryButton: {
    width: 88,
    height: 88,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  secondaryButton: {
    width: 64,
    height: 64,
  },
  settings: {
    width: '100%',
    padding: 20,
    borderRadius: 16,
    marginBottom: 10,
  },
  settingsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  inputGroup: {
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    opacity: 0.9,
    marginBottom: 8,
  },
  input: {
    fontSize: 18,
    fontWeight: 'bold',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
    width: 70,
    textAlign: 'center',
  },
});

