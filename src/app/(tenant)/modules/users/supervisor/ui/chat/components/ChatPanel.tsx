"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  FiArrowLeft,
  FiCheck,
  FiClock,
  FiMoreVertical,
  FiPlus,
  FiX,
} from "react-icons/fi";
import { TbCancel } from "react-icons/tb";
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
  onSend: (event: React.FormEvent, replyTo?: ReplyTarget, file?: File) => Promise<void>;
  getInitials: (name: string) => string;
  getRoleLabel: (role: string) => string;
  formatMessageTime: (date: string) => string;
}

const messageSeenUsersUrl = (messageId: string, userId: string) =>
  `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.CHAT.USER_MESSAGE_SEEN_USERS("TENANT", messageId, userId)}`;

const getAttachmentHref = (url: string) => {
  if (/^(data|blob):/i.test(url)) return url;
  if (/^https?:\/\//i.test(url)) return url;
  if (url.startsWith("/")) return `${API_BASE}${url}`;
  return `${API_BASE}${AppApiEndpoints.FILEUPLOAD.GET_UPLOAD}/${encodeURIComponent(url)}`;
};

const formatFileSize = (size: number) => {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const isImageAttachment = (attachment: ChatMessage["attachment"]) =>
  Boolean(attachment && (
    attachment.type.toLowerCase().startsWith("image/") ||
    /\.(avif|bmp|gif|heic|heif|jpe?g|png|svg|tiff?|webp)$/i.test(attachment.name)
  ));

const getReplyPreviewText = (message: ChatMessage) => {
  if (message.message) return message.message;
  if (!message.attachment) return "Message";
  return isImageAttachment(message.attachment) ? "Image" : message.attachment.name;
};

function ChatImageAttachment({
  attachment,
  authToken,
  onOpen,
  onFallback,
}: {
  attachment: NonNullable<ChatMessage["attachment"]>;
  authToken: string;
  onOpen: (src: string) => void;
  onFallback: () => void;
}) {
  const [previewUrl, setPreviewUrl] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let objectUrl = "";
    let cancelled = false;
    const url = attachment.url;
    if (!url) {
      setFailed(true);
      return;
    }

    if (/^(data|blob|https?:\/\/)/i.test(url)) {
      setPreviewUrl(url);
      setFailed(false);
      return;
    }

    const loadImage = async () => {
      try {
        const response = await fetch(getAttachmentHref(url), {
          credentials: "omit",
          headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
        });
        if (!response.ok) {
          throw new Error(`Could not load image preview (HTTP ${response.status}).`);
        }
        objectUrl = URL.createObjectURL(await response.blob());
        if (!cancelled) {
          setPreviewUrl(objectUrl);
          setFailed(false);
        }
      } catch (error) {
        if (cancelled) return;
        console.error("[SupervisorChat] Could not load image preview", error);
        setFailed(true);
      }
    };

    void loadImage();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [attachment.url, authToken]);

  if (failed) {
    return (
      <button
        type="button"
        onClick={onFallback}
        className="mt-1 flex max-w-[260px] items-center gap-2 px-1 py-1 text-left text-[11px] text-[#3B496D] hover:underline dark:text-[#C7D0EF]"
      >
        <GrAttachment size={13} className="shrink-0" />
        <span className="min-w-0 flex-1 truncate">{attachment.name}</span>
        {attachment.size > 0 && <span className="shrink-0 opacity-70">{formatFileSize(attachment.size)}</span>}
      </button>
    );
  }

  return (
    <div className="mt-1 w-[min(260px,65vw)]">
      {previewUrl ? (
        <button
          type="button"
          onClick={() => onOpen(previewUrl)}
          aria-label={`Preview image ${attachment.name}`}
          className="block w-full cursor-zoom-in rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#576CBC]"
        >
          <Image
            src={previewUrl}
            alt={attachment.name}
            width={520}
            height={440}
            unoptimized
            className="max-h-[220px] w-full rounded-lg object-contain"
          />
        </button>
      ) : (
        <div className="flex h-[150px] items-end p-3">
          <div className="h-2 w-2/3 animate-pulse rounded-full bg-[#D9DEEA] dark:bg-[#454A55]" />
        </div>
      )}
    </div>
  );
}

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
  onOpenImage,
  onOpenAttachment,
}: {
  message: ChatMessage;
  userId: string;
  authToken: string;
  onClose: () => void;
  formatMessageTime: (date: string) => string;
  onOpenImage: (src: string, name: string) => void;
  onOpenAttachment: (url: string) => Promise<void>;
}) {
  const [users, setUsers] = useState<SeenUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const attachment = message.attachment;
  const hasImageAttachment = Boolean(attachment && isImageAttachment(attachment));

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
          <div className={`ml-auto max-w-[88%] ${hasImageAttachment
            ? ""
            : "rounded-xl rounded-br-sm bg-[#576CBC] px-3.5 py-3 text-white shadow-sm"}`}>
            {message.message && (
              <p className={`whitespace-pre-wrap break-words text-[13px] leading-5 ${hasImageAttachment
                ? "mb-2 rounded-xl rounded-br-sm bg-[#576CBC] px-3.5 py-3 text-white shadow-sm"
                : ""}`}>
                {message.message}
              </p>
            )}
            {attachment ? (
              isImageAttachment(attachment) ? (
                <ChatImageAttachment
                  attachment={attachment}
                  authToken={authToken}
                  onOpen={(src) => onOpenImage(src, attachment.name)}
                  onFallback={() => {
                    if (attachment.url) void onOpenAttachment(attachment.url);
                  }}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (attachment.url) void onOpenAttachment(attachment.url);
                  }}
                  disabled={!attachment.url}
                  className="mt-2 flex w-full max-w-[260px] items-center gap-2 rounded-md bg-white/15 px-2.5 py-2 text-left text-[11px] transition hover:bg-white/20 disabled:cursor-default disabled:opacity-70"
                >
                  <GrAttachment size={13} className="shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{attachment.name}</span>
                  {attachment.size > 0 && <span className="shrink-0 opacity-70">{formatFileSize(attachment.size)}</span>}
                </button>
              )
            ) : !message.message ? (
              <p className="text-[13px] leading-5">Attachment</p>
            ) : null}
            <p className={`mt-2 text-right text-[10px] ${hasImageAttachment
              ? "text-[#9299A5] dark:text-[#A0A0A0]"
              : "text-white/75"}`}>
              {formatMessageTime(message.createdAt)}
            </p>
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
  const [lightboxImage, setLightboxImage] = useState<{ src: string; name: string } | null>(null);
  const roomMenuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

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
    setLightboxImage(null);
  }, [selectedRoom?.id]);

  useEffect(() => {
    if (!lightboxImage) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightboxImage(null);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [lightboxImage]);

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

  const handleOpenAttachment = async (
    attachmentUrl: string,
  ) => {
    if (/^(data|blob):/i.test(attachmentUrl) || /^https?:\/\//i.test(attachmentUrl)) {
      window.open(attachmentUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setActionError("");
    const popup = window.open("about:blank", "_blank");
    if (!popup) {
      setActionError("Allow pop-ups to open this attachment.");
      return;
    }

    try {
      const response = await fetch(getAttachmentHref(attachmentUrl), {
        method: "GET",
        credentials: "omit",
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.message || `Could not open attachment (HTTP ${response.status}).`);
      }

      const objectUrl = URL.createObjectURL(await response.blob());
      popup.opener = null;
      popup.location.replace(objectUrl);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } catch (attachmentError) {
      popup.close();
      const message = attachmentError instanceof Error
        ? attachmentError.message
        : "Could not open attachment.";
      setActionError(message);
      console.error("[SupervisorChat] Could not open attachment", attachmentError);
    }
  };

  const handleSend = (event: React.FormEvent) => {
    void onSend(event, replyTo ? {
      messageId: replyTo.id,
      message: replyTo.message,
      senderName: replyTo.senderName,
      senderId: replyTo.senderId,
    } : undefined, selectedFile ?? undefined)
      .then(() => {
        setReplyTo(null);
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      })
      .catch((sendError: unknown) => {
        setActionError(sendError instanceof Error ? sendError.message : "Could not send message.");
      });
  };

  useEffect(() => {
    setSelectedFile(null);
    setReplyTo(null);
    setActionError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [selectedRoom?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: "end" });
  }, [messages, messagesLoading, messagesEndRef]);

  return (
    <section className="flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-lg bg-white dark:bg-[#343434]">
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
                      const imageOnlyMessage = !message.isDeleted &&
                        Boolean(message.attachment && isImageAttachment(message.attachment)) &&
                        !message.message &&
                        !message.replyTo;
                      return (
                        <div key={message.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}>
                          <div className="group relative max-w-[65%]">
                            <div className={`inline-block ${imageOnlyMessage
                              ? ""
                              : `rounded-2xl px-3 py-2 ${message.isDeleted
                              ? "rounded-bl-md rounded-br-md border border-[#E4E6EB] bg-[#F5F6F8] dark:border-[#424242] dark:bg-[#2B2B2B]"
                              : isMine
                                ? "rounded-br-md bg-[#576CBC] text-white"
                                : "rounded-bl-md border border-[#EEEEEE] bg-white text-[#252B3A] dark:border-[#333] dark:bg-[#242424] dark:text-[#E2E2E2]"}`}`}>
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
                                  <TbCancel size={12} />
                                  {deletedLabel}
                                </p>
                              ) : (
                                <>
                                  {message.message && (
                                    <p className="whitespace-pre-wrap break-words text-[12px] leading-[18px]">{message.message}</p>
                                  )}
                                  {message.attachment && (
                                    isImageAttachment(message.attachment) ? (
                                      <ChatImageAttachment
                                        attachment={message.attachment}
                                        authToken={authToken}
                                        onOpen={(src) => setLightboxImage({ src, name: message.attachment?.name ?? "Image" })}
                                        onFallback={() => {
                                          if (message.attachment?.url) void handleOpenAttachment(message.attachment.url);
                                        }}
                                      />
                                    ) : (
                                      <a
                                        href={message.attachment.url ? getAttachmentHref(message.attachment.url) : undefined}
                                        target="_blank"
                                        rel="noreferrer"
                                        onClick={(event) => {
                                          if (message.attachment?.url) {
                                            event.preventDefault();
                                            void handleOpenAttachment(message.attachment.url);
                                          }
                                        }}
                                        aria-disabled={!message.attachment.url}
                                        className={`mt-1 flex max-w-[260px] items-center gap-2 rounded-md px-2 py-1.5 text-[11px] ${isMine
                                          ? "bg-white/15 text-white"
                                          : "bg-[#F1F3F8] text-[#3B496D] dark:bg-[#30343B] dark:text-[#C7D0EF]"} ${message.attachment.url ? "hover:underline" : "cursor-default"}`}
                                      >
                                        <GrAttachment size={13} className="shrink-0" />
                                        <span className="min-w-0 flex-1 truncate">{message.attachment.name}</span>
                                        {message.attachment.size > 0 && (
                                          <span className="shrink-0 opacity-70">{formatFileSize(message.attachment.size)}</span>
                                        )}
                                      </a>
                                    )
                                  )}
                                </>
                              )}
                              {!message.isDeleted && (
                                <div className="mt-1 flex items-center justify-end gap-1 text-[10px]">
                                  <span className={`leading-none ${imageOnlyMessage
                                    ? "text-[#9B9FA8] dark:text-[#8a8a8a]"
                                    : isMine ? "text-white/70" : "text-[#9B9FA8] dark:text-[#8a8a8a]"}`}>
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
            {selectedFile && (
              <div className={`mb-2 flex items-center gap-2 px-2.5 py-2 ${selectedFile.type.startsWith("image/")
                ? ""
                : "rounded-md border border-[#E5E8EF] bg-[#F8F9FC] dark:border-[#454545] dark:bg-[#2c2c2c]"}`}>
                <GrAttachment size={13} className="shrink-0 text-[#576CBC]" />
                <span className="min-w-0 flex-1 truncate text-[11px] text-[#333B4A] dark:text-[#E2E2E2]">{selectedFile.name}</span>
                <span className="shrink-0 text-[10px] text-[#8C919C]">{formatFileSize(selectedFile.size)}</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  disabled={sending}
                  aria-label="Remove attachment"
                  className="rounded p-1 text-[#8C919C] hover:bg-[#ECEEF2] hover:text-[#3B4250] disabled:opacity-50 dark:hover:bg-[#414141] dark:hover:text-white"
                >
                  <FiX size={13} />
                </button>
              </div>
            )}
            {replyTo && (
              <div className="mb-2 flex items-start justify-between gap-2 rounded-md border-l-2 border-[#576CBC] bg-[#F4F6FB] px-3 py-2 dark:bg-[#2c2c2c]">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold text-[#576CBC]">Replying to</p>
                  <p className="truncate text-[11px] text-[#555D70] dark:text-[#C5C7CE]">{getReplyPreviewText(replyTo)}</p>
                </div>
                <button type="button" onClick={() => setReplyTo(null)} aria-label="Cancel reply" className="text-[#7C8492] hover:text-[#252B3A] dark:hover:text-white">
                  <FiX size={14} />
                </button>
              </div>
            )}
            <form onSubmit={handleSend} className="flex items-center rounded-lg bg-gray-50 p-1 dark:bg-[#2c2c2c]">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={sending}
                aria-label="Attach a file"
                className="ml-1 rounded p-1.5 text-[#010E30] hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50 dark:text-white dark:hover:bg-[#414141]"
              >
                <GrAttachment size={14} />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={(event) => {
                  setSelectedFile(event.target.files?.[0] ?? null);
                  setActionError("");
                }}
              />
              <input
                type="text"
                placeholder="Type a message"
                className="flex-1 bg-transparent px-2 py-1.5 text-xs text-[#010E30] outline-none dark:text-white"
                value={messageText}
                onChange={(event) => setMessageText(event.target.value)}
                disabled={sending}
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                disabled={(!messageText.trim() && !selectedFile) || sending}
                aria-label={sending ? selectedFile ? "Uploading attachment" : "Sending message" : "Send message"}
                className={`flex items-center gap-1.5 rounded-lg p-1.5 ${(messageText.trim() || selectedFile) && !sending ? "bg-[#576CBC] text-white" : "cursor-not-allowed bg-gray-200 text-gray-400 dark:bg-[#505050]"}`}
              >
                {sending && <span className="text-[10px]">{selectedFile ? "Uploading..." : "Sending..."}</span>}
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
              onOpenImage={(src, name) => setLightboxImage({ src, name })}
              onOpenAttachment={handleOpenAttachment}
            />
          )}
          {lightboxImage && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Image preview: ${lightboxImage.name}`}
              onClick={() => setLightboxImage(null)}
              className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4 sm:p-8"
            >
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Close image preview"
                className="absolute right-4 top-4 rounded-full p-2 text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                <FiX size={24} />
              </button>
              <Image
                src={lightboxImage.src}
                alt={lightboxImage.name}
                width={1600}
                height={1200}
                unoptimized
                onClick={(event) => event.stopPropagation()}
                className="max-h-full max-w-full object-contain"
              />
            </div>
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
