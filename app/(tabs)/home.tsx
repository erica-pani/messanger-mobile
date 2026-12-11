import { Image } from 'expo-image';
import { StyleSheet, View, Pressable, TextInput, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { connectWebSocket, disconnectWebSocket, fetchGroups } from '@/scripts/chatApi';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Group, Message } from '@/scripts/types';

export default function HomeScreen() {
  const [chats, setChats] = useState<Group[]>([]);
  const router = useRouter();

  useEffect(() => {
    let isMounted = true;

    async function initHome() {
      try {
        const data = await fetchGroups();
        const groupsList = Array.isArray(data) ? data : [];

        if (isMounted) {
          setChats(groupsList);
        }

        connectWebSocket((newMessage: Message) => {
          if (!isMounted || !newMessage) return;

          setChats((prevChats) =>
            prevChats.map((chat) =>
              String(chat.id) === String(newMessage.groupId)
                ? { ...chat, lastSendMessage: newMessage }
                : chat
            )
          );
        });
      } catch (err) {
        console.log('Fehler beim Laden im HomeScreen:', err);
      }
    }

    initHome();

    return () => {
      isMounted = false;
      disconnectWebSocket?.();
    };
  }, []);

  const handleOpenChat = (item: Group) => {
    if (!item?.id) {
      console.log('Gruppe hat keine gültige ID:', item);
      return;
    }

    router.push({
      pathname: '/chat/[id]',
      params: {
        id: String(item.id),
        groupName: item.name ?? 'Chat',
      },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER OBEN */}
      <View style={styles.topHeader}>
        <Pressable style={styles.rightButtons}>
          <Image
            source={require('../../assets/images/newGroupIcon.png')}
            style={styles.icons}
          />
        </Pressable>

        <View style={styles.rightButtons}>
          <Pressable>
            <Image
              source={require('../../assets/images/addFriendIcon.png')}
              style={styles.icons}
            />
          </Pressable>

          <Pressable>
            <Image
              source={require('../../assets/images/newGroupIcon.png')}
              style={styles.icons}
            />
          </Pressable>
        </View>
      </View>

      {/* UNTERER HEADER: "Chats" */}
      <View style={styles.sectionHeader}>
        <ThemedText style={styles.sectionTitle}>Chats</ThemedText>
      </View>

      {/* SEARCH BAR */}
      <View style={styles.searchContainer}>
        <TextInput
          placeholder="Search"
          placeholderTextColor="#888"
          style={styles.searchInput}
        />
      </View>

      {/* CHAT LISTE */}
      <FlatList
        data={chats}
        keyExtractor={(item, index) => (item?.id != null ? String(item.id) : `group-${index}`)}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => handleOpenChat(item)}
            style={styles.chatItem}
          >
            <View style={styles.avatar} />
            <View style={styles.chatTextContainer}>
              <ThemedText>{item.name ?? 'Unbenannte Gruppe'}</ThemedText>
              <ThemedText style={styles.lastSendMessage}>
                {item.lastSendMessage?.content || ''}
              </ThemedText>
            </View>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    paddingLeft: 16,
    paddingRight: 16,
    paddingBottom: 20,
  },
  rightButtons: {
    flexDirection: 'row',
    gap: 16,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 28,
    lineHeight: 32,
    fontWeight: 'bold',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  searchInput: {
    padding: 8,
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: '#1A1A1A',
    color: '#fff',
  },
  chatItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderColor: '#2c2c2c71',
    backgroundColor: '#0D0D0D',
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatTextContainer: {
    flex: 1,
  },
  icons: {
    height: 25,
    width: 25,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#791baf',
    marginRight: 12,
  },
  lastSendMessage: {
    color: '#888',
    fontSize: 14,
    marginTop: 2,
  },
});