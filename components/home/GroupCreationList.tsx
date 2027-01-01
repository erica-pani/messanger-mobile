import { FlatList, Pressable, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { FriendshipItem } from '@/hooks/useHomeScreen';
import { homeStyles as styles } from './homeScreen.styles';

interface GroupCreationListProps {
  friends: FriendshipItem[];
  currentUid: string;
  selectedUserIds: string[];
  onToggleUser: (userId: string) => void;
  onOpenModal: () => void;
}

export function GroupCreationList({
  friends,
  currentUid,
  selectedUserIds,
  onToggleUser,
  onOpenModal,
}: GroupCreationListProps) {
  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={friends}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <ThemedText style={styles.emptyText}>Keine Freunde gefunden</ThemedText>
          </View>
        }
        renderItem={({ item }) => {
          const isUser1Me = String(item.user1.id) === currentUid;
          const friend = isUser1Me ? item.user2 : item.user1;
          const friendId = String(friend.id);
          const isSelected = selectedUserIds.includes(friendId);

          return (
            <Pressable
              onPress={() => onToggleUser(friendId)}
              style={[styles.chatItem, isSelected && styles.selectedItem]}
            >
              <View style={styles.avatar} />
              <View style={styles.chatTextContainer}>
                <ThemedText>{friend.username}</ThemedText>
              </View>
              <ThemedText>{isSelected ? '✓' : '+'}</ThemedText>
            </Pressable>
          );
        }}
      />

      {selectedUserIds.length > 0 && (
        <View style={styles.createFooter}>
          <Pressable onPress={onOpenModal} style={styles.createFabButton}>
            <ThemedText style={styles.createFabText}>
              Erstellen ({selectedUserIds.length})
            </ThemedText>
          </Pressable>
        </View>
      )}
    </View>
  );
}