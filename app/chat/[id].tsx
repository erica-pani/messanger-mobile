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
import { useMemo } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { useState, useEffect, useRef } from 'react';
import { MessageRequest, MessageResponse } from '@/scripts/types';
import { loadChatInfo, sendMessageToSocket } from '@/scripts/chatApi';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ChatListItem =
  | { type: 'date'; id: string; label: string }
  | { type: 'message'; id: string; message: MessageResponse };

function getDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDateHeader(date: Date): string {
  const now = new Date();
  const todayKey = getDateKey(now);

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const yesterdayKey = getDateKey(yesterday);

  const key = getDateKey(date);
  if (key === todayKey) return 'Heute';
  if (key === yesterdayKey) return 'Gestern';

  return date.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function parseCustomDateTime(raw?: string): Date | null {
  if (!raw) return null;

  // Format: yyyy-MM-dd HH:mm (optional mit :ss oder T statt Leerzeichen)
  const match = raw
    .trim()
    .match(/^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2}))?$/);

  if (match) {
    const [, y, m, d, hh, mm, ss = '0'] = match;
    const date = new Date(
      Number(y),
      Number(m) - 1,
      Number(d),
      Number(hh),
      Number(mm),
      Number(ss)
    );
    return Number.isNaN(date.getTime()) ? null : date;
  }

  // Fallback für ISO-Strings mit Zeitzone (z. B. Z oder +01:00)
  const fallback = new Date(raw);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

function parseMessageDate(msg: MessageResponse): Date | null {
  const m = msg as { createdAt?: string; timestamp?: string; time?: string };
  return parseCustomDateTime(m.createdAt ?? m.timestamp ?? m.time);
}

function formatMessageTime(msg: MessageResponse): string {
  const date = parseMessageDate(msg);
  if (date) {
    return date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  }

  const rawTime = (msg as { time?: string }).time ?? '';
  const match = rawTime.match(/(\d{2}:\d{2})(?::\d{2})?$/);
  return match ? match[1] : rawTime;
}

/*Wichtiger Punkt bei handleSend

Wenn du eine lokale Nachricht anhängst,
 setze zusätzlich den aktuellen ISO-Zeitstempel 
 (z. B. createdAt: new Date().toISOString()),
  damit sie direkt unter dem „Heute“-Header landet – und time bleibt weiterhin HH:mm.
*/
export default function ChatDetailScreen() {
  const params = useLocalSearchParams<{ id?: string | string[]; groupName?: string | string[] }>();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const groupName = Array.isArray(params.groupName) ? params.groupName[0] : params.groupName;

  const [messages, setMessages] = useState<MessageResponse[]>([]);
  const [inputText, setInputText] = useState('');
  const [currentUsername, setCurrentUsername] = useState<string>('');

  const flatListRef = useRef<FlatList<ChatListItem>>(null);

  useEffect(() => {
    let isMounted = true;
    let scrollTimer: ReturnType<typeof setTimeout> | undefined;

    async function initChat() {
      if (!rawId) {
        console.log('Keine Gruppen-ID übergeben');
        return;
      }

      try {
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

  const listItems = useMemo<ChatListItem[]>(() => {
    const result: ChatListItem[] = [];
    let lastDateKey = '';

    messages.forEach((msg, index) => {
      const date = parseMessageDate(msg);
      if (date) {
        const key = getDateKey(date);
        if (key !== lastDateKey) {
          lastDateKey = key;
          result.push({
            type: 'date',
            id: `date-${key}`,
            label: formatDateHeader(date),
          });
        }
      }

      result.push({
        type: 'message',
        id: msg?.id != null ? String(msg.id) : `msg-${index}`,
        message: msg,
      });
    });

    return result;
  }, [messages]);

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed || !rawId) return;

    const newMessage: MessageRequest = {
      content: trimmed,
      groupId: Number(rawId),
      senderName: currentUsername,
    } as MessageRequest;

    // setMessages((prevMessages) => [...prevMessages, newMessage]);
    sendMessageToSocket(rawId, trimmed, currentUsername);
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
          data={listItems}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            if (item.type === 'date') {
              return (
                <View style={styles.dateHeaderContainer}>
                  <ThemedText style={styles.dateHeaderText}>{item.label}</ThemedText>
                </View>
              );
            }
          /*renderItem={({ item }) => {
            const senderName = item.sender?.username || item.senderName || 'Unbekannt';
            const isMe = Boolean(currentUsername) && senderName === currentUsername;
          */
            const msg = item.message;
            const senderName = msg.senderName || 'Unbekannt';
            const isMe = Boolean(currentUsername) && senderName === currentUsername;

            return (
              <View
                style={[
                  styles.messageBubble,
                  isMe ? styles.myMessageBubble : styles.otherMessageBubble,
                ]}
              >
                {!isMe && <ThemedText style={styles.senderName}>{senderName}</ThemedText>}

                <ThemedText style={styles.messageContent}>{msg.content ?? ''}</ThemedText>

                <ThemedText
                  style={[
                    styles.messageTime,
                    isMe ? styles.myMessageTime : styles.otherMessageTime,
                  ]}
                >
                  {formatMessageTime(msg)}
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
    dateHeaderContainer: {
    alignSelf: 'center',
    backgroundColor: '#1A1A1A',
    borderColor: '#2c2c2c',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginVertical: 10,
  },
    dateHeaderText: {
    fontSize: 12,
    color: '#b8b8b8',
  },
});