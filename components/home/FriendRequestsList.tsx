import { FlatList, Pressable, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { FriendRequestItem } from '@/hooks/useHomeScreen';
import { homeStyles as styles } from './homeScreen.styles';

interface FriendRequestsListProps {
  items: FriendRequestItem[];
  onAccept: (request: FriendRequestItem) => void;
  onReject: (request: FriendRequestItem) => void;
}

export function FriendRequestsList({
  items,
  onAccept,
  onReject,
}: FriendRequestsListProps) {
  return (
    <FlatList
      data={items}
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
              onPress={() => onAccept(item)}
              style={styles.acceptButton}
            >
              <ThemedText style={styles.actionButtonText}>Annehmen</ThemedText>
            </Pressable>
            <Pressable
              onPress={() => onReject(item)}
              style={styles.rejectButton}
            >
              <ThemedText style={styles.actionButtonText}>Ablehnen</ThemedText>
            </Pressable>
          </View>
        </View>
      )}
    />
  );
}