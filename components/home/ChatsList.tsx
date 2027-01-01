import { FlatList, Pressable, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Group } from '@/scripts/types';
import { homeStyles as styles } from './homeScreen.styles';

interface ChatsListProps {
  chats: Group[];
  onSelectChat: (item: Group) => void;
}

export function ChatsList({ chats, onSelectChat }: ChatsListProps) {
  return (
    <FlatList
      data={chats}
      keyExtractor={(item, index) =>
        item?.id != null ? String(item.id) : `group-${index}`
      }
      renderItem={({ item }) => (
        <Pressable onPress={() => onSelectChat(item)} style={styles.chatItem}>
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