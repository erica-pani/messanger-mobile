import { useState } from "react";
import { View, TextInput, Button } from "react-native";
import { ThemedView } from '@/components/themed-view';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";

export default function Login() {
  const [username, setUsername] = useState("");

  const handleLogin = async () => {
    await AsyncStorage.setItem("username", username);
    router.replace("/"); 
  };

  return (
    <SafeAreaView style={styles.container}>
      <TextInput style={styles.textInput}
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
      />
      <Button title="Login" onPress={handleLogin} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: "white",
    },

    textInput: {
        backgroundColor: "black"
    }

});
