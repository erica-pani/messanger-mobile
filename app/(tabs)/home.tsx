import { Image } from 'expo-image';
import { StyleSheet, View, Pressable, TextInput, FlatList, Alert, ActivityIndicator, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { connectWebSocket, disconnectWebSocket, fetchGroups, loadMe } from '@/scripts/chatApi';
import { fetchFriends, fetchIncomingFriendRequests, handleRequestReply, sendFriendRequest } from '@/scripts/friendRequestScript';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Group, Message, User } from '@/scripts/types';
import { BlurView } from 'expo-blur';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface FriendRequestItem {
  id: string;
  sender: User;
  receiver: User; 
}

interface FriendshipItem {
  id: string;
  user1: User;
  user2: User;
}

type ScreenMode = 'chats' | 'friendRequest' | 'groupCreation';

export default function HomeScreen() {
  const [chats, setChats] = useState<Group[]>([]);
  const [mode, setMode] = useState<ScreenMode>('chats');
  const [currentUid, setCurrentUid] = useState<string>('');
  const [targetUserId, setTargetUserId] = useState('');
  const [friendRequests, setFriendRequests] = useState<FriendRequestItem[]>([]);
  const [friends, setFriends] = useState<FriendshipItem[]>([]);
  const [isSendingRequest, setIsSendingRequest] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [isGroupModalVisible, setIsGroupModalVisible] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);

  const router = useRouter();

  useEffect(() => {
    let isMounted = true;

    async function initHome() {
      try {
        await loadMe(); // Ensure the user is loaded before fetching groups
        const storedUid =
          (await AsyncStorage.getItem('uid')) ??
          (await AsyncStorage.getItem('userId')) ??
          (await AsyncStorage.getItem('username')) ??
          '';
        if (isMounted) {
          setCurrentUid(storedUid);
        }
        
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

  useEffect(() => {
    if (mode !== 'friendRequest') return;

    let isMounted = true;

    async function loadFriendRequests() {
      try {
        const incoming = await fetchIncomingFriendRequests();
        //setFriendRequests(incoming ?? []);
        if (isMounted) {
          setFriendRequests(Array.isArray(incoming) ? incoming : []);
        }
      } catch (err) {
        console.log('Fehler beim Laden der Freundschaftsanfragen:', err);
      }
    }

    loadFriendRequests();

    return () => {
      isMounted = false;
    };
  }, [mode]);

  useEffect(() => {
    if (mode !== 'groupCreation') return;

    let isMounted = true;

    async function loadFriends() {
      try {
        const incoming = await fetchFriends();

        if (isMounted) {
          setFriends(Array.isArray(incoming) ? incoming : []);
        }

      } catch (err){
         console.log(err);
      }
    }

    loadFriends();
  }, [mode]);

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

  const handleSendFriendRequest = async () => {
    setIsSendingRequest(true);
    try {
      await sendFriendRequest(targetUserId);
    } catch (error) {
      console.log(error);
    }
    setIsSendingRequest(false);
  };

  const handleAcceptRequest = async (request: FriendRequestItem) => {
    try {
      if (request.id){
        return await handleRequestReply(request.id, true);
      }
    } catch (error){
      console.log(error);
    }
  };

  const handleRejectRequest = async (request: FriendRequestItem) => {
    try {
      if (request.id){
        return await handleRequestReply(request.id, false);
      }
    } catch (error){
      console.log(error);
    }
  };

  const toggleUserSelection = (userId: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleGroupCreation = async (name: string) => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert('Fehler', 'Bitte gib einen Gruppennamen ein.');
      return;
    }
    if (selectedUserIds.length === 0) {
      Alert.alert('Fehler', 'Wähle mindestens einen Benutzer aus.');
      return;
    }

    setIsCreatingGroup(true);
    try {
      // Passe den API-Aufruf an dein Backend an (erwartet z. B. { id, name }
      /*
      if (!createdGroup?.id) {
        Alert.alert('Fehler', 'Gruppe konnte nicht erstellt werden.');
        return;
      }

      setChats((prev) => [createdGroup, ...prev]);
      setIsGroupModalVisible(false);
      setGroupName('');
      setSelectedUserIds([]);
      setMode('chats');

      handleOpenChat(createdGroup);
    } catch (error) {
      console.log('Fehler beim Erstellen der Gruppe:', error);
      Alert.alert('Fehler', 'Die Gruppe konnte nicht erstellt werden.');
      */
    } finally {
      setIsCreatingGroup(false);
    }
  };

  const renderListContent = () => {
  switch (mode) {
    case 'friendRequest':
      return (
        <FlatList
          data={friendRequests}
          keyExtractor={(item) => String(item.id)}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <ThemedText style={styles.emptyText}>
                Keine offenen Freundschaftsanfragen
              </ThemedText>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.chatItem}>
              <View style={styles.avatar} />
              <View style={styles.chatTextContainer}>
                <ThemedText>{item.sender?.username ?? item.sender?.id}</ThemedText>
                <ThemedText style={styles.lastSendMessage}>
                  ID: {item.sender?.id}
                </ThemedText>
              </View>
              <View style={styles.actionButtons}>
                <Pressable
                  onPress={() => handleAcceptRequest(item)}
                  style={styles.acceptButton}
                >
                  <ThemedText style={styles.actionButtonText}>
                    Annehmen
                  </ThemedText>
                </Pressable>
                <Pressable
                  onPress={() => handleRejectRequest(item)}
                  style={styles.rejectButton}
                >
                  <ThemedText style={styles.actionButtonText}>
                    Ablehnen
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          )}
        />
      );

    case 'groupCreation':
      return (
        <FlatList
          data={friends} // z. B. deine Freundesliste zur Auswahl
          keyExtractor={(item) => String(item.id)}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <ThemedText style={styles.emptyText}>
                Keine Freunde gefunden
              </ThemedText>
            </View>
          }
          renderItem={({ item }) => {
            const isSelected = selectedUserIds.includes(item.id);
            return (
              <Pressable
                onPress={() => toggleUserSelection(item.id)}
                style={[
                  styles.chatItem,
                  isSelected && styles.selectedItem
                ]}
              >
                <View style={styles.avatar} />
                <View style={styles.chatTextContainer}>
                  <ThemedText>{String(item.user1.id) === currentUid ? item.user2.username : item.user1.username}</ThemedText>
                </View>
                <ThemedText>{isSelected ? '✓' : '+'}</ThemedText>
              </Pressable>
            );
          }}
        />
      );

    case 'chats':
    default:
      return (
        <FlatList
          data={chats}
          keyExtractor={(item, index) =>
            item?.id != null ? String(item.id) : `group-${index}`
          }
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
      );
    }
  };



  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER OBEN */}
      <View style={styles.topHeader}>
        <Pressable
          onPress={() => setMode('chats')}
          style={[
            styles.iconCircleButton,
            mode === 'chats' && styles.activeIconCircleButton
          ]}
        >
          <Image
            source={require('../../assets/images/chat-icon.svg')}
            style={styles.icons}
          />
        </Pressable>

        <View style={styles.rightButtons}>
          <Pressable 
            onPress={() => setMode('friendRequest')}
            style={[
              styles.iconCircleButton,
              mode === 'friendRequest' && styles.activeIconCircleButton
            ]}
          >
            <Image
              source={require('../../assets/images/add-friend-icon.svg')}
              style={styles.icons}
            />
          </Pressable>

          <Pressable
            onPress={() => setMode('groupCreation')}
            style={[
              styles.iconCircleButton,
              mode === 'groupCreation' && styles.activeIconCircleButton
            ]}
          >
            <Image
              source={require('../../assets/images/new-group-icon.svg')}
              style={styles.icons}
            />
          </Pressable>
        </View>
      </View>

      {/* UNTERER HEADER */}
      <View style={styles.sectionHeader}>
        <ThemedText style={styles.sectionTitle}>
          {mode === 'friendRequest'
            ? 'Freundschaftsanfrage'
            : mode === 'groupCreation'
            ? 'Neue Gruppe'
            : 'Chats'}
        </ThemedText>
      </View>

      {/* SUCHLEISTE / ID-EINGABE */}
      <View style={styles.searchContainer}>
        {mode === 'friendRequest' ? (
          <View style={styles.friendInputRow}>
            <TextInput
              value={targetUserId}
              onChangeText={setTargetUserId}
              placeholder="User-ID eingeben"
              placeholderTextColor="#888"
              autoCapitalize="none"
              style={[styles.searchInput, styles.friendInput]}
            />
            <Pressable
              onPress={handleSendFriendRequest}
              disabled={isSendingRequest}
              style={styles.sendButton}
            >
              <ThemedText style={styles.sendButtonText}>
                {isSendingRequest ? '...' : 'Senden'}
              </ThemedText>
            </Pressable>
          </View>
        ) : (
          <TextInput
            placeholder={mode === 'groupCreation' ? "Username" : "Search"}
            placeholderTextColor="#888"
            style={styles.searchInput}
          />
        )}
      </View>

      {/* HAUPTLISTE: ENTWEDER FREUNDSCHAFTSANFRAGEN ODER CHATS */}
      {renderListContent()}

      {/* UNTEN MITTIG: ERSTELLEN-BUTTON IM GROUP-CREATION-MODUS */}
      {mode === 'groupCreation' && selectedUserIds.length > 0 && (
        <View style={styles.createFooter}>
          <Pressable
            onPress={() => setIsGroupModalVisible(true)}
            style={styles.createFabButton}
          >
            <ThemedText style={styles.createFabText}>
              Erstellen ({selectedUserIds.length})
            </ThemedText>
          </Pressable>
        </View>
      )}

      {/* MODAL MIT BLUR-HINTERGRUND FÜR GRUPPENNAMEN */}
      <Modal
        visible={isGroupModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsGroupModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <BlurView intensity={45} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={styles.modalDimLayer} />

          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Pressable
                onPress={() => setIsGroupModalVisible(false)}
                hitSlop={10}
                style={styles.closeButton}
              >
                <ThemedText style={styles.closeButtonText}>✕</ThemedText>
              </Pressable>
              <ThemedText style={styles.modalTitle}>Neue Gruppe</ThemedText>
              <View style={{ width: 28 }} />
            </View>

            <TextInput
              value={groupName}
              onChangeText={setGroupName}
              placeholder="Gruppenname eingeben"
              placeholderTextColor="#888"
              style={styles.modalInput}
              autoFocus
            />

            <Pressable
              onPress={() => handleGroupCreation(groupName)}
              disabled={isCreatingGroup}
              style={[
                styles.modalSubmitButton,
                isCreatingGroup && { opacity: 0.7 },
              ]}
            >
              {isCreatingGroup ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <ThemedText style={styles.modalSubmitText}>Erstellen</ThemedText>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* EIGENE UID UNTEN RECHTS */}
      {mode === 'friendRequest' && (
        <View style={styles.uidFooter}>
          <ThemedText style={styles.uidText}>
            UID: {currentUid || 'unbekannt'}
          </ThemedText>
        </View>
      )}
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
  friendInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  friendInput: {
    flex: 1,
  },
  sendButton: {
    backgroundColor: '#791baf',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  sendButtonText: {
    color: '#fff',
    fontWeight: '600',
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
  iconCircleButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  activeIconCircleButton: {
    backgroundColor: '#2A2A2A', // hebt sich dezent vom #0D0D0D-Hintergrund ab
    // Optional für einen lila Akzent wie dein Send-Button:
    // backgroundColor: '#791baf33',
    // borderWidth: 1,
    // borderColor: '#791baf',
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
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptButton: {
    backgroundColor: '#2e7d32',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  rejectButton: {
    backgroundColor: '#8e2424',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    color: '#888',
  },
  uidFooter: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: 'flex-end',
  },
  uidText: {
    color: '#888',
    fontSize: 12,
  },
  selectedItem: {
    backgroundColor: '#791baf26', // dezenter Lila-Schimmer über #0D0D0D
    borderLeftWidth: 3,
    borderLeftColor: '#791baf',
  },
  createFooter: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  createFabButton: {
    backgroundColor: '#791baf',
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 999,
  },
  createFabText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalDimLayer: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#161616',
    borderRadius: 16,
    padding: 18,
    gap: 16,
    borderWidth: 1,
    borderColor: '#2d2d2d',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  modalInput: {
    backgroundColor: '#222',
    color: '#fff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  modalSubmitButton: {
    backgroundColor: '#791baf',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalSubmitText: {
    color: '#fff',
    fontWeight: '700',
  },
});