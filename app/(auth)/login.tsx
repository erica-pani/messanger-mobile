import { useEffect, useState } from "react";
import { View, TextInput, Button, Pressable, Alert } from "react-native";
import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemedText } from "@/components/themed-text";

import { loadMe, login, TOKEN_KEY } from "../../scripts/chatApi"



export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const checkToken = async () => {
      try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        if (token) {
          const me = await loadMe(); 
          if (me) {
            router.replace("/(tabs)/home");
            return;
          }
          await SecureStore.deleteItemAsync(TOKEN_KEY);
        }
      } catch (error) {
        console.error("Fehler beim Prüfen des AsyncStorage:", error);
      } finally {
        console.log("Finished checking auth.");
        setCheckingAuth(false);
      }
    };

    checkToken();
  }, []);

  const handleLoginPress = async () => {
    if (!username || !password) {
      Alert.alert("Fehler", "Bitte Benutzername und Passwort eingeben.");
      return;
    }
    console.log("Attempting login with username:", username);
    setLoading(true);
    try {
      const result = await login(username, password);
      console.log("Login result:", result);
      if (result) {
        router.replace("/(tabs)/home");
      } else {
        Alert.alert("Login fehlgeschlagen", "Benutzername oder Passwort ist falsch.");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Fehler", "Verbindung zum Server fehlgeschlagen.");
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ThemedText>Lade...</ThemedText>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>

      <View style={styles.containerWrap}>

        <View>
          <ThemedText style={styles.loginHeader}>Login</ThemedText>
        </View>

        <TextInput style={styles.textInput}
          placeholder="Username"
          value={username}
          onChangeText={setUsername}
        />

        <TextInput style={styles.textInput}
          placeholder="Passwort"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={true}
        />

        <Pressable style={styles.forgotPassword}>
          <ThemedText style={styles.forgotPasswordText}>Passwort vergessen?</ThemedText>
        </Pressable>

        <Pressable 
          style={[styles.loginButton, loading && { opacity: 0.7 }]}
          onPress={handleLoginPress}
          disabled={loading}
        >
          <ThemedText>{loading ? "Lade..." : "Login"}</ThemedText>
        </Pressable>

        <Pressable style={styles.forgotPassword}>
          <ThemedText style={styles.forgotPasswordText}>Registrieren?</ThemedText>
        </Pressable>

      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: "#0D0D0D",
    },

    containerWrap: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 30,
      backgroundColor: "#0D0D0D",
      marginTop: 140,
    },

    loginHeader: {
      lineHeight: 32,
      fontSize: 30,
    },

    textInput: {
      color: "white",
      width: 300,
      padding: 8,
      borderWidth: 0,
      borderRadius: 10,
      backgroundColor: "#1A1A1A",
    },

    forgotPassword: {
      
    },

    forgotPasswordText: {
      textDecorationLine: "underline",
      textDecorationColor: "#292929",
      color: "#292929",
    },

    loginButton: {
      width: 300,
      height: 40,
      borderRadius: 50,
      backgroundColor: "purple",

      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }

});
