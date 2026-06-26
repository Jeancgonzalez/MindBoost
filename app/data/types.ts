/**
 * Representa el progreso de estudio de una única tarjeta.
 * Esta estructura es clave para la lógica de repetición espaciada (SRS).
 */
export interface FlashcardProgress {
  lastReviewedAt: string | null; // Fecha ISO de la última revisión para saber cuándo se vio por última vez.
  intervalDays: number;          // El número de días que deben pasar antes de la próxima revisión.
  easeFactor: number;            // Un multiplicador que ajusta qué tan rápido aumenta el intervalo (más alto = más fácil).
  repetitions: number;           // Conteo de cuántas veces seguidas se ha acertado la tarjeta.
}

/**
 * Define la estructura de una única tarjeta de memoria (flashcard).
 * Es la unidad básica de estudio.
 */
export interface Flashcard {
  id: string;                      // Identificador único (UUID v4) para diferenciar cada tarjeta.
  front: string;                   // Contenido del anverso (la pregunta o el término).
  back: string;                    // Contenido del reverso (la respuesta o definición).
  hints?: string[];                // Pistas opcionales para ayudar al usuario.
  tags?: string[];                 // Etiquetas para filtrar y organizar tarjetas por temas.
  difficulty: 1 | 2 | 3;           // Dificultad percibida: 1 (fácil), 2 (medio), 3 (difícil).
  imageUrl?: string;               // URL opcional para una imagen de apoyo visual.
  audioUrl?: string;               // URL opcional para un clip de audio (pronunciación, etc.).
}

/**
 * Representa un conjunto completo o "mazo" de flashcards.
 * Es el contenedor principal que agrupa las tarjetas relacionadas.
 */
export interface FlashcardSet {
  id: string;                      // Identificador único (UUID v4) para el mazo.
  title: string;                   // Título del mazo para identificarlo en la lista.
  description: string;             // Descripción corta sobre el contenido del mazo.
  language: string;                // Idioma o tema principal (ej. "Python", "Español", "Biología").
  cards: Flashcard[];              // El array que contiene todas las tarjetas del mazo.
  progress: Record<string, FlashcardProgress>; // Un objeto que mapea el ID de cada tarjeta con su progreso de estudio.
  createdAt: string;               // Fecha ISO de cuándo se creó el mazo.
  updatedAt: string;               // Fecha ISO de la última modificación para seguimiento.
}

/**
 * Define un tipo estándar para los resultados de las operaciones (crear, eliminar, etc.).
 * Esto permite devolver un estado claro (éxito/fallo) y un mensaje al UI.
 */
export type OperationResult = {
  success: boolean;  // `true` si la operación fue exitosa, `false` si falló.
  message?: string; // Mensaje opcional para mostrar al usuario (ej. "Mazo creado" o "Error: el título no puede estar vacío").
};
