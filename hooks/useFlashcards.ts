import { useState, useCallback, useRef, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Flashcard, FlashcardSet, OperationResult } from "@/app/data/types";
import { useFocusEffect } from "expo-router";

const STORAGE_KEY = "MB_FLASHCARD_SETS_v1";
export const MAX_CARDS_PER_SET = 50;

const generateUUID = () =>
  "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });

const nowISO = () => new Date().toISOString();

export const useFlashcards = () => {
  const [sets, setSets] = useState<FlashcardSet[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // ✅ referencia al estado más reciente (evita stale state)
  const setsRef = useRef<FlashcardSet[]>([]);
  useEffect(() => {
    setsRef.current = sets;
  }, [sets]);

  const loadSetsFromStorage = useCallback(async () => {
    setIsLoading(true);
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) setSets(parsed);
        else setSets([]);
      } else {
        setSets([]);
      }
    } catch (e) {
      console.error("Failed to load sets:", e);
      setSets([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSetsFromStorage();
    }, [loadSetsFromStorage])
  );

  const saveSets = useCallback(async (updatedSets: FlashcardSet[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSets));
      setSets(updatedSets);
      return { success: true } as OperationResult;
    } catch (e) {
      console.error("Failed to save sets:", e);
      return {
        success: false,
        message: "No se pudieron guardar los cambios.",
      } as OperationResult;
    }
  }, []);

  // -----------------------
  // ✅ SETS
  // -----------------------
  const createSet = useCallback(
    async (
      title: string,
      description: string,
      language: string
    ): Promise<OperationResult & { newSetId?: string }> => {
      const cleanTitle = title.trim();
      if (!cleanTitle) {
        return { success: false, message: "El título no puede estar vacío." };
      }

      const newSet: FlashcardSet = {
        id: generateUUID(),
        title: cleanTitle,
        description: description.trim(),
        language: language?.trim() || "General",
        cards: [],
        progress: {},
        createdAt: nowISO(),
        updatedAt: nowISO(),
      };

      const updated = [...setsRef.current, newSet];
      const result = await saveSets(updated);
      return { ...result, newSetId: newSet.id };
    },
    [saveSets]
  );

  const updateSet = useCallback(
    async (
      setId: string,
      updates: Partial<Pick<FlashcardSet, "title" | "description">>
    ): Promise<OperationResult> => {
      const updated = setsRef.current.map((s) =>
        s.id === setId
          ? {
              ...s,
              title: updates.title?.trim() ?? s.title,
              description: updates.description?.trim() ?? s.description,
              updatedAt: nowISO(),
            }
          : s
      );
      return saveSets(updated);
    },
    [saveSets]
  );

  const deleteSet = useCallback(
    async (setId: string): Promise<OperationResult> => {
      const updated = setsRef.current.filter((s) => s.id !== setId);
      return saveSets(updated);
    },
    [saveSets]
  );

  const duplicateSet = useCallback(
    async (setId: string): Promise<OperationResult> => {
      const original = setsRef.current.find((s) => s.id === setId);
      if (!original) return { success: false, message: "Mazo no encontrado." };

      const duplicated: FlashcardSet = {
        ...original,
        id: generateUUID(),
        title: `${original.title} (Copia)`,
        cards: original.cards.map((c) => ({
          ...c,
          id: generateUUID(),
        })),
        createdAt: nowISO(),
        updatedAt: nowISO(),
      };

      const updated = [...setsRef.current, duplicated];
      return saveSets(updated);
    },
    [saveSets]
  );

  // -----------------------
  // ✅ CARDS
  // -----------------------
  const createCard = useCallback(
    async (
      setId: string,
      cardData: Omit<Flashcard, "id">
    ): Promise<OperationResult> => {
      const front = cardData.front?.trim();
      const back = cardData.back?.trim();

      if (!front || !back) {
        return {
          success: false,
          message: "La tarjeta debe tener pregunta y respuesta.",
        };
      }

      const updated = setsRef.current.map((s) => {
        if (s.id !== setId) return s;

        if (s.cards.length >= MAX_CARDS_PER_SET) return s;

        const newCard: Flashcard = {
          id: generateUUID(),
          front,
          back,
        };

        return {
          ...s,
          cards: [...s.cards, newCard],
          updatedAt: nowISO(),
        };
      });

      return saveSets(updated);
    },
    [saveSets]
  );

  const updateCard = useCallback(
    async (
      setId: string,
      cardId: string,
      updates: Partial<Flashcard>
    ): Promise<OperationResult> => {
      const updated = setsRef.current.map((s) => {
        if (s.id !== setId) return s;

        const idx = s.cards.findIndex((c) => c.id === cardId);
        if (idx === -1) return s;

        const newCards = [...s.cards];
        newCards[idx] = {
          ...newCards[idx],
          ...updates,
          front: updates.front?.trim() ?? newCards[idx].front,
          back: updates.back?.trim() ?? newCards[idx].back,
        };

        return {
          ...s,
          cards: newCards,
          updatedAt: nowISO(),
        };
      });

      return saveSets(updated);
    },
    [saveSets]
  );

  const deleteCard = useCallback(
    async (setId: string, cardId: string): Promise<OperationResult> => {
      const updated = setsRef.current.map((s) =>
        s.id === setId
          ? {
              ...s,
              cards: s.cards.filter((c) => c.id !== cardId),
              updatedAt: nowISO(),
            }
          : s
      );

      return saveSets(updated);
    },
    [saveSets]
  );

  return {
    sets,
    isLoading,
    createSet,
    updateSet,
    deleteSet,
    duplicateSet,
    createCard,
    updateCard,
    deleteCard,
    refreshSets: loadSetsFromStorage,
  };
};

