export type Group = {
  id: number;
  name: string;
  isPrivate: boolean;
  lastSendMessage: Message;
};

export type User = {
  id: number;
  birthdate: string;
  firstname: string;
  lastname: string;
  username: string;
};

export type Message = {
  id: number;
  content: string;
  time: string;
  groupId: number;
  senderName: string;
  sender?: User;
  group?: Group;
};