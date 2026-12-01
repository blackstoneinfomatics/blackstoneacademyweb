"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";
import {
  FiArrowLeft,
  FiCheck,
  FiClock,
  FiMoreVertical,
  FiPlus,
  FiX,
} from "react-icons/fi";
import { FaTelegramPlane } from "react-icons/fa";
import { GrAttachment } from "react-icons/gr";
import { motion } from "framer-motion";
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";
import type { ChatMessage, ChatRoom } from "../chat-types";

const API_BASE = AppApiEndpoints.API_END_POINT.replace(/\/$/, "");
const SUPERVISOR_GROUP_ROLE_KEYS = new Set(["ADMIN", "TEACHER", "ACADEMICCOACH"]);

type ReplyTarget = NonNullable<ChatMessage["replyTo"]>;
type SeenUser = {
  userId?: string;
  tenantId?: string;
  name?: string;
  userName?: string;
  tenantName?: string;
  seenAt?: string;
  timestamp?: string;
};

interface ChatPanelProps {
  selectedRoom: ChatRoom | null;
  userId: string;
  authToken: string;
  messages: ChatMessage[];
  messagesLoading: boolean;
  messageText: string;
  setMessageText: (message: string) => void;
  sending: boolean;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  onBack: () => void;
  onGroupDetails: () => void;
  onClearChat: () => Promise<void>;
  onDeleteChat: () => void;
  onDeleteMessage: (messageId: string) => Promise<void>;
  onSend: (event: React.FormEvent, replyTo?: ReplyTarget) => Promise<void>;
  getInitials: (name: string) => string;
  getRoleLabel: (role: string) => string;
  formatMessageTime: (date: string) => string;
}

const messageSeenUsersUrl = (messageId: string, userId: string) =>
  `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.CHAT.USER_MESSAGE_SEEN_USERS("TENANT", messageId, userId)}`;

const getSeenUsers = (result: unknown): SeenUser[] => {
  const data = result && typeof result === "object" && "data" in result
    ? (result as { data?: unknown }).data
    : undefined;
  if (Array.isArray(data)) return data as SeenUser[];
  if (!data || typeof data !== "object") return [];
  const details = data as Record<string, unknown>;
  for (const key of ["seenUsers", "users", "items", "list", "seen"]) {
    if (Array.isArray(details[key])) return details[key] as SeenUser[];
  }
  return [];
};

function MessageInfoModal({
  message,
  userId,
  authToken,
  onClose,
  formatMessageTime,
}: {
  message: ChatMessage;
  userId: string;
  authToken: string;
  onClose: () => void;
  formatMessageTime: (date: string) => string;
}) {
  const [users, setUsers] = useState<SeenUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const loadSeenUsers = async () => {
      try {
        const response = await fetch(messageSeenUsersUrl(message.id, userId), {
          cache: "no-store",
          headers: {
            "Content-Type": "application/json",
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
          },
          signal: controller.signal,
        });
        const result = await response.json();
        if (!response.ok || result?.success === false) {
          throw new Error(result?.message || `Could not load message info (HTTP ${response.status}).`);
        }
        setUsers(getSeenUsers(result));
      } catch (fetchError) {
        if (controller.signal.aborted) return;
        console.error("[SupervisorChat] Could not load message info", fetchError);
        setError(fetchError instanceof Error ? fetchError.message : "Could not load message info.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void loadSeenUsers();
    return () => controller.abort();
  }, [authToken, message.id, userId]);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="message-info-title"
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-[420px] overflow-hidden rounded-xl border border-[#E7EAF0] bg-white shadow-2xl dark:border-[#42464D] dark:bg-[#262A30]"
      >
        <div className="flex items-center justify-between border-b border-[#ECEEF2] px-5 py-4 dark:border-[#3B4048]">
          <h3 id="message-info-title" className="text-[15px] font-semibold text-[#172033] dark:text-white">Message info</h3>
          <button type="button" onClick={onClose} aria-label="Close message info" className="rounded-md p-2 text-[#7C8492] hover:bg-[#F1F3F6] dark:hover:bg-[#383D45]">
            <FiX size={16} />
          </button>
        </div>
        <div className="space-y-5 p-5">
          <div className="ml-auto max-w-[88%] rounded-xl rounded-br-sm bg-[#576CBC] px-3.5 py-3 text-white shadow-sm">
            <p className="whitespace-pre-wrap break-words text-[13px] leading-5">{message.message || "Attachment"}</p>
            <p className="mt-2 text-right text-[10px] text-white/75">{formatMessageTime(message.createdAt)}</p>
          </div>
          <section className="border-t border-[#ECEEF2] pt-4 dark:border-[#3B4048]">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[12px] font-semibold text-[#172033] dark:text-white">
                <FiCheck className="text-[#2F8F76]" size={14} />
                Seen by
              </div>
              {!loading && !error && <span className="rounded-full bg-[#E5F3EF] px-2 py-0.5 text-[10px] font-semibold text-[#287A66]">{users.length}</span>}
            </div>
            {loading ? (
              <div className="flex items-center gap-2 py-2 text-[11px] text-[#7C8492]"><FiClock size={13} /> Loading seen details...</div>
            ) : error ? (
              <p role="alert" className="py-2 text-[11px] text-red-500">{error}</p>
            ) : users.length === 0 ? (
              <p className="py-2 text-[11px] text-[#9299A5]">Not seen yet</p>
            ) : (
              <div className="divide-y divide-[#ECEEF2] dark:divide-[#3B4048]">
                {users.map((user, index) => {
                  const name = user.name || user.userName || user.tenantName || user.userId || user.tenantId || "Unknown";
                  const rawSeenAt = user.seenAt || user.timestamp;
                  const seenAt = rawSeenAt ? new Date(rawSeenAt) : null;
                  return (
                    <div key={`${user.userId ?? user.tenantId ?? name}-${index}`} className="flex items-center gap-3 py-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E9EEF8] text-[11px] font-semibold text-[#4863A8] dark:bg-[#343D50] dark:text-[#B5C5F1]">
                        {name.trim().charAt(0).toUpperCase() || "?"}
                      </div>
                      <span className="min-w-0 flex-1 truncate text-[12px] font-medium text-[#263044] dark:text-[#E7EAF0]">{name}</span>
                      {seenAt && !Number.isNaN(seenAt.getTime()) && (
                        <span className="text-[10px] text-[#9299A5]">{seenAt.toLocaleString()}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function MessageActions({
  isMine,
  canReply,
  onInfo,
  onReply,
  onDelete,
}: {
  isMine: boolean;
  canReply: boolean;
  onInfo: () => void;
  onReply: () => void;
  onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  const run = (action: () => void) => {
    action();
    setOpen(false);
  };

  return (
    <div ref={ref} className="absolute right-1 top-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label="Message options"
        className="flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-gray-600 shadow-sm hover:bg-white dark:bg-[#2C2C2C]/90 dark:text-gray-300"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <div className="absolute right-0 top-6 z-30 w-24 overflow-hidden rounded-md border border-gray-200 bg-white shadow-lg dark:border-[#454545] dark:bg-[#2C2C2C]">
          {isMine && <button type="button" onClick={() => run(onInfo)} className="block w-full px-3 py-1.5 text-left text-[11px] text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-[#3A3A3A]">Info</button>}
          {canReply && <button type="button" onClick={() => run(onReply)} className="block w-full px-3 py-1.5 text-left text-[11px] text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-[#3A3A3A]">Reply</button>}
          {isMine && <button type="button" onClick={() => run(onDelete)} className="block w-full px-3 py-1.5 text-left text-[11px] text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-[#3A3A3A]">Delete</button>}
        </div>
      )}
    </div>
  );
}

const getMessageDateLabel = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const groupMessagesByDate = (messages: ChatMessage[]) => {
  const groups = new Map<string, ChatMessage[]>();
  messages.forEach((message) => {
    const label = getMessageDateLabel(message.createdAt);
    const group = groups.get(label) ?? [];
    group.push(message);
    groups.set(label, group);
  });
  return Array.from(groups.entries());
};

const getRoomMemberCount = (room: ChatRoom) => {
  for (const key of ["members", "receivers", "participants", "users"]) {
    const value = room.raw[key];
    if (Array.isArray(value)) {
      const members = value.filter((member): member is Record<string, unknown> =>
        Boolean(member) && typeof member === "object",
      );
      const selectedMembers = members.filter((member) => member.isSelected === true);
      return selectedMembers.length || members.every((member) => !("isSelected" in member))
        ? (selectedMembers.length || members.length)
        : selectedMembers.length;
    }
  }
  return null;
};

const getStoredTenantId = () => {
  for (const key of ["tenantId", "tenantCode", "TenantId", "TENANT_ID", "selectedTenantId", "TENANT_CODE", "currentTenantId", "tenant"]) {
    const value = window.localStorage.getItem(key)?.trim();
    if (!value) continue;
    if (!value.startsWith("{")) return value;
    try {
      const tenant = JSON.parse(value) as Record<string, unknown>;
      const tenantId = tenant.tenantId ?? tenant.tenantCode ?? tenant.id ?? tenant._id;
      if (tenantId) return String(tenantId);
    } catch (error) {
      console.error("[SupervisorChat] Could not parse tenant ID for group member count", error);
    }
  }
  return "";
};

const getStatusColor = (status?: string) => {
  switch (status?.toLowerCase()) {
    case "online":
      return "bg-green-400";
    case "busy":
      return "bg-yellow-400";
    default:
      return "bg-gray-300";
  }
};

export default function ChatPanel({
  selectedRoom,
  userId,
  authToken,
  messages,
  messagesLoading,
  messageText,
  setMessageText,
  sending,
  messagesEndRef,
  onBack,
  onGroupDetails,
  onClearChat,
  onDeleteChat,
  onDeleteMessage,
  onSend,
  getInitials,
  getRoleLabel,
  formatMessageTime,
}: ChatPanelProps) {
  const [showRoomMenu, setShowRoomMenu] = useState(false);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [infoMessage, setInfoMessage] = useState<ChatMessage | null>(null);
  const [clearing, setClearing] = useState(false);
  const [deletingMessageId, setDeletingMessageId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [groupMemberCount, setGroupMemberCount] = useState<number | null>(null);
  const roomMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selectedRoom?.isGroup) {
      setGroupMemberCount(null);
      return;
    }

    const tenantId = getStoredTenantId();
    const fallbackCount = getRoomMemberCount(selectedRoom);
    if (!tenantId || !userId) {
      setGroupMemberCount(fallbackCount);
      return;
    }

    const controller = new AbortController();
    setGroupMemberCount(fallbackCount);
    const loadGroupMemberCount = async () => {
      try {
        const rolesResponse = await fetch(
          `${API_BASE}/tenant-portal/${encodeURIComponent(tenantId)}/roles`,
          {
            cache: "no-store",
            headers: {
              "Content-Type": "application/json",
              ...(authToken ? { Authorization: "Bearer " + authToken } : {}),
            },
            signal: controller.signal,
          },
        );
        if (!rolesResponse.ok) {
          throw new Error(`Could not load tenant roles (HTTP ${rolesResponse.status}).`);
        }
        const rolesResult: unknown = await rolesResponse.json();
        const tenantRoles = rolesResult && typeof rolesResult === "object" && "data" in rolesResult
          ? (rolesResult as { data?: unknown }).data
          : undefined;
        if (!Array.isArray(tenantRoles)) {
          throw new Error("The tenant roles response did not contain a roles list.");
        }
        const roles = Array.from(new Set(
          tenantRoles
            .filter((role): role is string => typeof role === "string" && Boolean(role.trim()))
            .map((role) => role.trim())
            .filter((role) => SUPERVISOR_GROUP_ROLE_KEYS.has(role.toUpperCase().replace(/[\s_-]/g, ""))),
        ));
        const selectedMemberIds = new Set<string>();
        await Promise.all(roles.map(async (role) => {
          const query = new URLSearchParams({
            tenantId,
            userId,
            payloadUserId: userId,
            role: role.toUpperCase(),
            page: "1",
            limit: "100",
          });
          const url = `${API_BASE}/user/chat/TENANT/groupuser/${encodeURIComponent(selectedRoom.id)}?${query.toString()}`;
          const response = await fetch(url, {
            cache: "no-store",
            headers: {
              "Content-Type": "application/json",
              ...(authToken ? { Authorization: "Bearer " + authToken } : {}),
            },
            signal: controller.signal,
          });
          if (!response.ok) {
            throw new Error(`Could not load ${role} group members (HTTP ${response.status}).`);
          }

          const result: unknown = await response.json();
          const data = result && typeof result === "object" && "data" in result
            ? (result as { data?: unknown }).data
            : undefined;
          const members = data && typeof data === "object" && "members" in data
            ? (data as { members?: unknown }).members
            : undefined;
          if (!Array.isArray(members)) {
            throw new Error(`The ${role} group-members response did not contain a members list.`);
          }

          members.forEach((member) => {
            if (!member || typeof member !== "object") return;
            const record = member as Record<string, unknown>;
            const memberId = record.userId ?? record.tenantId ?? record._id;
            if (record.isSelected === true && typeof memberId === "string" && memberId) {
              selectedMemberIds.add(memberId);
            }
          });
        }));

        if (!controller.signal.aborted) setGroupMemberCount(selectedMemberIds.size);
      } catch (countError) {
        if (controller.signal.aborted) return;
        console.error("[SupervisorChat] Could not load group member count", countError);
        setGroupMemberCount(fallbackCount);
      }
    };

    void loadGroupMemberCount();
    return () => controller.abort();
  }, [authToken, selectedRoom, userId]);

  useEffect(() => {
    setReplyTo(null);
    setActionError("");
    setShowRoomMenu(false);
  }, [selectedRoom?.id]);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (roomMenuRef.current && !roomMenuRef.current.contains(event.target as Node)) setShowRoomMenu(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  const handleClearChat = async () => {
    setClearing(true);
    setActionError("");
    try {
      await onClearChat();
      setReplyTo(null);
      setShowRoomMenu(false);
    } catch (clearError) {
      setActionError(clearError instanceof Error ? clearError.message : "Could not clear chat.");
    } finally {
      setClearing(false);
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    setDeletingMessageId(messageId);
    setActionError("");
    try {
      await onDeleteMessage(messageId);
    } catch (deleteError) {
      setActionError(deleteError instanceof Error ? deleteError.message : "Could not delete message.");
    } finally {
      setDeletingMessageId(null);
    }
  };

  const handleSend = (event: React.FormEvent) => {
    void onSend(event, replyTo ? {
      messageId: replyTo.id,
      message: replyTo.message,
      senderName: replyTo.senderName,
      senderId: replyTo.senderId,
    } : undefined)
      .then(() => setReplyTo(null))
      .catch((sendError: unknown) => {
        setActionError(sendError instanceof Error ? sendError.message : "Could not send message.");
      });
  };

  return (
    <section className="flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-lg bg-white shadow-[0_6.36px_19.09px_0_rgba(153,153,153,0.15)] dark:bg-[#343434]">
      {selectedRoom ? (
        <>
          <div className="flex h-[58px] flex-shrink-0 items-center justify-between border-b border-[#EEEEEE] px-4 dark:border-[#3F3F3F]">
            <div className="flex min-w-0 items-center gap-3">
              <button type="button" onClick={onBack} className="rounded p-1 text-[#7B8190] hover:bg-gray-100 dark:hover:bg-[#414141] md:hidden" aria-label="Back to conversations">
                <FiArrowLeft size={20} />
              </button>
              <div className="relative flex-none">
                <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-md bg-[#E7E8EC] dark:bg-[#242424]">
                  {selectedRoom.profileImage ? (
                    <img
                      src={selectedRoom.profileImage}
                      alt={selectedRoom.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-[13px] font-semibold text-[#9297A2] dark:text-[#B5B5B5]">
                      {getInitials(selectedRoom.name)}
                    </span>
                  )}
                </div>
                {!selectedRoom.isGroup && (
                  <span className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-[#343434] ${getStatusColor(selectedRoom.status)}`} />
                )}
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-[13px] font-semibold text-[#252B3A] dark:text-white">{selectedRoom.name}</h3>
                {selectedRoom.isGroup ? (
                  <p className="flex items-center gap-1 text-[10px] text-[#8C919C] dark:text-[#B5B5B5]">
                    Members
                    <span className="rounded bg-[#E6EAF2] px-1.5 py-[1px] text-[9px] font-medium text-[#576CBC] dark:bg-[#3A4570] dark:text-[#A8B7E8]">
                      {groupMemberCount ?? "—"}
                    </span>
                  </p>
                ) : (
                  <p className="truncate text-[10px] text-[#8C919C] dark:text-[#B5B5B5]">{getRoleLabel(selectedRoom.role)}</p>
                )}
              </div>
            </div>
            <div className="relative flex-shrink-0" ref={roomMenuRef}>
              <button
                type="button"
                onClick={() => setShowRoomMenu((open) => !open)}
                aria-label="Conversation options"
                className="rounded-md p-2 text-[#777D89] hover:bg-gray-100 dark:text-[#B5B5B5] dark:hover:bg-[#2F2F2F]"
              >
                <FiMoreVertical size={17} />
              </button>
              {showRoomMenu && (
                <div className="absolute right-0 top-10 z-40 w-[140px] overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-[#2c2c2c]">
                  {selectedRoom.isGroup && (
                    <button type="button" onClick={() => { setShowRoomMenu(false); onGroupDetails(); }} className="block w-full px-3 py-2 text-left text-[11px] text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-[#444]">
                      Group Details
                    </button>
                  )}
                  <button type="button" onClick={() => void handleClearChat()} disabled={clearing} className="block w-full px-3 py-2 text-left text-[11px] text-gray-700 hover:bg-gray-100 disabled:opacity-60 dark:text-gray-200 dark:hover:bg-[#444]">
                    {clearing ? "Clearing..." : "Clear chat"}
                  </button>
                  <button type="button" onClick={() => { setShowRoomMenu(false); onDeleteChat(); }} className="block w-full px-3 py-2 text-left text-[11px] text-red-500 hover:bg-gray-100 dark:hover:bg-[#444]">
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto bg-[#FBFBFB] px-5 py-4 dark:bg-[#2c2c2c]">
            {messagesLoading ? (
              <p className="py-6 text-center text-[11px] text-gray-400">Loading messages…</p>
            ) : messages.length === 0 ? (
              <p className="py-6 text-center text-[11px] text-gray-400">No messages yet</p>
            ) : (
              groupMessagesByDate(messages).map(([date, groupedMessages]) => (
                <div key={date} className="mb-2">
                  <div className="my-4 flex items-center justify-center">
                    <span className="rounded-full border border-[#EEEEEE] bg-white px-3 py-1 text-[10px] font-medium text-[#A3A7B0] dark:border-[#3F3F3F] dark:bg-[#2c2c2c] dark:text-[#8a8a8a]">
                      {date}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {groupedMessages.map((message) => {
                      const isMine = message.senderId === userId;
                      const deletedLabel = message.deletedBy === userId || message.deletedByName === "You"
                        ? "You deleted this message"
                        : `Deleted by ${message.deletedByName || message.senderName || "Unknown"}`;
                      const isDeleting = deletingMessageId === message.id;
                      return (
                        <div key={message.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                          <div className="group relative max-w-[65%]">
                            <div className={`inline-block rounded-2xl px-3 py-2 ${message.isDeleted
                              ? "rounded-bl-md rounded-br-md border border-dashed border-[#D5D9E2] bg-transparent dark:border-[#555]"
                              : isMine
                                ? "rounded-br-md bg-[#576CBC] text-white"
                                : "rounded-bl-md border border-[#EEEEEE] bg-white text-[#252B3A] dark:border-[#333] dark:bg-[#242424] dark:text-[#E2E2E2]"}`}>
                              {message.replyTo && !message.isDeleted && (
                                <div className={`mb-1.5 rounded-md border-l-2 px-2 py-1 text-[10px] ${isMine
                                  ? "border-white/50 bg-white/10 text-white/90"
                                  : "border-[#576CBC] bg-[#EEF2FB] text-[#4A5A8A] dark:bg-[#2F3550] dark:text-[#A8B7E8]"}`}>
                                  <p className="truncate font-semibold">{message.replyTo.senderName}</p>
                                  <p className="truncate opacity-90">{message.replyTo.message}</p>
                                </div>
                              )}
                              {message.isDeleted ? (
                                <p className="flex items-center gap-1.5 text-[12px] italic leading-[18px] text-[#9B9FA8] dark:text-[#8a8a8a]">
                                  <FiX size={12} />
                                  {deletedLabel}
                                </p>
                              ) : (
                                <p className="whitespace-pre-wrap break-words text-[12px] leading-[18px]">{message.message}</p>
                              )}
                              {!message.isDeleted && (
                                <div className="mt-1 flex items-center justify-end gap-1 text-[10px]">
                                  <span className={`leading-none ${isMine ? "text-white/70" : "text-[#9B9FA8] dark:text-[#8a8a8a]"}`}>
                                    {isDeleting ? "Deleting…" : formatMessageTime(message.createdAt)}
                                  </span>
                                  {isMine && (
                                    <span className="ml-1 inline-flex items-center gap-[3px]">
                                      <span className="inline-block h-[6px] w-[6px] rounded-full bg-white/90" />
                                      <span className="inline-block h-[6px] w-[6px] rounded-full bg-white/40" />
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                            {!message.isDeleted && !isDeleting && (
                              <MessageActions
                                isMine={isMine}
                                canReply
                                onInfo={() => setInfoMessage(message)}
                                onReply={() => setReplyTo(message)}
                                onDelete={() => void handleDeleteMessage(message.id)}
                              />
                            )}
                            {isDeleting && <span className="mt-1 block text-right text-[10px] text-[#8C919C]">Deleting...</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="flex-shrink-0 border-t border-[#EEEEEE] bg-white p-3 dark:border-[#3F3F3F] dark:bg-[#343434]">
            {actionError && <p role="alert" className="mb-2 text-[11px] text-red-500">{actionError}</p>}
            {replyTo && (
              <div className="mb-2 flex items-start justify-between gap-2 rounded-md border-l-2 border-[#576CBC] bg-[#F4F6FB] px-3 py-2 dark:bg-[#2c2c2c]">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold text-[#576CBC]">Replying to {replyTo.senderName}</p>
                  <p className="truncate text-[11px] text-[#555D70] dark:text-[#C5C7CE]">{replyTo.message}</p>
                </div>
                <button type="button" onClick={() => setReplyTo(null)} aria-label="Cancel reply" className="text-[#7C8492] hover:text-[#252B3A] dark:hover:text-white">
                  <FiX size={14} />
                </button>
              </div>
            )}
            <form onSubmit={handleSend} className="flex items-center rounded-lg bg-gray-50 p-1 dark:bg-[#2c2c2c]">
              <span className="ml-1 p-1.5 text-[#010E30] dark:text-white" aria-hidden="true">
                <GrAttachment size={14} />
              </span>
              <input
                type="text"
                placeholder="Type a message"
                className="flex-1 bg-transparent px-2 py-1.5 text-xs text-[#010E30] outline-none dark:text-white"
                value={messageText}
                onChange={(event) => setMessageText(event.target.value)}
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                disabled={!messageText.trim() || sending}
                aria-label="Send message"
                className={`flex items-center rounded-lg p-1.5 ${messageText.trim() && !sending ? "bg-[#576CBC] text-white" : "cursor-not-allowed bg-gray-200 text-gray-400 dark:bg-[#505050]"}`}
              >
                <FaTelegramPlane size={14} />
              </motion.button>
            </form>
          </div>
          {infoMessage && (
            <MessageInfoModal
              message={infoMessage}
              userId={userId}
              authToken={authToken}
              onClose={() => setInfoMessage(null)}
              formatMessageTime={formatMessageTime}
            />
          )}
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF2FB] dark:bg-[#2c2c2c]">
            <FiPlus size={22} className="text-[#576CBC]" />
          </div>
          <p className="text-[13px] font-medium text-[#252B3A] dark:text-white">No conversation selected</p>
          <p className="max-w-[240px] text-center text-[11px] text-[#9A9EA8] dark:text-[#8a8a8a]">
            Pick a conversation, start a new chat, or create a group.
          </p>
        </div>
      )}
    </section>
  );
}
