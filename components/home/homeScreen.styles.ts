import { StyleSheet } from 'react-native';

export const homeStyles = StyleSheet.create({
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
    backgroundColor: '#2A2A2A',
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
    backgroundColor: '#791baf26',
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