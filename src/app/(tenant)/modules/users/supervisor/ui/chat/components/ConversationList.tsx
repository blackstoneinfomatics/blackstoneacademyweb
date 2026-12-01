"use client";

import Image from "next/image";
import { FiMessageCircle, FiPlus, FiSearch } from "react-icons/fi";
import { CONVERSATION_FILTERS } from "../chat-types";
import type { ChatRoom, ConversationFilter } from "../chat-types";

const formatRoomTime = (value: string): string => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
  }
  const daysAgo = Math.floor((now.getTime() - date.getTime()) / 86400000);
  if (daysAgo >= 0 && daysAgo < 7) return date.toLocaleDateString("en-US", { weekday: "short" });
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

interface ConversationListProps {
  userName: string;
  activeFilter: ConversationFilter;
  setActiveFilter: (filter: ConversationFilter) => void;
  search: string;
  setSearch: (search: string) => void;
  rooms: ChatRoom[];
  selectedRoom: ChatRoom | null;
  roomsLoading: boolean;
  onSelectRoom: (room: ChatRoom) => void;
  onNewChat: () => void;
  onNewGroup: () => void;
  getInitials: (name: string) => string;
  getRoleLabel: (role: string) => string;
}

export default function ConversationList({
  userName,
  activeFilter,
  setActiveFilter,
  search,
  setSearch,
  rooms,
  selectedRoom,
  roomsLoading,
  onSelectRoom,
  onNewChat,
  onNewGroup,
  getInitials,
  getRoleLabel,
}: ConversationListProps) {
  return (
    <aside className={`w-full md:w-[340px] md:flex-none h-full bg-white dark:bg-[#343434] rounded-lg  flex flex-col overflow-hidden ${selectedRoom ? "hidden md:flex" : "flex"}`}>
      <div className="p-3 flex-shrink-0">
        <div className="mb-2 flex items-center gap-3 border-b border-[#EEEEEE] pb-2 dark:border-[#414141]">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#E7EAF2] text-sm font-semibold text-[#153A66] dark:bg-[#414141] dark:text-white">
            {getInitials(userName)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-semibold text-[#010E30] dark:text-white">{userName}</p>
            <p className="text-xs text-[#7B8190] dark:text-[#B5B5B5]">Supervisor</p>
          </div>
        </div>
        <label className="relative block">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9EA3AE]" size={16} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by keyword"
            className="h-9 w-full rounded-md border border-[#E6E8EE] bg-white pl-9 pr-3 text-xs outline-none focus:border-[#576CBC] dark:border-[#4A4A4A] dark:bg-[#393939] dark:text-white"
          />
        </label>
      </div>

      <div className="flex items-center justify-between border-b border-[#EEEEEE] px-3 py-2 dark:border-[#414141]">
        <span className="text-[13px] font-medium text-[#101B41] dark:text-white">Ongoing Conversation</span>
        <select
          value={activeFilter}
          onChange={(event) => setActiveFilter(event.target.value as ConversationFilter)}
          aria-label="Filter conversations by role"
          className="min-w-[110px] rounded-md border border-[#E6E8EE] bg-white px-3 py-1.5 text-xs font-medium text-[#101B41] outline-none dark:border-[#4A4A4A] dark:bg-[#2c2c2c] dark:text-white"
        >
          {CONVERSATION_FILTERS.map((filter) => (
            <option key={filter.key} value={filter.key}>{filter.label}</option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between border-b border-[#EEEEEE] px-3 py-2 dark:border-[#414141]">
        <span className="text-[13px] font-medium text-[#101B41] dark:text-white">
          {activeFilter === "ALL" ? "All Chats" : `${CONVERSATION_FILTERS.find((filter) => filter.key === activeFilter)?.label ?? activeFilter} Chats`}
        </span>
        <span className="text-[11px] text-[#8C919C] dark:text-[#B5B5B5]">{rooms.length} total</span>
      </div>

      <div className="border-b border-[#EEEEEE] px-3 py-2 dark:border-[#414141]">
        {activeFilter === "GROUP" ? (
          <button
            type="button"
            onClick={onNewGroup}
            className="flex w-full items-center justify-center gap-1.5 rounded-md border border-[#576CBC] bg-white px-2.5 py-2 text-xs font-semibold text-[#576CBC] transition-colors hover:bg-[#EEF2FB] dark:border-[#3A4570] dark:bg-transparent dark:text-[#A8B7E8] dark:hover:bg-[#2F3550]"
          >
            <FiPlus size={14} />
            New Group
          </button>
        ) : (
          <button
            type="button"
            onClick={onNewChat}
            className="flex w-full items-center justify-center gap-1.5 rounded-md bg-[#576CBC] px-2.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4659a3]"
          >
            <FiPlus size={14} />
            New Chat
          </button>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-scroll [scrollbar-width:thin] [scrollbar-color:#B8C2D8_transparent] [&::-webkit-scrollbar]:w-[6px] [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#C7D0E0] [&::-webkit-scrollbar-thumb:hover]:bg-[#8798C9] dark:[scrollbar-color:#59647D_transparent] dark:[&::-webkit-scrollbar-thumb]:bg-[#59647D] dark:[&::-webkit-scrollbar-thumb:hover]:bg-[#8494BD]">
        {roomsLoading && rooms.length === 0 && (
          <div role="status" aria-label="Loading conversations" className="px-3 py-3">
            <div className="mb-3 flex items-center gap-2 rounded-lg border border-[#E8ECF5] bg-gradient-to-r from-[#F8FAFF] to-white px-3 py-2.5 dark:border-[#42464D] dark:from-[#30343B] dark:to-[#343434]">
              <span className="relative flex h-5 w-5 items-center justify-center">
                <span className="absolute h-5 w-5 animate-ping rounded-full bg-[#576CBC]/20" />
                <span className="relative h-2.5 w-2.5 rounded-full bg-[#576CBC]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-[#35436D] dark:text-[#D8DDF0]">Getting your chats ready</p>
                <p className="text-[10px] text-[#9299A8] dark:text-[#A5A8AF]">Syncing recent conversations…</p>
              </div>
              <span className="flex items-center gap-1" aria-hidden="true">
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    className="h-1 w-1 animate-pulse rounded-full bg-[#7E8FCB]"
                    style={{ animationDelay: `${dot * 160}ms` }}
                  />
                ))}
              </span>
            </div>
            <div className="space-y-1">
              {[0, 1, 2, 3].map((row) => (
                <div key={row} className="flex h-[64px] items-center gap-3 border-b border-[#F0F1F4] px-3 dark:border-[#3F3F3F]">
                  <div className="h-9 w-9 flex-none animate-pulse rounded-md bg-[#E9ECF3] dark:bg-[#454545]" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <div className={`h-3 animate-pulse rounded-full bg-[#E9ECF3] dark:bg-[#454545] ${row % 2 === 0 ? "w-24" : "w-32"}`} />
                      <div className="h-3 w-10 animate-pulse rounded bg-[#F0F2F7] dark:bg-[#414141]" />
                    </div>
                    <div className={`h-2.5 animate-pulse rounded-full bg-[#F0F2F7] dark:bg-[#414141] ${row % 2 === 0 ? "w-36" : "w-28"}`} />
                  </div>
                  <div className="h-2 w-8 animate-pulse rounded-full bg-[#F0F2F7] dark:bg-[#414141]" />
                </div>
              ))}
            </div>
            <span className="sr-only">Loading conversations...</span>
          </div>
        )}
        {rooms.map((room) => (
          <button
            key={room.id}
            type="button"
            onClick={() => onSelectRoom(room)}
            className={`flex h-[64px] w-full items-center gap-3 border-b border-[#F0F1F4] px-3 text-left transition-colors dark:border-[#3F3F3F] ${selectedRoom?.id === room.id ? "bg-[#F4F6FB] dark:bg-[#2c2c2c]" : "hover:bg-[#F7F8FC] dark:hover:bg-[#2F2F2F]"}`}
          >
            <div className="relative flex-none">
              <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-md bg-[#E7E8EC] dark:bg-[#242424]">
                {room.profileImage ? (
                  <Image src={room.profileImage} alt={room.name} width={36} height={36} unoptimized className="h-full w-full object-cover" />
                ) : (
                  <span className="text-[13px] font-semibold text-[#9297A2] dark:text-[#B5B5B5]">
                    {room.name.charAt(0).toUpperCase() || "B"}
                  </span>
                )}
              </div>
              <span className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white dark:border-[#343434] ${room.status?.toLowerCase() === "online" ? "bg-green-400" : room.status?.toLowerCase() === "busy" ? "bg-yellow-400" : "bg-gray-300"}`} />
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-[3px]">
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="truncate text-[12.5px] font-semibold text-[#252B3A] dark:text-white">
                  {room.name}
                </span>
                {room.role && !room.isGroup && (
                  <span className="flex-shrink-0 rounded bg-[#F1F3F7] px-1.5 py-[1px] text-[10px] text-[#687083] dark:bg-[#3A3A3A] dark:text-[#C0C4CC]">
                    {getRoleLabel(room.role)}
                  </span>
                )}
                {room.isGroup && (
                  <span className="flex-shrink-0 rounded bg-[#EEF2FB] px-1.5 py-[1px] text-[10px] text-[#576CBC] dark:bg-[#3A4570] dark:text-[#A8B7E8]">
                    Group
                  </span>
                )}
              </div>
              <p className="truncate text-[11.5px] leading-tight text-[#989DA8] dark:text-[#8a8a8a]">
                {room.lastMessage || "No messages yet"}
              </p>
            </div>
            <div className="flex min-w-[52px] flex-shrink-0 flex-col items-end justify-center gap-1">
              {room.planName && !room.isGroup && (
                <span className="max-w-[76px] truncate rounded bg-[#E6F7EC] px-1.5 py-[1px] text-[10px] text-[#22C55E]">
                  {room.planName}
                </span>
              )}
              <span className="text-[10.5px] leading-none text-[#A2A6AF] dark:text-[#8a8a8a]">
                {formatRoomTime(room.lastMessageAt)}
              </span>
              {room.unreadCount > 0 ? (
                <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#4F46E5] px-1 text-[9px] font-bold leading-none text-white shadow-sm">
                  {room.unreadCount > 99 ? "99+" : room.unreadCount}
                </span>
              ) : (
                <span className="h-[18px]" aria-hidden="true" />
              )}
            </div>
          </button>
        ))}
        {!roomsLoading && rooms.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center px-6 py-10 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#EEF2FB] dark:bg-[#2c2c2c]">
              <FiMessageCircle className="text-[#576CBC]" size={26} />
            </div>
            <p className="mb-1 text-[13px] font-semibold text-[#252B3A] dark:text-white">No chats yet</p>
            <p className="max-w-[200px] text-[11px] text-[#9A9EA8] dark:text-[#8a8a8a]">
              {activeFilter === "GROUP" ? "Create a group to get going." : activeFilter === "ALL" ? "Start a new chat." : `No ${getRoleLabel(activeFilter)} conversations yet.`}
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
