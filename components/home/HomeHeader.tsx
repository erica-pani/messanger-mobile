import { Pressable, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { ThemedText } from '@/components/themed-text';
import { ScreenMode } from '@/hooks/useHomeScreen';
import { homeStyles as styles } from './homeScreen.styles';

interface HomeHeaderProps {
  mode: ScreenMode;
  onChangeMode: (mode: ScreenMode) => void;
  targetUserId: string;
  onChangeTargetUserId: (value: string) => void;
  isSendingRequest: boolean;
  onSendFriendRequest: () => void;
  searchQuery?: string;
  onChangeSearchQuery?: (value: string) => void;
}

export function HomeHeader({
  mode,
  onChangeMode,
  targetUserId,
  onChangeTargetUserId,
  isSendingRequest,
  onSendFriendRequest,
  searchQuery = '',
  onChangeSearchQuery,
}: HomeHeaderProps) {
  const sectionTitle =
    mode === 'friendRequest'
      ? 'Freundschaftsanfrage'
      : mode === 'groupCreation'
      ? 'Neue Gruppe'
      : 'Chats';

  return (
    <>
      {/* HEADER OBEN */}
      <View style={styles.topHeader}>
        <Pressable
          onPress={() => onChangeMode('chats')}
          style={[
            styles.iconCircleButton,
            mode === 'chats' && styles.activeIconCircleButton,
          ]}
        >
          <Image
            source={require('@/assets/images/chat-icon.svg')}
            style={styles.icons}
          />
        </Pressable>

        <View style={styles.rightButtons}>
          <Pressable
            onPress={() => onChangeMode('friendRequest')}
            style={[
              styles.iconCircleButton,
              mode === 'friendRequest' && styles.activeIconCircleButton,
            ]}
          >
            <Image
              source={require('@/assets/images/add-friend-icon.svg')}
              style={styles.icons}
            />
          </Pressable>

          <Pressable
            onPress={() => onChangeMode('groupCreation')}
            style={[
              styles.iconCircleButton,
              mode === 'groupCreation' && styles.activeIconCircleButton,
            ]}
          >
            <Image
              source={require('@/assets/images/new-group-icon.svg')}
              style={styles.icons}
            />
          </Pressable>
        </View>
      </View>

      {/* UNTERER HEADER */}
      <View style={styles.sectionHeader}>
        <ThemedText style={styles.sectionTitle}>{sectionTitle}</ThemedText>
      </View>

      {/* SUCHLEISTE / ID-EINGABE */}
      <View style={styles.searchContainer}>
        {mode === 'friendRequest' ? (
          <View style={styles.friendInputRow}>
            <TextInput
              value={targetUserId}
              onChangeText={onChangeTargetUserId}
              placeholder="User-ID eingeben"
              placeholderTextColor="#888"
              autoCapitalize="none"
              style={[styles.searchInput, styles.friendInput]}
            />
            <Pressable
              onPress={onSendFriendRequest}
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
            value={searchQuery}
            onChangeText={onChangeSearchQuery}
            placeholder={mode === 'groupCreation' ? 'Username' : 'Search'}
            placeholderTextColor="#888"
            style={styles.searchInput}
          />
        )}
      </View>
    </>
  );
}