import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { Flashcard } from '@/app/data/types';

// Define las propiedades que el componente recibirá.
type FlashcardFormProps = {
  initialData?: Flashcard | null; // Datos iniciales si se está editando una tarjeta.
  onSubmit: (cardData: Omit<Flashcard, 'id'>) => void; // Función a llamar al enviar el formulario.
  onCancel: () => void; // Función a llamar para cerrar el formulario.
};

/**
 * Un formulario reutilizable para crear y editar tarjetas (flashcards).
 * Se presenta dentro de un modal.
 */
export const FlashcardForm: React.FC<FlashcardFormProps> = ({ initialData, onSubmit, onCancel }) => {
  // Estados para cada campo del formulario.
  const [front, setFront] = useState(initialData?.front || '');
  const [back, setBack] = useState(initialData?.back || '');
  const [tags, setTags] = useState(initialData?.tags?.join(', ') || '');
  const [difficulty, setDifficulty] = useState<1 | 2 | 3>(initialData?.difficulty || 1);
  const [error, setError] = useState('');
  
  // Función para manejar el envío del formulario.
  const handleSubmit = () => {
    // Validación básica: anverso y reverso no pueden estar vacíos.
    if (!front.trim() || !back.trim()) {
      setError('El anverso y el reverso son obligatorios.');
      return;
    }
    setError(''); // Limpia el error si la validación es exitosa.
    
    // Llama a la función `onSubmit` del componente padre con los datos del formulario.
    onSubmit({
      front,
      back,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean), // Convierte el string de tags a un array.
      difficulty,
    });
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 50 }}>
        <Text style={styles.modalTitle}>{initialData ? 'Editar Tarjeta' : 'Nueva Tarjeta'}</Text>
        
        <Text style={styles.label}>Anverso (Pregunta)</Text>
        <TextInput
          style={styles.input}
          value={front}
          onChangeText={setFront}
          placeholder="Ej: ¿Cuál es la capital de Colombia?"
          multiline
        />
        
        <Text style={styles.label}>Reverso (Respuesta)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={back}
          onChangeText={setBack}
          placeholder="Ej: Bogotá D.C."
          multiline
        />
        
        <Text style={styles.label}>Etiquetas (separadas por comas)</Text>
        <TextInput
          style={styles.input}
          value={tags}
          onChangeText={setTags}
          placeholder="Ej: geografía, capitales, sudamérica"
        />
        
        <Text style={styles.label}>Dificultad</Text>
        <View style={styles.difficultyContainer}>
          {(['Fácil', 'Medio', 'Difícil'] as const).map((level, index) => (
            <Pressable
              key={level}
              style={[styles.difficultyButton, difficulty === (index + 1) && styles.difficultyButtonSelected]}
              onPress={() => setDifficulty((index + 1) as 1 | 2 | 3)}
            >
              <Text style={[styles.difficultyButtonText, difficulty === (index + 1) && styles.difficultyButtonTextSelected]}>{level}</Text>
            </Pressable>
          ))}
        </View>
        
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        
        <View style={styles.buttonRow}>
          <Pressable style={[styles.button, styles.cancelButton]} onPress={onCancel}>
              <Text style={[styles.buttonText, { color: '#000'}]}>Cancelar</Text>
          </Pressable>
          <Pressable style={[styles.button, styles.submitButton]} onPress={handleSubmit}>
              <Text style={styles.buttonText}>{initialData ? 'Actualizar' : 'Crear'}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
    container: { 
      padding: 20, 
      flex: 1, 
      backgroundColor: '#F9F9F9' 
    },
    modalTitle: { 
      fontSize: 24, 
      fontWeight: 'bold', 
      textAlign: 'center', 
      marginBottom: 24,
      color: '#1c1c1e'
    },
    label: { 
      fontSize: 16, 
      fontWeight: '500', 
      marginBottom: 8, 
      color: '#333' 
    },
    input: {
      backgroundColor: '#FFFFFF',
      borderWidth: 1,
      borderColor: '#DDD',
      borderRadius: 10,
      paddingHorizontal: 15,
      paddingVertical: 12,
      fontSize: 16,
      marginBottom: 18,
    },
    textArea: {
      minHeight: 120,
      textAlignVertical: 'top',
    },
    difficultyContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 24,
    },
    difficultyButton: {
      flex: 1,
      padding: 12,
      borderRadius: 10,
      borderWidth: 1.5,
      borderColor: '#007AFF',
      alignItems: 'center',
      marginHorizontal: 4,
    },
    difficultyButtonSelected: {
      backgroundColor: '#007AFF',
    },
    difficultyButtonText: {
      color: '#007AFF',
      fontWeight: '600',
    },
    difficultyButtonTextSelected: {
      color: '#FFFFFF',
    },
    buttonRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 20,
    },
    button: {
      flex: 1,
      paddingVertical: 16,
      borderRadius: 12,
      alignItems: 'center',
      marginHorizontal: 5,
    },
    cancelButton: {
      backgroundColor: '#E5E5EA',
    },
    submitButton: {
      backgroundColor: '#007AFF',
    },
    buttonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600',
    },
    errorText: {
      color: '#FF3B30',
      textAlign: 'center',
      marginBottom: 12,
      fontSize: 14,
      fontWeight: '500'
    },
});