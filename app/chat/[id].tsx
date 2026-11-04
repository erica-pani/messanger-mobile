import { useLocalSearchParams } from 'expo-router';
import { View, TextInput, Pressable, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { useState, useEffect } from 'react';
import { Group, User } from '@/scripts/types';

type Message = {
  id: number;
  content: string;
  color: string;
  time: string;
  groupId: number;
  sender: User;
  group: Group;
};

export default function ChatDetailScreen() {
  const { id, groupName } = useLocalSearchParams(); // Fängt die Gruppen-ID und den Namen ab
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");

  useEffect(() => {
    // Hier kannst du messages für die Gruppe mit der ID laden
    // Entweder aus deinem chatCache oder via fetch-Request an dein Backend (z.B. /groups/{id}/messages)
  }, [id]);

  const sendMessage = () => {
    // Logik zum Senden einer Nachricht
    setInputText("");
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header mit Gruppennamen */}
      <View style={styles.header}>
        <ThemedText style={styles.headerTitle}>{groupName || "Chat"}</ThemedText>
      </View>

      {/* Nachrichten Liste */}
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.messageBubble}>
            <ThemedText style={{ color: '#fff' }}>{item.content}</ThemedText>
          </View>
        )}
        contentContainerStyle={styles.messageList}
      />

      {/* Eingabefeld unten */}
      <View style={styles.inputContainer}>
        <TextInput 
          placeholder="Nachricht schreiben..."
          placeholderTextColor="#888"
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
        />
        <Pressable onPress={sendMessage} style={styles.sendButton}>
          <ThemedText style={{ color: '#fff' }}>Senden</ThemedText>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0D0D0D" },
  header: { padding: 16, borderBottomWidth: 1, borderColor: "#2c2c2c71" },
  headerTitle: { fontSize: 20, fontWeight: "bold" },
  messageList: { padding: 16 },
  messageBubble: { backgroundColor: "#1A1A1A", padding: 12, borderRadius: 8, marginBottom: 8, maxWidth: '80%' },
  inputContainer: { flexDirection: "row", padding: 16, alignItems: "center", gap: 8 },
  input: { flex: 1, backgroundColor: "#1A1A1A", color: "#fff", padding: 10, borderRadius: 20 },
  sendButton: { backgroundColor: "#791baf", paddingVertical: 10, paddingHorizontal: 16, borderRadius: 20 }
});