import { useState, useEffect } from "react";
import { Appearance, ColorSchemeName } from "react-native";

// Hook personalizado que permite leer y cambiar el modo de color
export function useColorScheme() {
  const [colorScheme, setColorScheme] = useState<ColorSchemeName>(
    Appearance.getColorScheme() || "light"
  );

  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setColorScheme(colorScheme);
    });
    return () => subscription.remove();
  }, []);

  return { colorScheme, setColorScheme };
}
