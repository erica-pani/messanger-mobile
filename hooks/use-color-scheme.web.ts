import { useColorScheme as useRNColorScheme } from 'react-native';

/**
 * To support static rendering, this value needs to be re-calculated on the client side for web
 */
export function useColorScheme() {
  const colorScheme = useRNColorScheme();

  // Da Expo-Router / React Native Web das Farbschema mittlerweile 
  // stabil verarbeiten kann, reicht in den meisten modernen Setups 
  // ein direkter Fallback völlig aus, ohne useEffect und setState.
  return colorScheme ?? 'light';
}
