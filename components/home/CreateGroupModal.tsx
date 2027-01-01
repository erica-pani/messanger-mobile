import { Modal, View, Pressable, TextInput, ActivityIndicator, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { ThemedText } from '@/components/themed-text';
import { homeStyles as styles } from './homeScreen.styles';

interface CreateGroupModalProps {
  visible: boolean;
  groupName: string;
  isSubmitting: boolean;
  onChangeGroupName: (name: string) => void;
  onClose: () => void;
  onSubmit: (name: string) => void;
}

export function CreateGroupModal({
  visible,
  groupName,
  isSubmitting,
  onChangeGroupName,
  onClose,
  onSubmit,
}: CreateGroupModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalBackdrop}>
        <BlurView intensity={45} tint="dark" style={StyleSheet.absoluteFill} />
        <View style={styles.modalDimLayer} />

        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <Pressable onPress={onClose} hitSlop={10} style={styles.closeButton}>
              <ThemedText style={styles.closeButtonText}>✕</ThemedText>
            </Pressable>
            <ThemedText style={styles.modalTitle}>Neue Gruppe</ThemedText>
            <View style={{ width: 28 }} />
          </View>

          <TextInput
            value={groupName}
            onChangeText={onChangeGroupName}
            placeholder="Gruppenname eingeben"
            placeholderTextColor="#888"
            style={styles.modalInput}
            autoFocus
          />

          <Pressable
            onPress={() => onSubmit(groupName)}
            disabled={isSubmitting}
            style={[styles.modalSubmitButton, isSubmitting && { opacity: 0.7 }]}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <ThemedText style={styles.modalSubmitText}>Erstellen</ThemedText>
            )}
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}