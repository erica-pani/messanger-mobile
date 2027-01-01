import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { connectWebSocket, disconnectWebSocket, fetchGroups, loadMe } from '@/scripts/chatApi';
import {
  fetchFriends,
  fetchIncomingFriendRequests,
  handleRequestReply,
  sendFriendRequest,
} from '@/scripts/friendRequestScript';
import { Group, Message, User } from '@/scripts/types';

export interface FriendRequestItem {
  id: string;
  sender: User;
  receiver: User;
}

export interface FriendshipItem {
  id: string;
  user1: User;
  user2: User;
}

export type ScreenMode = 'chats' | 'friendRequest' | 'groupCreation';

export function useHomeScreen() {
  const router = useRouter();

  const [chats, setChats] = useState<Group[]>([]);
  const [mode, setMode] = useState<ScreenMode>('chats');
  const [currentUid, setCurrentUid] = useState('');
  const [targetUserId, setTargetUserId] = useState('');
  const [friendRequests, setFriendRequests] = useState<FriendRequestItem[]>([]);
  const [friends, setFriends] = useState<FriendshipItem[]>([]);
  const [isSendingRequest, setIsSendingRequest] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [isGroupModalVisible, setIsGroupModalVisible] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function initHome() {
      try {
        await loadMe();
        const storedUid =
          (await AsyncStorage.getItem('uid')) ??
          (await AsyncStorage.getItem('userId')) ??
          (await AsyncStorage.getItem('username')) ??
          '';
        if (isMounted) setCurrentUid(storedUid);

        const data = await fetchGroups();
        if (isMounted) setChats(Array.isArray(data) ? data : []);

        connectWebSocket((newMessage: Message) => {
          if (!isMounted || !newMessage) return;
          setChats((prev) =>
            prev.map((chat) =>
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

    fetchIncomingFriendRequests()
      .then((incoming) => {
        if (isMounted) setFriendRequests(Array.isArray(incoming) ? incoming : []);
      })
      .catch((err) => console.log('Fehler beim Laden der Freundschaftsanfragen:', err));

    return () => {
      isMounted = false;
    };
  }, [mode]);

  useEffect(() => {
    if (mode !== 'groupCreation') return;
    let isMounted = true;

    fetchFriends()
      .then((incoming) => {
        if (isMounted) setFriends(Array.isArray(incoming) ? incoming : []);
      })
      .catch((err) => console.log(err));

    return () => {
      isMounted = false;
    };
  }, [mode]);

  const handleOpenChat = (item: Group) => {
    if (!item?.id) return;
    router.push({
      pathname: '/chat/[id]',
      params: { id: String(item.id), groupName: item.name ?? 'Chat' },
    });
  };

  const handleSendFriendRequest = async () => {
    setIsSendingRequest(true);
    try {
      await sendFriendRequest(targetUserId);
    } finally {
      setIsSendingRequest(false);
    }
  };

  const handleAcceptRequest = (req: FriendRequestItem) => handleRequestReply(req.id, true);
  const handleRejectRequest = (req: FriendRequestItem) => handleRequestReply(req.id, false);

  const toggleUserSelection = (userId: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleGroupCreation = async (name: string) => {
    const trimmedName = name.trim();
    if (!trimmedName) return Alert.alert('Fehler', 'Bitte gib einen Gruppennamen ein.');
    if (!selectedUserIds.length) return Alert.alert('Fehler', 'Wähle mindestens einen Benutzer aus.');

    setIsCreatingGroup(true);
    try {
      // TODO: createGroup({ name: trimmedName, memberIds: selectedUserIds }) anbinden
      setIsGroupModalVisible(false);
      setGroupName('');
      setSelectedUserIds([]);
      setMode('chats');
    } finally {
      setIsCreatingGroup(false);
    }
  };

  return {
    chats,
    mode,
    setMode,
    currentUid,
    targetUserId,
    setTargetUserId,
    friendRequests,
    friends,
    isSendingRequest,
    selectedUserIds,
    isGroupModalVisible,
    setIsGroupModalVisible,
    groupName,
    setGroupName,
    isCreatingGroup,
    handleOpenChat,
    handleSendFriendRequest,
    handleAcceptRequest,
    handleRejectRequest,
    toggleUserSelection,
    handleGroupCreation,
  };
}