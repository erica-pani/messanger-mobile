import { useLocalSearchParams } from 'expo-router';
import {
  View,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { useState, useEffect, useRef } from 'react';
import { Message } from '@/scripts/types';
import { loadChatInfo, loadMe, sendMessageToSocket } from '@/scripts/chatApi';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ChatDetailScreen() {
  const params = useLocalSearchParams<{ id?: string | string[]; groupName?: string | string[] }>();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const groupName = Array.isArray(params.groupName) ? params.groupName[0] : params.groupName;

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [currentUsername, setCurrentUsername] = useState<string>('');

  const flatListRef = useRef<FlatList<Message>>(null);

  useEffect(() => {
    let isMounted = true;
    let scrollTimer: ReturnType<typeof setTimeout> | undefined;

    async function initChat() {
      console.log("OPEN GROUP:")
      if (!rawId) {
        console.log('Keine Gruppen-ID übergeben');
        return;
      }

      try {
        await loadMe();
        const username = await AsyncStorage.getItem('username');
        if (isMounted && username) {
          setCurrentUsername(username);
        }

        const data = await loadChatInfo(rawId);
        // Falls loadChatInfo ein Objekt statt eines Arrays liefert, hier anpassen (z. B. data?.messages)
        const loadedMessages = Array.isArray(data) ? data : [];

        if (isMounted) {
          setMessages(loadedMessages);
          scrollTimer = setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
          }, 100);
        }
      } catch (e) {
        console.log('Fehler beim Laden des Chats:', e);
      }
    }

    initChat();

    return () => {
      isMounted = false;
      if (scrollTimer) clearTimeout(scrollTimer);
    };
  }, [rawId]);

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed || !rawId) return;

    const newMessage: Message = {
      id: Date.now(),
      content: trimmed,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      groupId: Number(rawId),
      senderName: currentUsername,
      sender: currentUsername ? { username: currentUsername } : undefined,
    } as Message;

    setMessages((prevMessages) => [...prevMessages, newMessage]);
    //sendMessageToSocket(rawId, trimmed, currentUsername);
    setInputText('');

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header mit Gruppennamen */}
        <View style={styles.header}>
          <ThemedText style={styles.headerTitle}>{groupName || 'Chat'}</ThemedText>
        </View>

        {/* Nachrichten Liste */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item, index) => (item?.id != null ? String(item.id) : `msg-${index}`)}
          renderItem={({ item }) => {
            const senderName = item.sender?.username || item.senderName || 'Unbekannt';
            const isMe = Boolean(currentUsername) && senderName === currentUsername;

            return (
              <View
                style={[
                  styles.messageBubble,
                  isMe ? styles.myMessageBubble : styles.otherMessageBubble,
                ]}
              >
                {!isMe && <ThemedText style={styles.senderName}>{senderName}</ThemedText>}

                <ThemedText style={styles.messageContent}>{item.content ?? ''}</ThemedText>

                <ThemedText
                  style={[
                    styles.messageTime,
                    isMe ? styles.myMessageTime : styles.otherMessageTime,
                  ]}
                >
                  {item.time ?? ''}
                </ThemedText>
              </View>
            );
          }}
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
          <Pressable onPress={handleSend} style={styles.sendButton}>
            <ThemedText style={{ color: '#fff' }}>Senden</ThemedText>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  flex: { flex: 1 },
  header: { padding: 16, borderBottomWidth: 1, borderColor: '#2c2c2c71' },
  headerTitle: { fontSize: 20, fontWeight: 'bold' },
  messageList: { padding: 16 },
  messageBubble: {
    backgroundColor: '#1A1A1A',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    maxWidth: '80%',
    alignSelf: 'flex-start',
  },
  otherMessageBubble: {
    backgroundColor: '#1A1A1A',
    alignSelf: 'flex-start',
  },
  myMessageBubble: {
    backgroundColor: '#791baf',
    alignSelf: 'flex-end',
  },
  senderName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#791baf',
    marginBottom: 4,
  },
  messageContent: {
    color: '#fff',
    fontSize: 15,
    marginBottom: 6,
  },
  messageTime: {
    fontSize: 10,
    color: '#888',
    alignSelf: 'flex-start',
  },
  myMessageTime: {
    alignSelf: 'flex-end',
    color: '#e0d0f5',
  },
  otherMessageTime: {
    alignSelf: 'flex-start',
  },
  inputContainer: { flexDirection: 'row', padding: 16, alignItems: 'center', gap: 8 },
  input: {
    flex: 1,
    backgroundColor: '#1A1A1A',
    color: '#fff',
    padding: 10,
    borderRadius: 20,
  },
  sendButton: {
    backgroundColor: '#791baf',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
});