"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpenCheck,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  MessageSquareText,
  Presentation,
  UsersRound,
} from "lucide-react";
import type { PermissionState } from "@/contexts/PermissionsContext";

const route = "/modules/users/Academic-coach/ui";

const items = [
  {
    name: "Dashboard",
    href: `${route}/dashboard`,
    permission: "dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Class Management",
    href: `${route}/manageteachers`,
    permission: "classmanagement",
    icon: ClipboardList,
  },
  {
    name: "Manage Students",
    href: `${route}/managestudents`,
    permission: "managestudents",
    icon: UsersRound,
  },
  {
    name: "Manage Teachers",
    href: `${route}/manageteacher`,
    permission: "manageteacher",
    icon: GraduationCap,
  },
  {
    name: "Leave Management",
    href: `${route}/leavemanagement`,
    permission: "leave",
    icon: BookOpenCheck,
  },
  {
    name: "Meeting",
    href: `${route}/meetingtraining`,
    permission: "calendar",
    icon: Presentation,
  },
  {
    name: "Messages",
    href: `${route}/messages`,
    permission: "messages",
    icon: MessageSquareText,
  },
  {
    name: "Support",
    href: `${route}/support`,
    permission: "support",
    icon: CircleHelp,
  },
];

const scheduleItems = [
  {
    name: "Trial Session",
    href: `${route}/trialsession`,
    permission: "schedule",
  },
  {
    name: "Regular Session",
    href: `${route}/regularsession`,
    permission: "schedule",
  },
];

interface SidebarProps {
  permissions: PermissionState;
  onNavigate?: () => void;
}

export default function Sidebar1({
  permissions,
  onNavigate,
}: SidebarProps) {
  const pathname = usePathname();
  const isScheduleRoute =
    pathname === `${route}/schedule` ||
    pathname === `${route}/trialsession` ||
    pathname.startsWith(`${route}/trailmanagement`);
  const [scheduleOpen, setScheduleOpen] = useState(isScheduleRoute);

  useEffect(() => {
    if (isScheduleRoute) setScheduleOpen(true);
  }, [isScheduleRoute]);

  const hasReadAccess = (permission: string) =>
    permissions[permission]?.read ?? true;

  const itemClass = (active: boolean) =>
    `flex min-h-10 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] transition-colors ${
      active
        ? "bg-[#576CBC] font-medium text-white"
        : "text-[#8796a8] hover:bg-[#123a5a] hover:text-white"
    }`;

  return (
    <aside className="flex h-full w-full flex-col bg-[#062c4b] px-4 py-4 text-white">
      <Link
        href={`${route}/dashboard`}
        onClick={onNavigate}
        aria-label="Blackstone Academy dashboard"
        className="mb-5 flex min-h-16 items-center justify-center border-b border-white/10 px-1 pb-4"
      >
        <Image
          src="/assets/images/blackstone.png"
          alt="Blackstone Academy"
          width={320}
          height={90}
          priority
          className="h-auto max-h-14 w-full object-contain"
        />
      </Link>
      <nav aria-label="Academic Coach" className="flex-1">
        <ul className="space-y-1">
          <li>
            {hasReadAccess(items[0].permission) ? (
              <Link
                href={items[0].href}
                onClick={onNavigate}
                aria-current={pathname === items[0].href ? "page" : undefined}
                className={itemClass(pathname === items[0].href)}
              >
                <LayoutDashboard aria-hidden="true" size={17} />
                <span>Dashboard</span>
              </Link>
            ) : (
              <span className={`${itemClass(false)} cursor-not-allowed opacity-50`}>
                <LayoutDashboard aria-hidden="true" size={17} />
                <span>Dashboard</span>
              </span>
            )}
          </li>
          <li>
            <button
              type="button"
              onClick={() => setScheduleOpen((open) => !open)}
              aria-expanded={scheduleOpen}
              className={itemClass(isScheduleRoute)}
            >
              <CalendarDays aria-hidden="true" size={17} />
              <span className="flex-1">Schedule</span>
              <ChevronDown
                aria-hidden="true"
                size={15}
                className={`transition-transform ${scheduleOpen ? "rotate-180" : ""}`}
              />
            </button>
            {scheduleOpen && (
              <ul className="space-y-1 pb-1 pl-9 pt-1">
                {scheduleItems.map((item) => {
                  const active = pathname === item.href.split("?")[0];
                  const allowed = hasReadAccess(item.permission);

                  return (
                    <li key={item.name}>
                      {allowed ? (
                        <Link
                          href={item.href}
                          onClick={onNavigate}
                          aria-current={active ? "page" : undefined}
                          className={`block rounded-md px-2 py-1.5 text-[12px] transition-colors ${
                            active
                              ? "font-medium text-white"
                              : "text-[#8796a8] hover:text-white"
                          }`}
                        >
                          {item.name}
                        </Link>
                      ) : (
                        <span className="block cursor-not-allowed px-2 py-1.5 text-[12px] text-[#64788d]">
                          {item.name}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
          {items.slice(1).map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            const allowed = hasReadAccess(item.permission);

            return (
              <li key={item.name}>
                {allowed ? (
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={itemClass(active)}
                  >
                    <Icon aria-hidden="true" size={17} />
                    <span>{item.name}</span>
                  </Link>
                ) : (
                  <span className={`${itemClass(false)} cursor-not-allowed opacity-50`}>
                    <Icon aria-hidden="true" size={17} />
                    <span>{item.name}</span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
