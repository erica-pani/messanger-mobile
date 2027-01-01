import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { useHomeScreen } from '@/hooks/useHomeScreen';
import { homeStyles as styles } from '@/components/home/homeScreen.styles';
import { CreateGroupModal } from '@/components/home/CreateGroupModal';
import { ChatsList } from '@/components/home/ChatsList';
import { FriendRequestsList } from '@/components/home/FriendRequestsList';
import { GroupCreationList } from '@/components/home/GroupCreationList';
import { HomeHeader } from '@/components/home/HomeHeader';

export default function HomeScreen() {
  const vm = useHomeScreen();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header + Suchleiste auslagern in <HomeHeader /> */}
      <HomeHeader
        mode={vm.mode}
        onChangeMode={vm.setMode}
        targetUserId={vm.targetUserId}
        onChangeTargetUserId={vm.setTargetUserId}
        isSendingRequest={vm.isSendingRequest}
        onSendFriendRequest={vm.handleSendFriendRequest}
      />
      {vm.mode === 'friendRequest' && (
        <FriendRequestsList
          items={vm.friendRequests}
          onAccept={vm.handleAcceptRequest}
          onReject={vm.handleRejectRequest}
        />
      )}

      {vm.mode === 'groupCreation' && (
        <GroupCreationList
          friends={vm.friends}
          currentUid={vm.currentUid}
          selectedUserIds={vm.selectedUserIds}
          onToggleUser={vm.toggleUserSelection}
          onOpenModal={() => vm.setIsGroupModalVisible(true)}
        />
      )}

      {vm.mode === 'chats' && (
        <ChatsList chats={vm.chats} onSelectChat={vm.handleOpenChat} />
      )}

      <CreateGroupModal
        visible={vm.isGroupModalVisible}
        groupName={vm.groupName}
        isSubmitting={vm.isCreatingGroup}
        onChangeGroupName={vm.setGroupName}
        onClose={() => vm.setIsGroupModalVisible(false)}
        onSubmit={vm.handleGroupCreation}
      />

      {vm.mode === 'friendRequest' && (
        <View style={styles.uidFooter}>
          <ThemedText style={styles.uidText}>UID: {vm.currentUid || 'unbekannt'}</ThemedText>
        </View>
      )}
    </SafeAreaView>
  );
}