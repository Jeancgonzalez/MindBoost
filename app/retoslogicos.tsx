import { useTheme } from "@/hooks/ThemeContext";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Dimensions,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

type Level = "facil" | "medio" | "dificil";
type Difficulty = "easy" | "medium" | "hard";

const LEVEL_TO_DIFF: Record<Level, Difficulty> = {
  facil: "easy",
  medio: "medium", 
  dificil: "hard",
};

const TIME_BY_LEVEL: Record<Level, number> = {
  facil: 300,  // 5 minutos
  medio: 600,  // 10 minutos
  dificil: 900, // 15 minutos
};

export default function RetosLogicos() {
  const { colorScheme } = useTheme();
  const isDark = colorScheme === "dark";

  // 🎨 Paleta global exacta
  const bg = isDark ? "#020617" : "#F5F7FB";
  const cardBg = isDark ? "#0B1120" : "#FFFFFF";
  const borderColor = isDark ? "#1F2937" : "#E5E7EB";
  const titleColor = isDark ? "#F9FAFB" : "#111827";
  const subtitleColor = isDark ? "#9CA3AF" : "#6B7280";
  const accent = isDark ? "#38BDF8" : "#007AFF";
  const danger = isDark ? "#EF4444" : "#DC2626";
  const success = isDark ? "#10B981" : "#059669";

  const [puzzle, setPuzzle] = useState<string | null>(null);
  const [solution, setSolution] = useState<string | null>(null);
  const [board, setBoard] = useState<string[]>(Array(81).fill(""));
  const [selected, setSelected] = useState<number | null>(null);
  const [level, setLevel] = useState<Level>("medio");
  const difficulty = LEVEL_TO_DIFF[level];
  const [secondsLeft, setSecondsLeft] = useState<number>(TIME_BY_LEVEL.medio);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<any>(null);
  const [showLevelChangeModal, setShowLevelChangeModal] = useState(false);
  const [pendingLevel, setPendingLevel] = useState<Level | null>(null);
  const [showTimeUpModal, setShowTimeUpModal] = useState(false);

  const screen = Dimensions.get('window');
  const boardSize = Math.min(screen.width - 40, 350);

  useEffect(() => {
    cargarSudoku(difficulty);
    return cleanupTimer;
  }, []);

  // ✅ CORREGIDO: Actualizar el tiempo cuando cambia el nivel
  useEffect(() => {
    if (puzzle) { // Solo actualizar si ya hay un puzzle cargado
      const total = TIME_BY_LEVEL[level];
      setSecondsLeft(total);
    }
  }, [level]); // Se ejecuta cuando cambia el nivel

  useEffect(() => {
    if (secondsLeft <= 0 && running) {
      onTimeUp();
    }
  }, [secondsLeft, running]);

  function cleanupTimer() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }

  async function cargarSudoku(diff: Difficulty) {
    cleanupTimer();
    setRunning(false);
    setShowTimeUpModal(false);

    try {
      const res = await fetch("https://youdosudoku.com/api/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          difficulty: diff,
          solution: true,
          array: false,
        }),
      });

      const data = await res.json();
      setPuzzle(data.puzzle);
      setSolution(data.solution);

      const initial = data.puzzle
        .split("")
        .map((c: string) => (c === "." || c === "0" ? "" : c));

      setBoard(initial);
      setSelected(null);

      // ✅ CORREGIDO: Usar el tiempo de la dificultad actual, no del nivel anterior
      const total = TIME_BY_LEVEL[level];
      setSecondsLeft(total);

      startTimer();
    } catch (err) {
      Alert.alert("Error", "No se pudo obtener Sudoku. Reintenta.");
      console.error(err);
    }
  }

  function startTimer() {
    cleanupTimer();
    setRunning(true);

    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          cleanupTimer();
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  }

  function onTimeUp() {
    cleanupTimer();
    setRunning(false);
    setShowTimeUpModal(true);
  }

  function formatTime(sec: number) {
    const mm = Math.floor(sec / 60).toString().padStart(2, "0");
    const ss = (sec % 60).toString().padStart(2, "0");
    return `${mm}:${ss}`;
  }

  function onCellChange(text: string, idx: number) {
    if (!running) return;
    
    const val = text.replace(/[^1-9]/g, "").slice(0, 1);
    setBoard((prev) => {
      const copy = [...prev];
      copy[idx] = val;
      return copy;
    });
  }

  function isGiven(idx: number) {
    if (!puzzle) return false;
    const char = puzzle[idx];
    return char !== "." && char !== "0";
  }

  function cellIsWrong(idx: number) {
    if (!solution) return false;
    const val = board[idx];
    if (!val || val === "0") return false;
    return val !== solution[idx];
  }

  function isCompleteAndCorrect() {
    if (!solution) return false;
    for (let i = 0; i < 81; i++) {
      const v = board[i];
      if (v === "" || v !== solution[i]) return false;
    }
    return true;
  }

  function onValidatePress() {
    if (isCompleteAndCorrect()) {
      cleanupTimer();
      setRunning(false);
      Alert.alert("¡Ganaste!", "¡Sudoku resuelto correctamente!");
    } else {
      Alert.alert("Aún no", "El Sudoku está incompleto o hay errores.");
    }
  }

  function handleLevelChange(lvl: Level) {
    if (level !== lvl) {
      const hasProgress = board.some((cell, index) => 
        !isGiven(index) && cell !== ""
      );
      
      if (hasProgress && running) {
        setPendingLevel(lvl);
        setShowLevelChangeModal(true);
      } else {
        // ✅ CORREGIDO: Primero actualizar el nivel, luego cargar el sudoku
        setLevel(lvl);
        // El useEffect se encargará de actualizar el secondsLeft
        cargarSudoku(LEVEL_TO_DIFF[lvl]);
      }
    }
  }

  function confirmLevelChange() {
    if (pendingLevel) {
      setLevel(pendingLevel);
      cargarSudoku(LEVEL_TO_DIFF[pendingLevel]);
    }
    setShowLevelChangeModal(false);
    setPendingLevel(null);
  }

  function cancelLevelChange() {
    setShowLevelChangeModal(false);
    setPendingLevel(null);
  }

  function renderCell(idx: number) {
    const row = Math.floor(idx / 9);
    const col = idx % 9;
    const blockRow = Math.floor(row / 3);
    const blockCol = Math.floor(col / 3);

    const isSel = selected === idx;
    const inSameRow = selected !== null && Math.floor(selected / 9) === row;
    const inSameCol = selected !== null && selected % 9 === col;
    const inSameBlock = selected !== null && 
      Math.floor(selected / 27) === blockRow && 
      Math.floor((selected % 9) / 3) === blockCol;

    const given = isGiven(idx);
    const wrong = cellIsWrong(idx);
    const editable = !given && running;

    // 🎨 Colores dinámicos según el tema
    let backgroundColor = cardBg;
    if (isSel) backgroundColor = isDark ? "#1E3A8A" : "#e3f2fd";
    else if (inSameRow || inSameCol || inSameBlock) backgroundColor = isDark ? "#1F2937" : "#f3f3f3";
    if (given) backgroundColor = isDark ? "#111827" : "#f5f5f5";
    if (wrong) backgroundColor = isDark ? "#7F1D1D" : "#ffebee";
    if (!running) backgroundColor = isDark ? "#1F2937" : "#f8f9fa";

    const cellBorderColor = isDark ? "#374151" : "#000000";

    return (
      <TouchableOpacity
        key={idx}
        activeOpacity={0.8}
        style={[
          styles.cell,
          {
            backgroundColor,
            borderColor: cellBorderColor,
            borderTopWidth: row === 0 ? 2 : (row % 3 === 0 ? 2 : 1),
            borderLeftWidth: col === 0 ? 2 : (col % 3 === 0 ? 2 : 1),
            borderRightWidth: col === 8 ? 2 : 1,
            borderBottomWidth: row === 8 ? 2 : 1,
          },
        ]}
        onPress={() => {
          if (editable) setSelected(idx);
        }}
      >
        <TextInput
          value={board[idx]}
          onChangeText={(t) => onCellChange(t, idx)}
          keyboardType="number-pad"
          maxLength={1}
          editable={editable}
          style={[
            styles.cellInput,
            given ? {
              color: isDark ? "#F9FAFB" : "#000000",
              fontWeight: "700",
            } : {
              color: accent,
              fontWeight: "600",
            },
            wrong && {
              color: danger,
              fontWeight: "600",
            },
            !running && {
              color: isDark ? "#9CA3AF" : "#666666",
            }
          ]}
          textAlign="center"
          selectionColor="transparent"
          onFocus={() => {
            if (editable) setSelected(idx);
          }}
          caretHidden={true}
        />
      </TouchableOpacity>
    );
  }

  function renderGrid() {
    const cells = [];
    for (let i = 0; i < 81; i++) cells.push(renderCell(i));
    return (
      <View style={[
        styles.gridContainer, 
        { 
          width: boardSize, 
          height: boardSize,
          borderColor: isDark ? "#374151" : "#000000",
          backgroundColor: cardBg,
        }
      ]}>
        <View style={styles.grid}>
          {cells}
        </View>
      </View>
    );
  }

  // 🎨 Estilos dinámicos
  const dynamicStyles = {
    container: {
      backgroundColor: bg,
    },
    title: {
      color: titleColor,
    },
    levelContainer: {
      backgroundColor: isDark ? "#1F2937" : "#f8f9fa",
    },
    levelButtonText: {
      color: isDark ? "#9CA3AF" : "#666666",
    },
    levelButtonTextActive: {
      color: "#FFFFFF",
    },
    timerText: {
      color: titleColor,
    },
    hint: {
      color: subtitleColor,
    },
    modalContent: {
      backgroundColor: cardBg,
    },
    modalTitle: {
      color: titleColor,
    },
    modalMessage: {
      color: subtitleColor,
    },
    modalButtonCancel: {
      backgroundColor: isDark ? "#1F2937" : "#f8f9fa",
      borderColor: isDark ? "#374151" : "#dee2e6",
    },
    modalButtonCancelText: {
      color: titleColor,
    },
  };

  return (
    <SafeAreaView style={[styles.container, dynamicStyles.container]}>
      <Text style={[styles.title, dynamicStyles.title]}>Sudoku — Reto Lógico</Text>

      <View style={[styles.levelContainer, dynamicStyles.levelContainer]}>
        {(["facil", "medio", "dificil"] as Level[]).map((lvl) => (
          <TouchableOpacity
            key={lvl}
            style={[
              styles.levelButton,
              level === lvl && [styles.levelButtonActive, { backgroundColor: accent }],
            ]}
            onPress={() => handleLevelChange(lvl)}
          >
            <Text style={[
              styles.levelButtonText, 
              dynamicStyles.levelButtonText,
              level === lvl && dynamicStyles.levelButtonTextActive
            ]}>
              {lvl === "facil" ? "Fácil" : lvl === "medio" ? "Medio" : "Difícil"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Contador de tiempo (sin barra de progreso) */}
      <View style={styles.timerSection}>
        <Text style={[styles.timerText, dynamicStyles.timerText]}>
          {formatTime(secondsLeft)}
        </Text>
        <Text style={[styles.levelIndicator, dynamicStyles.hint]}>
          Tiempo establecido aleatoriamente demuestra tu habilidad lógica antes de que se acabe el tiempo.
        </Text>
      </View>

      <View style={styles.boardContainer}>
        {renderGrid()}
      </View>

      <View style={styles.controls}>
        <TouchableOpacity
          style={[
            styles.controlButton,
            { backgroundColor: running ? accent : success }
          ]}
          onPress={() => {
            if (!running) {
              startTimer();
            } else {
              cleanupTimer();
              setRunning(false);
            }
          }}
        >
          <Text style={styles.controlButtonText}>
            {running ? "Pausar" : "Iniciar"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.controlButton, { backgroundColor: accent }]} 
          onPress={onValidatePress}
        >
          <Text style={styles.controlButtonText}>Validar</Text>
        </TouchableOpacity>
      </View>

      <Text style={[styles.hint, dynamicStyles.hint]}>
        {running 
          ? "Toca una celda para seleccionarla. Los números incorrectos se marcan en rojo."
          : "Juego pausado. Presiona 'Iniciar' para continuar."
        }
      </Text>

      {/* Modal para cambio de nivel */}
      <Modal
        visible={showLevelChangeModal}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, dynamicStyles.modalContent]}>
            <Text style={[styles.modalTitle, dynamicStyles.modalTitle]}>
              Cambiar de nivel
            </Text>
            <Text style={[styles.modalMessage, dynamicStyles.modalMessage]}>
              Tienes un juego en progreso. ¿Quieres comenzar un nuevo Sudoku {pendingLevel === "facil" ? "fácil" : pendingLevel === "medio" ? "medio" : "difícil"}?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, dynamicStyles.modalButtonCancel]}
                onPress={cancelLevelChange}
              >
                <Text style={dynamicStyles.modalButtonCancelText}>Continuar</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalButtonConfirm, { backgroundColor: accent }]}
                onPress={confirmLevelChange}
              >
                <Text style={styles.modalButtonConfirmText}>Nuevo Juego</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal cuando se acaba el tiempo */}
      <Modal
        visible={showTimeUpModal}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, dynamicStyles.modalContent]}>
            <Text style={[styles.modalTitle, dynamicStyles.modalTitle]}>
              ¡Tiempo Agotado!
            </Text>
            <Text style={[styles.modalMessage, dynamicStyles.modalMessage]}>
              El tiempo se ha acabado. ¿Quieres intentar con un nuevo Sudoku?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, dynamicStyles.modalButtonCancel]}
                onPress={() => setShowTimeUpModal(false)}
              >
                <Text style={dynamicStyles.modalButtonCancelText}>Ver Tablero</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.modalButtonConfirm, { backgroundColor: accent }]}
                onPress={() => cargarSudoku(difficulty)}
              >
                <Text style={styles.modalButtonConfirmText}>Nuevo Sudoku</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  levelContainer: {
    flexDirection: "row",
    marginBottom: 20,
    borderRadius: 10,
    padding: 4,
  },
  levelButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  levelButtonActive: {
    // backgroundColor se define dinámicamente
  },
  levelButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  timerSection: {
    width: "100%",
    marginBottom: 20,
    alignItems: "center",
  },
  timerText: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 4,
  },
  levelIndicator: {
    fontSize: 12,
    fontWeight: "500",
    textAlign: "center",
  },
  boardContainer: {
    marginBottom: 20,
    alignItems: "center",
  },
  gridContainer: {
    borderWidth: 2,
    borderRadius: 4,
    overflow: "hidden",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: "100%",
    height: "100%",
  },
  cell: {
    width: "11.111%",
    height: "11.111%",
    justifyContent: "center",
    alignItems: "center",
  },
  cellInput: {
    width: "100%",
    height: "100%",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    textAlignVertical: "center",
    includeFontPadding: false,
    padding: 0,
    margin: 0,
  },
  controls: {
    flexDirection: "row",
    justifyContent: "center",
    width: "100%",
    marginBottom: 16,
    gap: 12,
  },
  controlButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    maxWidth: 150,
    alignItems: "center",
  },
  controlButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  hint: {
    fontSize: 12,
    textAlign: "center",
    lineHeight: 16,
    paddingHorizontal: 20,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    borderRadius: 12,
    padding: 20,
    width: "100%",
    maxWidth: 300,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  modalMessage: {
    fontSize: 14,
    marginBottom: 20,
    textAlign: "center",
    lineHeight: 20,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  modalButtonConfirm: {
    // backgroundColor se define dinámicamente
  },
  modalButtonConfirmText: {
    color: "white",
    fontWeight: "600",
  },
});