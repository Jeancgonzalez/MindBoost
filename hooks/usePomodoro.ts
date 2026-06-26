import { useState, useEffect, useRef, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import * as Notifications from 'expo-notifications';

// --- Tipos y Configuración ---
export type SessionType = 'work' | 'shortBreak' | 'longBreak';

export interface PomodoroConfig {
  work: number;
  shortBreak: number;
  longBreak: number;
  cyclesForLongBreak: number;
}

const DEFAULT_CONFIG: PomodoroConfig = {
  work: 25,
  shortBreak: 5,
  longBreak: 15,
  cyclesForLongBreak: 4,
};

const sessionLabels: Record<SessionType, string> = {
  work: 'trabajo',
  shortBreak: 'descanso corto',
  longBreak: 'descanso largo',
};

// --- Notif handler global (una sola vez) ---
const behavior: Notifications.NotificationBehavior = {
  shouldShowAlert: true,
  shouldPlaySound: true,
  shouldSetBadge: false,
};

Notifications.setNotificationHandler({
  handleNotification: async () => behavior,
});

async function requestNotificationPermissions() {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') {
      await Notifications.requestPermissionsAsync();
    }
  } catch (e) {
    console.log('Error solicitando permisos de notificación:', e);
  }
}

// --- Hook principal ---
export function usePomodoro(initialConfig: PomodoroConfig = DEFAULT_CONFIG) {
  const [config, setConfig] = useState<PomodoroConfig>(initialConfig);
  const [secondsLeft, setSecondsLeft] = useState(initialConfig.work * 60);
  const [isActive, setIsActive] = useState(false);
  const [currentSession, setCurrentSession] = useState<SessionType>('work');
  const [cyclesCompleted, setCyclesCompleted] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const endTimestampRef = useRef<number>(0);

  // Duración de cada tipo de sesión, en segundos
  const durationMap = useCallback(
    (session: SessionType) => {
      return {
        work: config.work * 60,
        shortBreak: config.shortBreak * 60,
        longBreak: config.longBreak * 60,
      }[session];
    },
    [config]
  );

  // Notificación inmediata (no programada para el futuro)
  const presentImmediate = useCallback(
    async (title: string, body: string, sound = false) => {
      try {
        await Notifications.scheduleNotificationAsync({
          content: { title, body, sound },
          trigger: null, // siempre inmediata
        });
      } catch (e) {
        console.log('Error mostrando notificación:', e);
      }
    },
    []
  );

  // Preparar siguiente sesión según lo que terminó
  const prepareNextSession = useCallback(
    (sessionJustFinished: SessionType) => {
      setCyclesCompleted(prevCycles => {
        let newCycles = prevCycles;
        let next: SessionType = 'work';

        if (sessionJustFinished === 'work') {
          newCycles = prevCycles + 1;
          next =
            newCycles > 0 && newCycles % config.cyclesForLongBreak === 0
              ? 'longBreak'
              : 'shortBreak';
        } else if (sessionJustFinished === 'longBreak') {
          newCycles = 0;
          next = 'work';
        } else {
          // shortBreak
          next = 'work';
        }

        setCurrentSession(next);
        setSecondsLeft(durationMap(next));
        return newCycles;
      });
    },
    [config.cyclesForLongBreak, durationMap]
  );

  // Cuando la sesión termina por tiempo (no por botón)
  const sessionEndedNaturally = useCallback(
    (finishedSession: SessionType) => {
      void presentImmediate(
        '¡Sesión completada!',
        `Tu sesión de ${sessionLabels[finishedSession]} ha finalizado.`,
        true
      );

      endTimestampRef.current = 0;
      setIsActive(false);
      setSecondsLeft(0);

      prepareNextSession(finishedSession);
    },
    [presentImmediate, prepareNextSession]
  );

  const syncTime = useCallback(() => {
    if (!endTimestampRef.current) return;

    const remaining = Math.round(
      (endTimestampRef.current - Date.now()) / 1000
    );

    if (remaining <= 0) {
      sessionEndedNaturally(currentSession);
    } else {
      setSecondsLeft(remaining);
    }
  }, [currentSession, sessionEndedNaturally]);

  // Pedir permisos una sola vez
  useEffect(() => {
    requestNotificationPermissions();
  }, []);

  // Re-sincronizar al volver de background
  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      (nextAppState: AppStateStatus) => {
        if (nextAppState === 'active' && isActive) {
          syncTime();
        }
      }
    );
    return () => {
      subscription.remove();
    };
  }, [isActive, syncTime]);

  // Manejo del intervalo mientras está activo
  useEffect(() => {
    if (isActive) {
      syncTime();
      intervalRef.current = setInterval(syncTime, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isActive, syncTime]);

  // Si cambia la config o el tipo de sesión y NO está corriendo, ajustar duración base
  // 👇 ya NO depende de isActive, solo de cambios reales de config/sesión
  useEffect(() => {
    if (!isActive) {
      setSecondsLeft(durationMap(currentSession));
    }
  }, [config, currentSession, durationMap]);

  // --- Controles ---

  const startSession = useCallback(
    async (session?: SessionType) => {
      const targetSession = session ?? currentSession;

      const seconds = session
        ? durationMap(session) // si el usuario cambia de tipo explícito
        : secondsLeft > 0
        ? secondsLeft // reanudar
        : durationMap(targetSession); // estaba en 0

      if (seconds <= 0) return;

      endTimestampRef.current = Date.now() + seconds * 1000;

      // Notificación de inicio (mensaje correcto)
      void presentImmediate(
        'Sesión iniciada',
        `Tu sesión de ${sessionLabels[targetSession]} ha comenzado.`,
        false
      );

      setCurrentSession(targetSession);
      setSecondsLeft(seconds);
      setIsActive(true);
    },
    [currentSession, secondsLeft, durationMap, presentImmediate]
  );

  const pauseTimer = useCallback(async () => {
    if (!isActive) return;

    setIsActive(false);

    if (endTimestampRef.current) {
      const remaining = Math.max(
        0,
        Math.round((endTimestampRef.current - Date.now()) / 1000)
      );
      setSecondsLeft(remaining);
    }

    endTimestampRef.current = 0;
  }, [isActive]);

  const toggleTimer = useCallback(async () => {
    if (isActive) {
      await pauseTimer();
    } else {
      await startSession();
    }
  }, [isActive, pauseTimer, startSession]);

  const skipSession = useCallback(async () => {
    setIsActive(false);

    void presentImmediate(
      'Sesión saltada',
      `Has saltado la sesión de ${sessionLabels[currentSession]}.`,
      false
    );

    endTimestampRef.current = 0;
    prepareNextSession(currentSession);
  }, [currentSession, presentImmediate, prepareNextSession]);

  const reset = useCallback(async () => {
    setIsActive(false);

    setCurrentSession('work');
    setCyclesCompleted(0);
    setSecondsLeft(config.work * 60);
    endTimestampRef.current = 0;
  }, [config.work]);

  const updateConfig = useCallback((newConfig: Partial<PomodoroConfig>) => {
    // Evitar actualizar si los valores son iguales (para que no se reinicie el tiempo)
    setConfig(prev => {
      const merged: PomodoroConfig = {
        ...prev,
        ...newConfig,
      };

      if (
        merged.work === prev.work &&
        merged.shortBreak === prev.shortBreak &&
        merged.longBreak === prev.longBreak &&
        merged.cyclesForLongBreak === prev.cyclesForLongBreak
      ) {
        return prev; // no cambia el estado → no dispara efectos
      }

      return merged;
    });
  }, []);

  const displayMinutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const displaySeconds = String(secondsLeft % 60).padStart(2, '0');

  return {
    config,
    updateConfig,
    displayMinutes,
    displaySeconds,
    isActive,
    currentSession,
    cyclesCompleted,
    startSession,
    startWork: () => startSession('work'),
    startShortBreak: () => startSession('shortBreak'),
    startLongBreak: () => startSession('longBreak'),
    pauseTimer,
    toggleTimer,
    reset,
    skipSession,
  };
}


