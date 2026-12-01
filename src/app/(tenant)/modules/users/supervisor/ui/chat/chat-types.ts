export type ContactCategory = "TEACHER" | "ACADEMIC_COACH" | "ADMIN";
export type ConversationFilter = "ALL" | "GROUP" | ContactCategory;

export type Contact = {
  userId: string;
  name: string;
  role: ContactCategory | string;
  email?: string;
  avatar?: string;
};

export type ChatRoom = {
  id: string;
  name: string;
  role: string;
  isGroup: boolean;
  unreadCount: number;
  lastMessage: string;
  lastMessageAt: string;
  profileImage?: string | null;
  status?: string;
  planName?: string;
  raw: Record<string, unknown>;
};

export type ChatMessage = {
  id: string;
  senderId: string;
  senderName: string;
  message: string;
  createdAt: string;
  isDeleted: boolean;
  deletedBy?: string;
  deletedByName?: string | null;
  attachment?: {
    name: string;
    size: number;
    type: string;
    url?: string;
  };
  replyTo?: {
    messageId: string;
    message: string;
    senderName: string;
    senderId: string;
  };
};

export const CONVERSATION_FILTERS: { key: ConversationFilter; label: string }[] = [
  { key: "ALL", label: "All" },
  { key: "GROUP", label: "Group" },
  { key: "TEACHER", label: "Teacher" },
  { key: "ACADEMIC_COACH", label: "Academic Coach" },
  { key: "ADMIN", label: "Admin" },
];
