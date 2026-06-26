# MindBoost 📱🧠

## Descripción general

MindBoost es una aplicación móvil desarrollada en **React Native con Expo** que ayuda a estudiantes y personas que desean mejorar su productividad, concentración y memoria durante sus sesiones de estudio.

La app está pensada para:

- Estudiantes universitarios
- Personas que preparan exámenes o trabajos
- Cualquier usuario que quiera organizar mejor su tiempo y entrenar sus habilidades cognitivas

MindBoost integra herramientas como temporizador Pomodoro, flashcards, ejercicios de memoria y retos lógicos, junto con un asistente tipo chatbot, en una interfaz sencilla y cómoda de usar.

---

## Funcionalidades principales

- **Pantalla principal / navegación**
  - Acceso rápido a los módulos mediante una barra de navegación inferior con iconos y nombres claros.

- **Módulo Pomodoro**
  - Temporizador para sesiones de estudio y descanso.
  - Favorece la concentración en bloques de tiempo y la gestión de pausas.

- **Módulo de Flashcards**
  - Listas de tarjetas para repasar conceptos clave.
  - Navegación simple entre tarjetas pensada para memorización rápida.

- **Ejercicios cognitivos**
  - **Memoria numérica**: juego para entrenar la memoria de corto plazo.
  - **Retos lógicos**: ejercicios para estimular el razonamiento y la concentración.

- **Chatbot (ZenBot)**
  - Asistente básico que acompaña al usuario con mensajes y apoyo durante el estudio.

- **Perfil / Configuración**
  - Ajustes básicos del usuario.
  - Activación de tema claro/oscuro para adaptarse al entorno y preferencias del usuario.

---

## Tecnologías utilizadas

- **React Native** con **Expo**
- Lenguaje: **JavaScript / TypeScript** (según corresponda en el proyecto)
- Navegación mediante **Expo Router**
- Librerías y herramientas principales:
  - `@expo/vector-icons` para iconos
  - Hooks y contextos personalizados para gestionar estado global (tema, datos de módulos, etc.)

*(Puedes añadir aquí cualquier otra librería importante que estés usando.)*

---

## Instalación y ejecución

1. **Clonar el repositorio**

   ```bash
   git clone https://github.com/AlanOssa/MindBoost.git
   cd MindBoost
   npm install
   npx expo start
   ```
   ---

## Diseño y usabilidad

- **Diseño responsivo**
  - Uso de Flexbox y contenedores adaptativos para que la interfaz se ajuste a diferentes tamaños de pantalla.
  - Uso de `ScrollView` u otros contenedores desplazables en pantallas con bastante contenido.

- **Principios de usabilidad aplicados**
  - Navegación consistente mediante barra inferior (bottom tab) con secciones claramente identificadas.
  - Distribución limpia del contenido para evitar sobrecarga visual.
  - Botones con textos y acciones directas, evitando pasos innecesarios.
  - Tema oscuro/claro para mejorar la legibilidad según el entorno del usuario.

- **Optimización y experiencia de usuario (UX)**
  - Componentes reutilizables para tarjetas, botones y layouts, lo que facilita el mantenimiento y coherencia visual.
  - Organización modular del código en carpetas como `app`, `components`, `hooks`, etc.
  - Preparada para escalar añadiendo nuevas funciones o tipos de ejercicios sin romper la estructura existente.


## Autor(es)

- **[Alan Ossa]** – Rol principal en el desarrollo.
- **[Bayron Stiven Torres]** – Rol de diseño.
- **[Jean Carlos]** – Rol de backend.

Repositorio Original: [https://github.com/AlanOssa/MindBoost](https://github.com/AlanOssa/MindBoost)
