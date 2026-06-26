// components/PomodoroTimer.tsx

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { usePomodoro } from '@/hooks/usePomodoro'; // Importamos nuestra lógica

export default function PomodoroTimer() {
  const { displayMinutes, displaySeconds, isActive, toggle, reset } = usePomodoro(25); // 25 minutos

  return (
    <View style={styles.container}>
      <View style={styles.timerContainer}>
        <Text style={styles.timerText}>{displayMinutes}:{displaySeconds}</Text>
      </View>
      <View style={styles.buttonsContainer}>
        <Pressable onPress={toggle} style={[styles.button, isActive ? styles.pauseButton : styles.startButton]}>
          <Text style={styles.buttonText}>{isActive ? 'Pausar' : 'Iniciar'}</Text>
        </Pressable>
        <Pressable onPress={reset} style={[styles.button, styles.resetButton]}>
          <Text style={styles.buttonText}>Reiniciar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderColor: '#E0E0E0',
    borderWidth: 1,
    marginBottom: 24,
    width: '100%',
  },
  timerContainer: {
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 8,
    borderColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  timerText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#1C1C1E',
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  startButton: {
    backgroundColor: '#34C759', // Verde
  },
  pauseButton: {
    backgroundColor: '#FF9500', // Naranja
  },
  resetButton: {
    backgroundColor: '#8E8E93', // Gris
  },
});