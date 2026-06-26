import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Pressable,
  TextInput,
  StatusBar,
  Platform,
  ScrollView,
  Modal,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTheme } from "@/hooks/ThemeContext";
import { useMnemotecnias, MnemoSet } from "@/hooks/useMnemotecnias";

type Phase = "intro" | "setup" | "practice" | "result";
type MnemoType = "acronym" | "story";

export default function MnemotecniasScreen() {
  const router = useRouter();
  const { colorScheme } = useTheme();
  const isDark = colorScheme === "dark";

  const { sets, isLoading, createSet, updateSet, deleteSet } =
    useMnemotecnias();

  // 🎨 paleta global exacta
  const bg = isDark ? "#020617" : "#F5F7FB";
  const cardBg = isDark ? "#0B1120" : "#FFFFFF";
  const borderColor = isDark ? "#1F2937" : "#E5E7EB";
  const titleColor = isDark ? "#F9FAFB" : "#111827";
  const subtitleColor = isDark ? "#9CA3AF" : "#6B7280";
  const accent = isDark ? "#38BDF8" : "#007AFF";

  const [phase, setPhase] = useState<Phase>("intro");

  // ====== selección de tema ======
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedSet = useMemo<MnemoSet | null>(() => {
    if (!selectedId) return null;
    return sets.find((s) => s.id === selectedId) ?? null;
  }, [sets, selectedId]);

  // ====== creación de tema (modal) ======
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newItems, setNewItems] = useState<string[]>(["", "", ""]);

  const addItemInput = (
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => setter((prev) => [...prev, ""]);

  const removeItemInput = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    idx: number
  ) => setter((prev) => prev.filter((_, i) => i !== idx));

  const saveNewTheme = async () => {
    const res = await createSet(newTitle, newItems);
    if (!res.success || !res.newId) {
      Alert.alert("Error", res.message || "No se pudo crear el tema.");
      return;
    }
    setCreateOpen(false);
    setNewTitle("");
    setNewItems(["", "", ""]);
    setSelectedId(res.newId);
  };

  // ====== edición de tema (modal) ======
  const [editOpen, setEditOpen] = useState(false);
  const [editingSet, setEditingSet] = useState<MnemoSet | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editItems, setEditItems] = useState<string[]>([]);

  const openEditModal = () => {
    if (!selectedSet) return;
    setEditingSet(selectedSet);
    setEditTitle(selectedSet.title);
    setEditItems(
      selectedSet.items.length ? [...selectedSet.items] : ["", ""]
    );
    setEditOpen(true);
  };

  const saveEditTheme = async () => {
    if (!editingSet) return;
    const res = await updateSet(editingSet.id, {
      title: editTitle,
      items: editItems,
    });

    if (!res.success) {
      Alert.alert("Error", res.message || "No se pudo actualizar el tema.");
      return;
    }

    setEditOpen(false);
    setEditingSet(null);
  };

  // ====== eliminar tema ======
  const confirmDeleteTheme = (id: string, title: string) => {
    Alert.alert("Eliminar tema", `¿Seguro que quieres eliminar "${title}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          await deleteSet(id);
          if (selectedId === id) setSelectedId(null);
        },
      },
    ]);
  };

  // ====== mnemotecnia del usuario ======
  const [mnemoType, setMnemoType] = useState<MnemoType>("acronym");
  const [userMnemo, setUserMnemo] = useState("");

  // ✅ NUEVO: mostrar/ocultar la mnemotecnia en práctica
  const [showMnemoHint, setShowMnemoHint] = useState(true);

  // ====== práctica ======
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState("");

  const total = selectedSet?.items.length ?? 0;

  const startPractice = () => {
    if (!selectedSet) return;
    setPracticeIndex(0);
    setAnswers([]);
    setCurrentAnswer("");
    setShowMnemoHint(true); // ✅ al empezar siempre la mostramos
    setPhase("practice");
  };

  const submitAnswer = () => {
    const clean = currentAnswer.trim();
    if (!clean) return;

    const newAnswers = [...answers, clean];
    setAnswers(newAnswers);
    setCurrentAnswer("");

    if (practiceIndex + 1 >= total) {
      setPhase("result");
    } else {
      setPracticeIndex((i) => i + 1);
    }
  };

  const score = useMemo(() => {
    if (!selectedSet) return 0;
    let ok = 0;
    for (let i = 0; i < answers.length; i++) {
      if (answers[i].toLowerCase() === selectedSet.items[i].toLowerCase()) ok++;
    }
    return ok;
  }, [answers, selectedSet]);

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={titleColor} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={bg}
      />

      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingTop:
              Platform.OS === "android"
                ? (StatusBar.currentHeight || 8) + 10
                : 14,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={22} color={accent} />
            <Text style={[styles.backText, { color: accent }]}>Ejercicios</Text>
          </Pressable>

          <Text style={[styles.headerTitle, { color: titleColor }]}>
            Mnemotecnias guiadas
          </Text>
        </View>

        {/* INTRO */}
        {phase === "intro" && (
          <View style={[styles.card, { backgroundColor: cardBg, borderColor }]}>
            <Text style={[styles.title, { color: titleColor }]}>
              Recuerda más fácil
            </Text>
            <Text style={[styles.text, { color: subtitleColor }]}>
              Crea un tema con palabras que quieras memorizar, escribe tu
              mnemotecnia y practica recordando el orden.
            </Text>

            <Pressable
              onPress={() => setPhase("setup")}
              style={[styles.primaryBtn, { backgroundColor: accent }]}
            >
              <Text style={styles.primaryBtnText}>Empezar</Text>
            </Pressable>
          </View>
        )}

        {/* SETUP */}
        {phase === "setup" && (
          <View style={{ gap: 12 }}>
            {/* selector + crear */}
            <View style={styles.rowBetween}>
              <Text style={[styles.section, { color: titleColor }]}>
                Tus temas
              </Text>

              <Pressable
                onPress={() => setCreateOpen(true)}
                style={[styles.smallBtn, { backgroundColor: accent }]}
              >
                <Ionicons name="add" size={16} color="#fff" />
                <Text style={styles.smallBtnText}>Nuevo tema</Text>
              </Pressable>
            </View>

            {sets.length === 0 ? (
              <View
                style={[
                  styles.card,
                  { backgroundColor: cardBg, borderColor, alignItems: "center" },
                ]}
              >
                <Text style={[styles.text, { color: subtitleColor }]}>
                  Aún no tienes temas guardados.
                </Text>
                <Pressable
                  onPress={() => setCreateOpen(true)}
                  style={[styles.primaryBtn, { backgroundColor: accent }]}
                >
                  <Text style={styles.primaryBtnText}>
                    Crear mi primer tema
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View style={styles.rowWrap}>
                {sets.map((s) => {
                  const active = s.id === selectedId;
                  return (
                    <Pressable
                      key={s.id}
                      onPress={() => setSelectedId(s.id)}
                      style={[
                        styles.topicChip,
                        {
                          backgroundColor: active ? accent : cardBg,
                          borderColor,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: active ? "#fff" : titleColor,
                          fontWeight: "900",
                        }}
                      >
                        {s.title}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            )}

            {/* BOTONES EDITAR / ELIMINAR */}
            {selectedSet && (
              <View style={styles.actionsRow}>
                <Pressable
                  onPress={openEditModal}
                  style={[
                    styles.actionBtn,
                    { backgroundColor: cardBg, borderColor },
                  ]}
                >
                  <Ionicons name="pencil-outline" size={18} color={accent} />
                  <Text style={[styles.actionText, { color: titleColor }]}>
                    Editar tema
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() =>
                    confirmDeleteTheme(selectedSet.id, selectedSet.title)
                  }
                  style={[
                    styles.actionBtn,
                    { backgroundColor: cardBg, borderColor },
                  ]}
                >
                  <Ionicons name="trash-outline" size={18} color="#FF3B30" />
                  <Text style={[styles.actionText, { color: titleColor }]}>
                    Eliminar tema
                  </Text>
                </Pressable>
              </View>
            )}

            {/* palabras */}
            {selectedSet && (
              <View
                style={[styles.card, { backgroundColor: cardBg, borderColor }]}
              >
                <Text style={[styles.section, { color: titleColor }]}>
                  Palabras a memorizar
                </Text>

                {selectedSet.items.map((it, i) => (
                  <Text key={i} style={[styles.item, { color: subtitleColor }]}>
                    {i + 1}. {it}
                  </Text>
                ))}
              </View>
            )}

            {/* tipo */}
            <Text style={[styles.section, { color: titleColor }]}>
              Tipo de mnemotecnia
            </Text>

            <View style={styles.row}>
              <Pressable
                onPress={() => setMnemoType("acronym")}
                style={[
                  styles.typeBtn,
                  {
                    backgroundColor:
                      mnemoType === "acronym" ? accent : cardBg,
                    borderColor,
                  },
                ]}
              >
                <Text
                  style={{
                    color: mnemoType === "acronym" ? "#fff" : titleColor,
                    fontWeight: "900",
                  }}
                >
                  Acrónimo
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setMnemoType("story")}
                style={[
                  styles.typeBtn,
                  {
                    backgroundColor: mnemoType === "story" ? accent : cardBg,
                    borderColor,
                  },
                ]}
              >
                <Text
                  style={{
                    color: mnemoType === "story" ? "#fff" : titleColor,
                    fontWeight: "900",
                  }}
                >
                  Historia
                </Text>
              </Pressable>
            </View>

            {/* input mnemotecnia */}
            <View
              style={[styles.card, { backgroundColor: cardBg, borderColor }]}
            >
              <Text style={[styles.section, { color: titleColor }]}>
                Tu mnemotecnia
              </Text>

              <Text style={[styles.guide, { color: subtitleColor }]}>
                {mnemoType === "acronym"
                  ? "Crea una frase con las iniciales para recordar el orden."
                  : "Crea una mini historia que incluya las palabras en orden."}
              </Text>

              <TextInput
                value={userMnemo}
                onChangeText={setUserMnemo}
                placeholder="Escribe aquí..."
                placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
                style={[
                  styles.input,
                  {
                    backgroundColor: isDark ? "#0F172A" : "#F5F7FB",
                    borderColor,
                    color: titleColor,
                  },
                ]}
                multiline
              />
            </View>

            <Pressable
              onPress={startPractice}
              disabled={!selectedSet || !userMnemo.trim()}
              style={[
                styles.primaryBtn,
                {
                  backgroundColor:
                    !selectedSet || !userMnemo.trim() ? "#9CA3AF" : accent,
                },
              ]}
            >
              <Text style={styles.primaryBtnText}>Practicar</Text>
            </Pressable>

            <View style={{ height: 110 }} />
          </View>
        )}

        {/* PRACTICE */}
        {phase === "practice" && selectedSet && (
          <View style={[styles.card, { backgroundColor: cardBg, borderColor }]}>
            {/* ✅ AQUI SE MUESTRA LA MNEMOTECNIA */}
            <Pressable
              onPress={() => setShowMnemoHint((v) => !v)}
              style={[styles.mnemoToggle, { borderColor }]}
            >
              <Ionicons
                name={showMnemoHint ? "eye-off-outline" : "eye-outline"}
                size={16}
                color={subtitleColor}
              />
              <Text style={[styles.mnemoToggleText, { color: subtitleColor }]}>
                {showMnemoHint ? "Ocultar mnemotecnia" : "Mostrar mnemotecnia"}
              </Text>
            </Pressable>

            {showMnemoHint && (
              <View
                style={[
                  styles.mnemoBox,
                  {
                    backgroundColor: isDark ? "#0F172A" : "#EEF2FF",
                    borderColor,
                  },
                ]}
              >
                <Text style={[styles.mnemoLabel, { color: subtitleColor }]}>
                  Tu {mnemoType === "acronym" ? "acrónimo" : "historia"}:
                </Text>
                <Text style={[styles.mnemoText, { color: titleColor }]}>
                  {userMnemo}
                </Text>
              </View>
            )}

            <Text style={[styles.progress, { color: subtitleColor }]}>
              {practiceIndex + 1} / {total}
            </Text>

            <Text style={[styles.title, { color: titleColor }]}>
              ¿Cuál era la palabra #{practiceIndex + 1}?
            </Text>

            <TextInput
              value={currentAnswer}
              onChangeText={setCurrentAnswer}
              placeholder="Escribe la palabra..."
              placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? "#0F172A" : "#F5F7FB",
                  borderColor,
                  color: titleColor,
                  marginTop: 8,
                },
              ]}
            />

            <Pressable
              onPress={submitAnswer}
              style={[styles.primaryBtn, { backgroundColor: accent }]}
            >
              <Text style={styles.primaryBtnText}>Responder</Text>
            </Pressable>

            <Pressable onPress={() => setPhase("setup")} style={styles.link}>
              <Text style={{ color: subtitleColor }}>
                Volver a mi tema/mnemotecnia
              </Text>
            </Pressable>
          </View>
        )}

        {/* RESULT */}
        {phase === "result" && selectedSet && (
          <View style={[styles.card, { backgroundColor: cardBg, borderColor }]}>
            <Text style={[styles.title, { color: titleColor }]}>Resultado</Text>

            <Text style={[styles.text, { color: subtitleColor }]}>
              Aciertos: {score} / {total}
            </Text>

            <Text
              style={[
                styles.section,
                { color: titleColor, marginTop: 10 },
              ]}
            >
              Correctas:
            </Text>

            {selectedSet.items.map((it, i) => (
              <Text key={i} style={[styles.item, { color: subtitleColor }]}>
                {i + 1}. {it}
              </Text>
            ))}

            <Pressable
              onPress={startPractice}
              style={[styles.primaryBtn, { backgroundColor: accent }]}
            >
              <Text style={styles.primaryBtnText}>Repetir práctica</Text>
            </Pressable>

            <Pressable
              onPress={() => setPhase("setup")}
              style={[styles.secondaryBtn, { borderColor }]}
            >
              <Text style={{ color: titleColor, fontWeight: "900" }}>
                Volver
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* MODAL CREAR TEMA */}
      <Modal visible={createOpen} animationType="slide">
        <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
          <ScrollView
            contentContainerStyle={[
              styles.modalContainer,
              { paddingTop: Platform.OS === "android" ? 16 : 12 },
            ]}
          >
            <View style={styles.modalHeader}>
              <Pressable onPress={() => setCreateOpen(false)}>
                <Ionicons name="close" size={24} color={titleColor} />
              </Pressable>
              <Text style={[styles.modalTitle, { color: titleColor }]}>
                Nuevo tema
              </Text>
              <View style={{ width: 24 }} />
            </View>

            <Text style={[styles.section, { color: titleColor }]}>
              Título del tema
            </Text>
            <TextInput
              value={newTitle}
              onChangeText={setNewTitle}
              placeholder="Ej: Partes de una célula"
              placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? "#0F172A" : "#F5F7FB",
                  borderColor,
                  color: titleColor,
                },
              ]}
            />

            <Text style={[styles.section, { color: titleColor, marginTop: 8 }]}>
              Palabras en orden
            </Text>

            <View style={{ gap: 8 }}>
              {newItems.map((val, idx) => (
                <View key={idx} style={styles.itemRow}>
                  <TextInput
                    value={val}
                    onChangeText={(t) =>
                      setNewItems((prev) =>
                        prev.map((p, i) => (i === idx ? t : p))
                      )
                    }
                    placeholder={`Palabra #${idx + 1}`}
                    placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
                    style={[
                      styles.input,
                      {
                        flex: 1,
                        backgroundColor: isDark ? "#0F172A" : "#F5F7FB",
                        borderColor,
                        color: titleColor,
                      },
                    ]}
                  />

                  {newItems.length > 2 && (
                    <Pressable onPress={() => removeItemInput(setNewItems, idx)}>
                      <Ionicons name="remove-circle" size={22} color="#FF3B30" />
                    </Pressable>
                  )}
                </View>
              ))}
            </View>

            <Pressable
              onPress={() => addItemInput(setNewItems)}
              style={styles.addWordBtn}
            >
              <Ionicons name="add-circle" size={20} color={accent} />
              <Text style={{ color: accent, fontWeight: "900" }}>
                Agregar palabra
              </Text>
            </Pressable>

            <Pressable
              onPress={saveNewTheme}
              style={[styles.primaryBtn, { backgroundColor: accent }]}
            >
              <Text style={styles.primaryBtnText}>Guardar tema</Text>
            </Pressable>

            <View style={{ height: 80 }} />
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* MODAL EDITAR TEMA */}
      <Modal visible={editOpen} animationType="slide">
        <SafeAreaView style={[styles.safeArea, { backgroundColor: bg }]}>
          <ScrollView
            contentContainerStyle={[
              styles.modalContainer,
              { paddingTop: Platform.OS === "android" ? 16 : 12 },
            ]}
          >
            <View style={styles.modalHeader}>
              <Pressable onPress={() => setEditOpen(false)}>
                <Ionicons name="close" size={24} color={titleColor} />
              </Pressable>
              <Text style={[styles.modalTitle, { color: titleColor }]}>
                Editar tema
              </Text>
              <View style={{ width: 24 }} />
            </View>

            <Text style={[styles.section, { color: titleColor }]}>
              Título del tema
            </Text>
            <TextInput
              value={editTitle}
              onChangeText={setEditTitle}
              placeholder="Título"
              placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? "#0F172A" : "#F5F7FB",
                  borderColor,
                  color: titleColor,
                },
              ]}
            />

            <Text style={[styles.section, { color: titleColor, marginTop: 8 }]}>
              Palabras en orden
            </Text>

            <View style={{ gap: 8 }}>
              {editItems.map((val, idx) => (
                <View key={idx} style={styles.itemRow}>
                  <TextInput
                    value={val}
                    onChangeText={(t) =>
                      setEditItems((prev) =>
                        prev.map((p, i) => (i === idx ? t : p))
                      )
                    }
                    placeholder={`Palabra #${idx + 1}`}
                    placeholderTextColor={isDark ? "#6B7280" : "#9CA3AF"}
                    style={[
                      styles.input,
                      {
                        flex: 1,
                        backgroundColor: isDark ? "#0F172A" : "#F5F7FB",
                        borderColor,
                        color: titleColor,
                      },
                    ]}
                  />

                  {editItems.length > 2 && (
                    <Pressable onPress={() => removeItemInput(setEditItems, idx)}>
                      <Ionicons name="remove-circle" size={22} color="#FF3B30" />
                    </Pressable>
                  )}
                </View>
              ))}
            </View>

            <Pressable
              onPress={() => addItemInput(setEditItems)}
              style={styles.addWordBtn}
            >
              <Ionicons name="add-circle" size={20} color={accent} />
              <Text style={{ color: accent, fontWeight: "900" }}>
                Agregar palabra
              </Text>
            </Pressable>

            <Pressable
              onPress={saveEditTheme}
              style={[styles.primaryBtn, { backgroundColor: accent }]}
            >
              <Text style={styles.primaryBtnText}>Guardar cambios</Text>
            </Pressable>

            <View style={{ height: 80 }} />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },

  container: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  backBtn: { flexDirection: "row", alignItems: "center" },
  backText: { fontSize: 15, fontWeight: "900", marginLeft: 2 },
  headerTitle: { fontSize: 18, fontWeight: "900" },

  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },

  title: { fontSize: 20, fontWeight: "900", textAlign: "center" },
  text: { fontSize: 14, lineHeight: 20, textAlign: "center" },
  section: { fontSize: 14, fontWeight: "900" },
  guide: { fontSize: 13, marginBottom: 6 },

  item: { fontSize: 14, marginTop: 2 },

  row: { flexDirection: "row", gap: 8 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rowWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },

  topicChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
  },

  actionsRow: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
  },
  actionText: { fontSize: 13, fontWeight: "900" },

  typeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
  },

  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    minHeight: 48,
  },

  primaryBtn: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  primaryBtnText: { color: "#fff", fontWeight: "900", fontSize: 16 },

  secondaryBtn: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
    borderWidth: 1,
  },

  link: { marginTop: 10, alignItems: "center" },

  progress: {
    fontSize: 13,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 4,
  },

  smallBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  smallBtnText: { color: "#fff", fontWeight: "900", fontSize: 12 },

  modalContainer: { paddingHorizontal: 16, gap: 10 },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  modalTitle: { fontSize: 18, fontWeight: "900" },

  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  addWordBtn: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  // ✅ NUEVO: mnemotecnia visible en práctica
  mnemoToggle: {
    alignSelf: "flex-end",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  mnemoToggleText: { fontSize: 12, fontWeight: "800" },

  mnemoBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  mnemoLabel: { fontSize: 12, fontWeight: "900" },
  mnemoText: { fontSize: 14, fontWeight: "700", lineHeight: 20 },
});



