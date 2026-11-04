import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { Slot, Redirect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";

import { useColorScheme } from '@/hooks/use-color-scheme';

//export const unstable_settings = {
//  anchor: '(tabs)',
//};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  console.log("isLoggedIn STATE:", isLoggedIn);

  useEffect(() => {
    async function checkLogin() {
      const username = await AsyncStorage.getItem("username");
      console.log("USERNAME FROM ASYNCSTORAGE:", username);
      setIsLoggedIn(!!username);
    }
    checkLogin();
  }, []);

  if (isLoggedIn === null) {
  return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}> 
      <Stack screenOptions={{headerShown: false}}>
        {isLoggedIn ? (
          <>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
          </>
        ) : (
          <Stack.Screen name="(auth)" />
        )}
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
