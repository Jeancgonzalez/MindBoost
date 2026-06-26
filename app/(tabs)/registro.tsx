import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { addDoc, collection } from "firebase/firestore";
import { useState } from 'react';
import { Alert, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { db } from "../../firebaseConfig";

export default function PerfilScreen() {
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // Estado para mostrar/ocultar contraseña

  const primaryColor = Platform.OS === 'ios' ? '#3DDC84' : '#007AFF';

  const toggleMode = () => {
    setUserName('');
    setEmail('');
    setPassword('');
  };

  const handleSubmit = async () => {
    if (!userName || !email || !password) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    try {
      // Agregar documento a la colección "cuentas"
      await addDoc(collection(db, "cuentas"), {
        nombre: userName,
        correo: email,
        contraseña: password
      });

      Alert.alert('Éxito', 'Registrado exitosamente');
      console.log('Guardado:', { userName, email, password });
      
    } catch (error) {
      console.error("Error al guardar en Firebase:", error);
      Alert.alert('Error', 'No se pudo registrar. Intenta de nuevo.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>
          Regístrate
        </Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons 
              name="person-circle-outline" 
              size={80} 
              color={primaryColor} 
            />
          </View>

          {/* Campo de Nombre - CORREGIDO: value={userName} */}
          <View style={styles.inputContainer}>
            <Ionicons 
              name="person-outline" 
              size={20} 
              color="#8A8A8E" 
              style={styles.inputIcon} 
            />
            <TextInput
              style={styles.textInput}
              placeholder="Nombre de usuario"
              placeholderTextColor="#8A8A8E"
              value={userName} 
              onChangeText={setUserName}
              autoCapitalize="words"
            />
          </View>

          {/* Campo de Correo */}
          <View style={styles.inputContainer}>
            <Ionicons 
              name="mail-outline" 
              size={20} 
              color="#8A8A8E" 
              style={styles.inputIcon} 
            />
            <TextInput
              style={styles.textInput}
              placeholder="Correo electrónico"
              placeholderTextColor="#8A8A8E"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          </View>

          {/* Campo de Contraseña con opción para ver/ocultar */}
          <View style={styles.inputContainer}>
            <Ionicons 
              name="lock-closed-outline" 
              size={20} 
              color="#8A8A8E" 
              style={styles.inputIcon} 
            />
            <TextInput
              style={styles.textInput}
              placeholder="Contraseña"
              placeholderTextColor="#8A8A8E"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword} 
              
              autoCapitalize="none"
            />
            {/* Botón para mostrar/ocultar contraseña */}
            <Pressable 
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeButton}
            >
              <Ionicons 
                name={showPassword ? "eye-off-outline" : "eye-outline"} 
                size={20} 
                color="#8A8A8E" 
              />
            </Pressable>
          </View>

          {/* Botón Principal */}
          <Pressable 
            style={[styles.primaryButton, { backgroundColor: primaryColor }]}
            onPress={handleSubmit}
          >
            <Text style={styles.primaryButtonText}>
              Registrarse
            </Text>
          </Pressable>

          {/* Botón Secundario para cambiar modo */}
          <Pressable style={styles.secondaryButton} onPress={() =>{ toggleMode(); router.push('/login');}}>
            <Text style={styles.secondaryButtonText}>
              ¿Ya tienes cuenta? Inicia sesión
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { 
    flex: 1, 
    backgroundColor: '#F9F9F9' 
  },
  container: { 
    padding: 24, 
    flexGrow: 1, 
    justifyContent: 'center' 
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 24,
    color: '#000',
    textAlign: 'center',
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderColor: '#E0E0E0',
    borderWidth: 1,
    marginBottom: 32,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  avatar: {
    marginBottom: 32,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 16,
    width: '100%',
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
  },
  eyeButton: {
    padding: 4,
    marginLeft: 8,
  },
  primaryButton: {
    width: '100%',
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    padding: 12,
  },
  secondaryButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});