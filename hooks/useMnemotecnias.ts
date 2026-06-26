import { useCallback, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";

export type MnemoSet = {
  id: string;
  title: string;
  items: string[]; // palabras a memorizar
  createdAt: string;
  updatedAt: string;
};

type OperationResult = { success: boolean; message?: string; newId?: string };

const STORAGE_KEY = "MB_MNEMO_SETS_v1";

// UUID simple (igual al de tus flashcards)
const generateUUID = () =>
  "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });

export const useMnemotecnias = () => {
  const [sets, setSets] = useState<MnemoSet[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadFromStorage = useCallback(async () => {
    setIsLoading(true);
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setSets(JSON.parse(stored));
      } else {
        setSets([]);
      }
    } catch (e) {
      console.error("useMnemotecnias load error:", e);
      setSets([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Recarga cada vez que entras a la pantalla
  useFocusEffect(
    useCallback(() => {
      loadFromStorage();
    }, [loadFromStorage])
  );

  const saveAll = useCallback(async (nextSets: MnemoSet[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextSets));
      setSets(nextSets);
      return { success: true } as OperationResult;
    } catch (e) {
      console.error("useMnemotecnias save error:", e);
      return { success: false, message: "No se pudo guardar." } as OperationResult;
    }
  }, []);

  const createSet = useCallback(
    async (title: string, items: string[]): Promise<OperationResult> => {
      const cleanTitle = title.trim();
      const cleanItems = items.map((i) => i.trim()).filter(Boolean);

      if (!cleanTitle) return { success: false, message: "El título es obligatorio." };
      if (cleanItems.length < 2)
        return { success: false, message: "Agrega al menos 2 palabras." };

      const now = new Date().toISOString();
      const newSet: MnemoSet = {
        id: generateUUID(),
        title: cleanTitle,
        items: cleanItems,
        createdAt: now,
        updatedAt: now,
      };

      const next = [...sets, newSet];
      const res = await saveAll(next);
      return { ...res, newId: newSet.id };
    },
    [sets, saveAll]
  );

  const updateSet = useCallback(
    async (setId: string, updates: Partial<Pick<MnemoSet, "title" | "items">>) => {
      const next = sets.map((s) =>
        s.id === setId
          ? {
              ...s,
              ...updates,
              title: updates.title?.trim() ?? s.title,
              items: updates.items ? updates.items.map((i) => i.trim()).filter(Boolean) : s.items,
              updatedAt: new Date().toISOString(),
            }
          : s
      );

      return saveAll(next);
    },
    [sets, saveAll]
  );

  const deleteSet = useCallback(
    async (setId: string) => {
      const next = sets.filter((s) => s.id !== setId);
      return saveAll(next);
    },
    [sets, saveAll]
  );

  return {
    sets,
    isLoading,
    refreshSets: loadFromStorage,
    createSet,
    updateSet,
    deleteSet,
  };
};
