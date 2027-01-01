export type Group = {
  id: number;
  name: string;
  isPrivate: boolean;
  lastSendMessage: MessageResponse;
};

export type User = {
  id: number;
  birthdate: string;
  firstname: string;
  lastname: string;
  username: string;
};

export type MessageResponse = {
  id: number;
  content: string;
  time: string;
  groupId: number;
  senderName: string;
};

export type MessageRequest = {
  content: string;
  groupId: number;
  senderName: string;
};