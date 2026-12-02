"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";
import BaseLayout3 from "@/app/(tenant)/modules/users/supervisor/components/BaseLayout3";
import SupervisorHeader from "@/app/(tenant)/modules/users/supervisor/components/supervisorHeader";
import { joinChatRoom, leaveChatRoom, onNewMessage } from "@/app/utils/chat-socket";
import NewChatModal from "@/app/(tenant)/modules/users/admin-main/ui/messagess/forms/NewChatModal";
import NewGroupModal from "@/app/(tenant)/modules/users/admin-main/ui/messagess/forms/NewGroupModal";
import type { CategoryDef, DirectoryMember } from "@/app/(tenant)/modules/users/admin-main/ui/messagess/chat-types";
import ConversationList from "./components/ConversationList";
import ChatPanel from "./components/ChatPanel";
import GroupDetails from "./components/GroupDetails";
import type { ChatMessage, ChatRoom, Contact, ContactCategory, ConversationFilter } from "./chat-types";

const API_BASE = AppApiEndpoints.API_END_POINT;
const ROOM_LIST_URL = (userId: string, filter: ConversationFilter) =>
  `${API_BASE}${AppApiEndpoints.CHAT.USER_ROOM_LIST(userId, filter)}`;
const ROOM_MESSAGES_URL = (roomId: string, userId: string) =>
  `${API_BASE}${AppApiEndpoints.CHAT.USER_ROOM_MESSAGES("TENANT", roomId, userId, 50)}`;
const SEND_MESSAGE_URL = `${API_BASE}${AppApiEndpoints.CHAT.USER_MESSAGE("TENANT")}`;
console.log("[SupervisorChat] API_BASE:", SEND_MESSAGE_URL);
const MARK_SEEN_URL = `${API_BASE}${AppApiEndpoints.CHAT.USER_SEEN("TENANT")}`;
const CREATE_ROOM_URL = `${API_BASE}${AppApiEndpoints.CHAT.USER_ROOM}`;

const CHAT_CATEGORIES: CategoryDef[] = [
  { key: "TEACHER", label: "Teacher", short: "TE", rawRole: "TEACHER" },
  { key: "ACADEMIC_COACH", label: "Academic Coach", short: "AC", rawRole: "ACADEMIC_COACH" },
  { key: "ADMIN", label: "Admin", short: "AD", rawRole: "ADMIN" },
];

const normalizeRole = (role: unknown): ContactCategory | string =>
  String(role ?? "").toUpperCase().replace(/[\s_-]/g, "");

const isContactCategory = (role: string): role is ContactCategory =>
  CHAT_CATEGORIES.some((category) => category.key === role);

const asArray = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? value.filter((item): item is Record<string, unknown> => !!item && typeof item === "object") : [];

const property = (value: unknown, key: string): unknown =>
  value && typeof value === "object" ? (value as Record<string, unknown>)[key] : undefined;

const responseItems = (json: unknown): Record<string, unknown>[] => {
  const data = property(json, "data");
  const candidates = [
    property(data, "users"),
    property(data, "chatrooms"),
    property(data, "rooms"),
    property(data, "items"),
    property(data, "data"),
    property(json, "users"),
    property(json, "chatrooms"),
    property(json, "rooms"),
    data,
  ];
  for (const candidate of candidates) {
    const items = asArray(candidate);
    if (items.length || Array.isArray(candidate)) return items;
  }
  return [];
};

const readStoredTenantId = (): string => {
  for (const key of ["tenantId", "tenantCode", "TenantId", "TENANT_ID", "selectedTenantId", "TENANT_CODE", "currentTenantId", "tenant"]) {
    const value = window.localStorage.getItem(key)?.trim();
    if (!value) continue;
    if (value.startsWith("{")) {
      try {
        const parsed = JSON.parse(value) as Record<string, unknown>;
        const tenantId = parsed.tenantId ?? parsed.tenantCode ?? parsed.id ?? parsed._id;
        if (tenantId) return String(tenantId);
      } catch (error) {
        console.error("[SupervisorChat] Could not parse tenant ID", error);
      }
    } else {
      return value;
    }
  }
  return "";
};

const readToken = (): string => window.localStorage.getItem("SupervisorAuthToken")?.trim() || "";

const getRoomId = (room: Record<string, unknown>): string => {
  const value = room.roomId ?? room.chatRoomId ?? room._id ?? room.id;
  if (typeof value === "string") return value;
  if (value && typeof value === "object" && "$oid" in value) return String(value.$oid);
  return value == null ? "" : String(value);
};

const mapRoom = (
  room: Record<string, unknown>,
  fallback?: { name: string; role: string },
  fallbackIsGroup = false,
  currentUserId = "",
): ChatRoom | null => {
  const id = getRoomId(room);
  if (!id) return null;
  const providedName = String(room.name ?? room.roomCode ?? "").trim();
  const genericName = ["DIRECT", "DIRECTCHAT", "CHAT", "DIRECTMESSAGE"].includes(normalizeRole(providedName));
  const roomRole = String(room.role ?? room.receiverRole ?? fallback?.role ?? "");
  const roomType = String(room.type ?? "").toUpperCase();
  const participantLists = [room.members, room.receivers, room.participants, room.users];
  const otherParticipant = participantLists
    .flatMap(asArray)
    .find((member) => {
      const memberId = String(member.userId ?? member._id ?? member.id ?? "");
      return memberId && memberId !== currentUserId;
    });
  const otherParticipantName = otherParticipant
    ? String(otherParticipant.name ?? otherParticipant.userName ?? otherParticipant.username ?? "")
    : "";
  const last = room.lastMessage && typeof room.lastMessage === "object"
    ? room.lastMessage as Record<string, unknown>
    : {};
  return {
    id,
    name: genericName
      ? fallback?.name || otherParticipantName || "Conversation"
      : providedName || fallback?.name || otherParticipantName || "Conversation",
    role: roomRole,
    isGroup: fallbackIsGroup || roomType === "GROUP" || roomType === "SEGMENT" ||
      normalizeRole(roomRole).includes("GROUP") || room.isGroup === true,
    unreadCount: Number(room.unreadCount ?? 0),
    lastMessage: String(last.message ?? last.text ?? ""),
    lastMessageAt: String(last.createdAt ?? room.lastMessageAt ?? ""),
    profileImage: typeof (room.profileImage ?? room.avatar ?? room.image) === "string"
      ? String(room.profileImage ?? room.avatar ?? room.image)
      : null,
    status: String(room.status ?? (room.isEnabled ? "online" : "offline")),
    planName: String(room.planName ?? room.course ?? ""),
    raw: room,
  };
};

const mapMessage = (item: Record<string, unknown>): ChatMessage => {
  const rawAttachments = item.attachments;
  const attachmentValue = Array.isArray(rawAttachments)
    ? rawAttachments[0]
    : rawAttachments ?? property(item, "attachment");
  const messageText = String(item.message ?? item.messages ?? "");
  const attachment = typeof attachmentValue === "string"
    ? {
      name: messageText || "Attachment",
      size: 0,
      type: "application/octet-stream",
      url: attachmentValue,
    }
    : attachmentValue && typeof attachmentValue === "object"
      ? attachmentValue as Record<string, unknown>
      : undefined;
  const replyTo = property(item, "replyTo");
  const reply = replyTo && typeof replyTo === "object"
    ? replyTo as Record<string, unknown>
    : undefined;
  const attachmentName = attachment
    ? String(attachment.name ?? (messageText || "Attachment"))
    : "";

  return {
    id: String(item._id ?? item.messageId ?? `${item.senderId ?? "message"}-${item.createdAt ?? Date.now()}`),
    senderId: String(item.senderId ?? ""),
    senderName: String(item.senderName ?? "User"),
    message: attachment && messageText === attachmentName ? "" : messageText,
    createdAt: String(item.createdAt ?? item.timestamp ?? new Date().toISOString()),
    isDeleted: item.isDeleted === true || item.deletedForEveryone === true,
    deletedBy: typeof item.deletedBy === "string" ? item.deletedBy : undefined,
    deletedByName: typeof item.deletedByName === "string" ? item.deletedByName : null,
    attachment: attachment
      ? {
        name: String(attachment.name ?? (messageText || "Attachment")),
        size: typeof attachment.size === "number" ? attachment.size : 0,
        type: String(attachment.type ?? "application/octet-stream"),
        url: typeof attachment.url === "string"
          ? attachment.url
          : typeof attachment.fileId === "string"
            ? attachment.fileId
            : typeof attachment.id === "string"
              ? attachment.id
              : undefined,
      }
      : undefined,
    replyTo: reply
      ? {
        messageId: String(reply.messageId ?? ""),
        message: String(reply.message ?? ""),
        senderName: String(reply.senderName ?? ""),
        senderId: String(reply.senderId ?? ""),
      }
      : undefined,
  };
};

const sortMessagesChronologically = (messages: ChatMessage[]) =>
  messages
    .map((message, index) => ({
      message,
      index,
      timestamp: new Date(message.createdAt).getTime(),
    }))
    .sort((a, b) => {
      const aTime = Number.isFinite(a.timestamp) ? a.timestamp : Number.MAX_SAFE_INTEGER;
      const bTime = Number.isFinite(b.timestamp) ? b.timestamp : Number.MAX_SAFE_INTEGER;
      return aTime - bTime || a.index - b.index;
    })
    .map(({ message }) => message);

const CLEARED_CHAT_KEY = "supervisorChat.clearedAt.";

const getChatClearedAt = (roomId: string): number | null => {
  const timestamp = Number(window.localStorage.getItem(CLEARED_CHAT_KEY + roomId));
  return Number.isFinite(timestamp) && timestamp > 0 ? timestamp : null;
};

const displayRole = (role: string) => {
  const key = normalizeRole(role);
  if (key === "GROUP") return "Group";
  if (key === "TEACHER") return "Teacher";
  if (key === "ACADEMICCOACH") return "Academic Coach";
  if (key === "ADMIN" || key === "SUPERADMIN") return "Admin";
  return role;
};

const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase() || "?";

export default function SupervisorChatPage() {
  const [userId, setUserId] = useState("");
  const [userName, setUserName] = useState("Supervisor");
  const [token, setToken] = useState("");
  const [tenantId, setTenantId] = useState("");
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [activeFilter, setActiveFilter] = useState<ConversationFilter>("ALL");
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [showNewGroupModal, setShowNewGroupModal] = useState(false);
  const [showGroupDetails, setShowGroupDetails] = useState(false);
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [search, setSearch] = useState("");
  const [messageText, setMessageText] = useState("");
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storedUserId = window.localStorage.getItem("SupervisorPortalId") || "";
    const storedToken = readToken();
    const storedTenantId = readStoredTenantId();
    setUserId(storedUserId);
    setUserName(window.localStorage.getItem("SupervisorPortalName") || "Supervisor");
    setToken(storedToken);
    setTenantId(storedTenantId);
    if (!storedUserId || !storedToken || !storedTenantId) {
      setError("Supervisor session information is incomplete. Please sign in again.");
    }
    setSessionLoaded(true);
  }, []);

  const authHeaders = useMemo(() => ({
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }), [token]);

  const loadRooms = useCallback(async () => {
    if (!userId || !tenantId || !token) return [];
    setRoomsLoading(true);
    try {
      const response = await fetch(ROOM_LIST_URL(userId, activeFilter), {
        cache: "no-store",
        headers: { ...authHeaders, tenantId },
      });
      const json = await response.json();
      if (!response.ok || json?.success === false) {
        throw new Error(json?.message || `Could not load conversations (HTTP ${response.status}).`);
      }
      const nextRooms = responseItems(json).map((room) => mapRoom(room, undefined, false, userId)).filter((room): room is ChatRoom => room !== null);
      setRooms(nextRooms);
      setError("");
      return nextRooms;
    } catch (loadError) {
      console.error("[SupervisorChat] Could not load conversations", loadError);
      setError(loadError instanceof Error ? loadError.message : "Could not load conversations.");
      return [];
    } finally {
      setRoomsLoading(false);
    }
  }, [activeFilter, authHeaders, tenantId, token, userId]);

  useEffect(() => {
    if (!sessionLoaded || !userId || !tenantId || !token) return;
    void loadRooms();
  }, [loadRooms, sessionLoaded, tenantId, token, userId]);

  const fetchMembersForCategory = useCallback(async (selectedCategory: CategoryDef): Promise<DirectoryMember[]> => {
    if (!tenantId || !token) throw new Error("Supervisor session information is incomplete.");
    const roleAliases: Record<string, string[]> = {
      TEACHER: ["TEACHER", "Teacher"],
      ACADEMIC_COACH: ["ACADEMIC_COACH", "ACADEMICCOACH", "Academic Coach"],
      ADMIN: ["ADMIN", "Admin"],
    };
    const roles = roleAliases[selectedCategory.key] ?? [selectedCategory.rawRole];
    for (const role of roles) {
      const response = await fetch(
        `${API_BASE}${AppApiEndpoints.TENANTACCESS.GET_USERS_BY_ROLE(tenantId, role)}`,
        { cache: "no-store", headers: authHeaders },
      );
      if (!response.ok) {
        throw new Error(`Could not load ${selectedCategory.label} contacts (HTTP ${response.status}).`);
      }
      const members = responseItems(await response.json()).map((member): DirectoryMember => {
        const name = String(member.name ?? member.userName ?? member.username ?? "Unnamed");
        const plan = member.courseName ?? member.planName ?? member.course ?? member.plan;
        return {
          userId: String(member.userId ?? member._id ?? member.id ?? ""),
          name,
          role: selectedCategory.key,
          planName: typeof plan === "string" ? plan : "",
          planId: String(member.planId ?? member.courseId ?? ""),
          avatarLetter: initials(name),
        };
      }).filter((member) => member.userId && member.userId !== userId);
      if (members.length) return members;
    }
    return [];
  }, [authHeaders, tenantId, token, userId]);

  const loadMessages = useCallback(async (room: ChatRoom, markSeen = true) => {
    if (!userId) return;
    setMessagesLoading(true);
    try {
      const response = await fetch(ROOM_MESSAGES_URL(room.id, userId), {
        cache: "no-store",
        headers: authHeaders,
      });
      const json = await response.json();
      if (!response.ok || json?.success === false || json?.statusCode === 404) {
        throw new Error(json?.message || `Could not load messages (HTTP ${response.status}).`);
      }
      const groups = asArray(json?.data?.messagesByDate);
      const groupedMessages = groups.flatMap((group) => asArray(group.messages));
      const rawMessages = groupedMessages.length
        ? groupedMessages
        : responseItems({ data: json?.data?.messages });
      const clearedAt = getChatClearedAt(room.id);
      const chronologicalMessages = sortMessagesChronologically(rawMessages.map(mapMessage));
      const visibleMessages = chronologicalMessages.filter((message) => {
        if (!clearedAt) return true;
        const timestamp = new Date(message.createdAt).getTime();
        return Number.isFinite(timestamp) && timestamp > clearedAt;
      });
      setMessages(visibleMessages);
      setError("");
      const lastMessageId = visibleMessages.at(-1)?.id;
      if (markSeen && lastMessageId) {
        const seenResponse = await fetch(MARK_SEEN_URL, {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify({ roomId: room.id, messageId: String(lastMessageId), userId }),
        });
        if (!seenResponse.ok) {
          throw new Error(`Could not mark conversation as read (HTTP ${seenResponse.status}).`);
        }
        setRooms((current) => current.map((item) => item.id === room.id ? { ...item, unreadCount: 0 } : item));
      }
    } catch (loadError) {
      console.error("[SupervisorChat] Could not load messages", loadError);
      setError(loadError instanceof Error ? loadError.message : "Could not load messages.");
    } finally {
      setMessagesLoading(false);
    }
  }, [authHeaders, userId]);

  useEffect(() => {
    if (!selectedRoom || !userId) {
      setMessages([]);
      return;
    }
    const activeRoom = selectedRoom;
    void loadMessages(activeRoom);
    let unsubscribe: (() => void) | undefined;
    let isCancelled = false;
    const socketRoom = { source: "TENANT" as const, roomId: activeRoom.id };
    try {
      unsubscribe = onNewMessage(userId, (event) => {
        if (event.roomId === activeRoom.id && event.source === "TENANT") {
          void loadMessages(activeRoom, false);
        }
      });
      void joinChatRoom(userId, socketRoom).catch((socketError: unknown) => {
        console.error("[SupervisorChat] Could not join conversation updates", socketError);
      });
    } catch (socketError) {
      console.error("[SupervisorChat] Could not subscribe to conversation updates", socketError);
    }
    const refresh = window.setInterval(() => {
      if (!isCancelled) void loadMessages(activeRoom, false);
    }, 20000);
    return () => {
      isCancelled = true;
      window.clearInterval(refresh);
      unsubscribe?.();
      try {
        leaveChatRoom(userId, socketRoom);
      } catch (socketError) {
        console.error("[SupervisorChat] Could not leave conversation", socketError);
      }
    };
  }, [loadMessages, selectedRoom, userId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const filteredRooms = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rooms.filter((room) => {
      if (activeFilter === "GROUP" && !room.isGroup) return false;
      if (activeFilter !== "ALL" && activeFilter !== "GROUP" &&
        normalizeRole(room.role) !== normalizeRole(activeFilter)) return false;
      return !query || room.name.toLowerCase().includes(query) || room.lastMessage.toLowerCase().includes(query);
    });
  }, [activeFilter, rooms, search]);

  const startConversation = async (contact: Contact) => {
    if (!userId || !tenantId) {
      setError("Supervisor account or tenant information is missing.");
      return;
    }
    const existing = rooms.find((room) => {
      const rawRoom = room.raw;
      const directIds = [
        rawRoom.receiverId,
        rawRoom.userId,
        (rawRoom.receiver as Record<string, unknown> | undefined)?.userId,
      ];
      return normalizeRole(room.role) === normalizeRole(contact.role) &&
        directIds.some((id) => String(id ?? "") === contact.userId);
    });
    if (existing) {
      setSelectedRoom(existing);
      return;
    }
    try {
      setError("");
      const response = await fetch(CREATE_ROOM_URL, {
        method: "POST",
        headers: { ...authHeaders, tenantId },
        body: JSON.stringify({
          type: "DIRECT",
          sender: { userId, name: userName, role: "SUPERVISOR" },
          receivers: [{ userId: contact.userId, name: contact.name, role: contact.role }],
        }),
      });
      const json = await response.json();
      if (!response.ok || json?.success === false) {
        throw new Error(json?.message || `Could not start conversation (HTTP ${response.status}).`);
      }
      const createdRoom = json?.data?.room ?? json?.data?.chatRoom ?? json?.data?.data ?? json?.data ?? json?.room ?? json;
      const mappedRoom = createdRoom && typeof createdRoom === "object"
        ? mapRoom(createdRoom, contact, false, userId)
        : null;
      if (mappedRoom) {
        setRooms((current) => [mappedRoom, ...current.filter((room) => room.id !== mappedRoom.id)]);
        setSelectedRoom(mappedRoom);
      } else {
        const refreshedRooms = await loadRooms();
        const matchingRoom = refreshedRooms.find((room) => {
          const members = asArray(room.raw.members);
          return members.some((member) =>
            String(member.userId ?? member._id ?? member.id ?? "") === contact.userId,
          );
        });
        if (matchingRoom) {
          setSelectedRoom(matchingRoom);
        } else {
          throw new Error("Chat was created, but the new conversation could not be found. Refresh and try again.");
        }
      }
    } catch (startError) {
      console.error("[SupervisorChat] Could not start conversation", startError);
      setError(startError instanceof Error ? startError.message : "Could not start conversation.");
      throw startError;
    }
  };

  const createDirectChatFromForm = async (member: DirectoryMember) => {
    if (!isContactCategory(member.role)) {
      throw new Error("The selected contact has an unsupported role.");
    }
    await startConversation({
      userId: member.userId,
      name: member.name,
      role: member.role,
    });
    setShowNewChatModal(false);
  };

  const createGroup = async (groupName: string, members: DirectoryMember[]) => {
    if (!userId || !tenantId) throw new Error("Supervisor account or tenant information is missing.");
    const receivers = members
      .filter((member) => member.userId !== userId)
      .map((member) => ({
        userId: member.userId,
        name: member.name,
        role: CHAT_CATEGORIES.find((item) => item.key === member.role)?.rawRole ?? member.role,
      }));
    if (!receivers.length) throw new Error("Select at least one member other than yourself.");

    try {
      const response = await fetch(CREATE_ROOM_URL, {
        method: "POST",
        headers: { ...authHeaders, tenantId },
        body: JSON.stringify({
          type: "GROUP",
          name: groupName,
          description: "",
          sender: { userId, name: userName, role: "SUPERVISOR" },
          receivers,
        }),
      });
      const json = await response.json();
      if (!response.ok || json?.success === false) {
        throw new Error(json?.message || `Could not create group (HTTP ${response.status}).`);
      }

      const createdRoom = json?.data?.room ?? json?.data?.chatRoom ?? json?.data?.data ?? json?.data ?? json?.room ?? json;
      const mappedRoom = createdRoom && typeof createdRoom === "object"
        ? mapRoom(createdRoom, { name: groupName, role: "GROUP" }, true)
        : null;
      let groupRoom = mappedRoom;
      if (!groupRoom) {
        const refreshedRooms = await loadRooms();
        groupRoom = refreshedRooms.find((room) => room.name === groupName && room.isGroup) ?? null;
      }
      if (!groupRoom) {
        throw new Error("Group was created, but the new conversation could not be found. Refresh and try again.");
      }
      setRooms((current) => [groupRoom!, ...current.filter((room) => room.id !== groupRoom!.id)]);
      setSelectedRoom(groupRoom);
      setActiveFilter("GROUP");
      setShowNewGroupModal(false);
      setError("");
    } catch (createError) {
      console.error("[SupervisorChat] Could not create group", createError);
      setError(createError instanceof Error ? createError.message : "Could not create group.");
      throw createError;
    }
  };

  const deleteSelectedGroup = async () => {
    if (!selectedRoom?.isGroup) return;
    try {
      const response = await fetch(
        `${API_BASE}${AppApiEndpoints.CHAT.USER_ROOM_BY_ID(selectedRoom.id)}`,
        {
          method: "DELETE",
          headers: authHeaders,
          body: JSON.stringify({ deletedBy: "SUPERVISOR" }),
        },
      );
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.success === false) {
        throw new Error(result?.message || `Could not delete group (HTTP ${response.status}).`);
      }
      setRooms((current) => current.filter((room) => room.id !== selectedRoom.id));
      setSelectedRoom(null);
      setShowGroupDetails(false);
      setError("");
    } catch (deleteError) {
      console.error("[SupervisorChat] Could not delete group", deleteError);
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete group.");
      throw deleteError;
    }
  };

  const clearSelectedChat = async () => {
    if (!selectedRoom || !userId) throw new Error("No conversation is selected.");
    const response = await fetch(`${API_BASE}${AppApiEndpoints.CHAT.USER_CLEAR("TENANT")}`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({ roomId: selectedRoom.id, userId }),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.success === false) {
      throw new Error(result?.message || `Could not clear chat (HTTP ${response.status}).`);
    }
    window.localStorage.setItem(CLEARED_CHAT_KEY + selectedRoom.id, String(Date.now()));
    setMessages([]);
    setMessageText("");
    setError("");
  };

  const deleteSelectedChat = () => {
    if (!selectedRoom) return;
    setRooms((current) => current.filter((room) => room.id !== selectedRoom.id));
    setSelectedRoom(null);
    setMessages([]);
    setMessageText("");
  };

  const deleteMessage = async (messageId: string) => {
    if (!messageId || !userId || !token) throw new Error("Supervisor authentication is missing.");
    const response = await fetch(
      `${API_BASE}${AppApiEndpoints.CHAT.USER_DELETE_MESSAGE_FOR_EVERYONE("TENANT", messageId, userId)}`,
      { method: "DELETE", cache: "no-store", headers: authHeaders },
    );
    const result = await response.json().catch(() => null);
    if (!response.ok || result?.success === false) {
      throw new Error(result?.message || `Could not delete message (HTTP ${response.status}).`);
    }
    setMessages((current) => current.map((message) => message.id === messageId
      ? { ...message, message: "", isDeleted: true, deletedBy: userId, deletedByName: userName }
      : message));
  };

  const sendMessage = async (
    event: React.FormEvent,
    replyTo?: NonNullable<ChatMessage["replyTo"]>,
    file?: File,
  ) => {
    event.preventDefault();
    const text = messageText.trim();
    if (!selectedRoom?.id || !userId || !userName.trim() || (!text && !file) || sending) return;
    setSending(true);
    try {
      const messageType = file
        ? file.type.startsWith("image/") ? "IMAGE" : "FILE"
        : "TEXT";
      const payload = {
        roomId: selectedRoom.id,
        senderId: userId,
        senderName: userName,
        senderRole: "TENANT",
        messageType,
        message: text || (file ? file.name : ""),
        ...(replyTo ? { replyTo } : {}),
      };
      let requestBody: BodyInit;
      const requestHeaders: HeadersInit = file
        ? token ? { Authorization: `Bearer ${token}` } : {}
        : authHeaders;
      if (file) {
        const formData = new FormData();
        formData.append("roomId", payload.roomId);
        formData.append("senderId", payload.senderId);
        formData.append("senderName", payload.senderName);
        formData.append("senderRole", payload.senderRole);
        formData.append("messageType", payload.messageType);
        formData.append("message", payload.message);
        if (replyTo) formData.append("replyTo", JSON.stringify(replyTo));
        formData.append("attachments", file, file.name);
        requestBody = formData;
      } else {
        requestBody = JSON.stringify(payload);
      }

      const response = await fetch(SEND_MESSAGE_URL, {
        method: "POST",
        headers: requestHeaders,
        body: requestBody,
      });
      const json = await response.json().catch(() => null);
      if (!response.ok || json?.success === false) {
        throw new Error(json?.message || `Could not send message (HTTP ${response.status}).`);
      }
      setMessageText("");
      await loadMessages(selectedRoom, false);
      void loadRooms();
    } catch (sendError) {
      console.error("[SupervisorChat] Could not send message", sendError);
      setError(sendError instanceof Error ? sendError.message : "Could not send message.");
      throw sendError;
    } finally {
      setSending(false);
    }
  };

  const formatMessageTime = (date: string) => {
    const parsedDate = new Date(date);
    return Number.isNaN(parsedDate.getTime())
      ? ""
      : parsedDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <BaseLayout3>
      <SupervisorHeader currentSection="Messages" />
      <div className="h-[calc(100vh-80px)] flex flex-col rounded-2xl bg-[#F5F7FC] dark:bg-[#1F1F1F] p-3 md:p-4 overflow-hidden">
        {error && (
          <div role="alert" className="border-b border-red-100 bg-red-50 px-5 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
            {error}
          </div>
        )}

        <div className="flex-1 min-h-0 flex flex-col md:flex-row gap-3 w-full overflow-hidden">
          <ConversationList
            userName={userName}
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter}
            search={search}
            setSearch={setSearch}
            rooms={filteredRooms}
            selectedRoom={selectedRoom}
            roomsLoading={roomsLoading}
            onSelectRoom={setSelectedRoom}
            onNewChat={() => setShowNewChatModal(true)}
            onNewGroup={() => setShowNewGroupModal(true)}
            getInitials={initials}
            getRoleLabel={displayRole}
          />
          <ChatPanel
            selectedRoom={selectedRoom}
            userId={userId}
            authToken={token}
            messages={messages}
            messagesLoading={messagesLoading}
            messageText={messageText}
            setMessageText={setMessageText}
            sending={sending}
            messagesEndRef={messagesEndRef}
            onBack={() => setSelectedRoom(null)}
            onGroupDetails={() => setShowGroupDetails(true)}
            onClearChat={clearSelectedChat}
            onDeleteChat={deleteSelectedChat}
            onDeleteMessage={deleteMessage}
            onSend={sendMessage}
            getInitials={initials}
            getRoleLabel={displayRole}
            formatMessageTime={formatMessageTime}
          />
        </div>
        <AnimatePresence>
          {showNewChatModal && (
            <NewChatModal
              key="supervisor-new-chat"
              category={isContactCategory(activeFilter) ? activeFilter : "ALL"}
              categories={CHAT_CATEGORIES}
              currentUserId={userId}
              includeAdminCategory
              onClose={() => setShowNewChatModal(false)}
              onCreateChat={createDirectChatFromForm}
              getPlanColor={() => ({
                bg: "bg-[#EEF2FB] dark:bg-[#2F3550]",
                text: "text-[#576CBC] dark:text-[#A8B7E8]",
                dot: "#576CBC",
              })}
              fetchMembersForCategory={fetchMembersForCategory}
            />
          )}
          {showNewGroupModal && (
            <NewGroupModal
              key="supervisor-new-group"
              categories={CHAT_CATEGORIES}
              currentUserId={userId}
              onClose={() => setShowNewGroupModal(false)}
              onCreate={createGroup}
              getPlanColor={() => ({
                bg: "bg-[#EEF2FB] dark:bg-[#2F3550]",
                text: "text-[#576CBC] dark:text-[#A8B7E8]",
                dot: "#576CBC",
              })}
              fetchMembersForCategory={fetchMembersForCategory}
            />
          )}
          {showGroupDetails && selectedRoom?.isGroup && (
            <GroupDetails
              roomId={selectedRoom.id}
              userId={userId}
              authToken={token}
              onClose={() => setShowGroupDetails(false)}
              onDeleteGroup={deleteSelectedGroup}
            />
          )}
        </AnimatePresence>
      </div>
    </BaseLayout3>
  );
}