import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { collection, getDocs, query, where } from "firebase/firestore";
import { useState } from 'react';
import { Alert, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { db } from "../../firebaseConfig";

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const primaryColor = Platform.OS === 'ios' ? '#3DDC84' : '#007AFF';

  const toggleMode = () => {
    setEmail('');
    setPassword('');
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    try {
      // Buscar usuario en la colección "cuentas"
      const q = query(
        collection(db, "cuentas"),
        where("correo", "==", email),
        where("contraseña", "==", password)
      );

      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const userData = querySnapshot.docs[0].data();
        console.log("Usuario autenticado:", userData);

        // Guardar los datos del usuario en AsyncStorage
        await AsyncStorage.setItem('userName', userData.nombre || '');
        await AsyncStorage.setItem('userEmail', userData.correo || '');

        Alert.alert('Bienvenido', `Hola ${userData.nombre}`);

        toggleMode();

        // Espera un pequeño tiempo para garantizar el guardado antes de navegar
        setTimeout(() => {
        router.replace('/(tabs)');
        }, 300);
        

      } else {
        Alert.alert('Error', 'Correo o contraseña incorrectos');
      }

    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      Alert.alert('Error', 'Ocurrió un problema al iniciar sesión.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Iniciar Sesión</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons 
              name="person-circle-outline" 
              size={80} 
              color={primaryColor} 
            />
          </View>

          {/* Campo de Correo */}
          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={20} color="#8A8A8E" style={styles.inputIcon} />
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

          {/* Campo de Contraseña */}
          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#8A8A8E" style={styles.inputIcon} />
            <TextInput
              style={styles.textInput}
              placeholder="Contraseña"
              placeholderTextColor="#8A8A8E"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
              <Ionicons 
                name={showPassword ? "eye-off-outline" : "eye-outline"} 
                size={20} 
                color="#8A8A8E" 
              />
            </Pressable>
          </View>

          {/* Botón principal */}
          <Pressable 
            style={[styles.primaryButton, { backgroundColor: primaryColor }]} 
            onPress={handleLogin}
          >
            <Text style={styles.primaryButtonText}>Iniciar Sesión</Text>
          </Pressable>

          {/* Botón secundario */}
          <Pressable 
            style={styles.secondaryButton} 
            onPress={() => { toggleMode(); router.push('/registro'); }}
          >
            <Text style={styles.secondaryButtonText}>
              ¿No tienes cuenta? Regístrate
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9F9F9' },
  container: { padding: 24, flexGrow: 1, justifyContent: 'center' },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 24, color: '#000', textAlign: 'center' },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderColor: '#E0E0E0',
    borderWidth: 1,
    marginBottom: 32,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8 },
      android: { elevation: 4 },
    }),
  },
  avatar: { marginBottom: 32 },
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
  inputIcon: { marginRight: 12 },
  textInput: { flex: 1, fontSize: 16, color: '#000' },
  eyeButton: { padding: 4, marginLeft: 8 },
  primaryButton: {
    width: '100%', height: 56, borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
    marginTop: 8, marginBottom: 16,
  },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  secondaryButton: { padding: 12 },
  secondaryButtonText: { color: '#007AFF', fontSize: 14, fontWeight: '500', textAlign: 'center' },
});
