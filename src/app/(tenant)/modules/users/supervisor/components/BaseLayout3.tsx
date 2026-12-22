"use client";

import { ReactNode, useEffect, useState } from "react";
import { IconBaseProps } from "react-icons";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { RiDashboardFill } from "react-icons/ri";
import {
  MdOutlineContactSupport,
  MdConfirmationNumber,
  MdGroupAdd,
  MdForum,
} from "react-icons/md";
import { FaBookOpenReader } from "react-icons/fa6";
import { FaBriefcase } from "react-icons/fa";
import { BsPersonFillCheck, BsCashCoin } from "react-icons/bs";
import { BiSolidCalendarEvent } from "react-icons/bi";
import {
  LuChevronLeft,
  LuChevronRight,
  LuMenu,
  LuX,
} from "react-icons/lu";

import { PermissionsContext } from "../../../../../../contexts/PermissionsContext";

interface Props {
  readonly children: ReactNode | ReactNode[];
}

interface ModulePermission {
  [key: string]: unknown;
  read?: boolean;
  write?: boolean;
  update?: boolean;
  delete?: boolean;
}

type Permissions = Record<string, ModulePermission>;

const BASE_PATH = "/modules/users/supervisor/ui";

const SidebarGroups = [
  {
    title: "Workspace",
    items: [
      {
        name: "Dashboard",
        href: `${BASE_PATH}/dashboard`,
        icon: RiDashboardFill,
      },
    ],
  },
  {
    title: "Management",
    items: [
      {
        name: "Recruitment",
        href: `${BASE_PATH}/recruitment`,
        icon: (props: IconBaseProps) => (
          <MdGroupAdd
            {...props}
            className={`${props.className || ""} -scale-x-100`}
          />
        ),
      },
      {
        name: "Meeting & Training",
        href: `${BASE_PATH}/meetingandtraining`,
        icon: FaBriefcase,
      },
      {
        name: "Teachers Manage",
        href: `${BASE_PATH}/teachers`,
        icon: FaBookOpenReader,
      },
      {
        name: "Attendance Manage",
        href: `${BASE_PATH}/attendance`,
        icon: BsPersonFillCheck,
      },
      {
        name: "Leave Management",
        href: `${BASE_PATH}/Leavemanagement`,
        icon: BiSolidCalendarEvent,
      },
      {
        name: "Salary and Wages",
        href: `${BASE_PATH}/salarywages`,
        icon: BsCashCoin,
      },
    ],
  },
  {
    title: "Communication",
    items: [
      {
        name: "Messages",
        href: `${BASE_PATH}/chat`,
        icon: MdForum,
      },
      {
        name: "Tickets",
        href: `${BASE_PATH}/tickets`,
        icon: MdConfirmationNumber,
      },
      {
        name: "Support",
        href: `${BASE_PATH}/support`,
        icon: MdOutlineContactSupport,
      },
    ],
  },
];

interface SidebarProps {
  collapsed: boolean;
  permissions: Permissions;
  onNavigate: () => void;
}

interface SidebarTooltipProps {
  label: string;
  placement?: "left" | "right";
}

const tooltipBubbleClass =
  "whitespace-nowrap rounded-md border border-white/10 bg-[#012A4A] px-2.5 py-1.5 text-xs font-medium text-white shadow-lg dark:bg-[#1D1D1D]";

function SidebarTooltip({
  label,
  placement = "right",
}: SidebarTooltipProps) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute top-1/2 z-[100]
        -translate-y-1/2 opacity-0 transition-opacity duration-150
        group-hover:opacity-100 group-focus-visible:opacity-100
        ${placement === "right" ? "left-full ml-2" : "right-full mr-2"}
        ${tooltipBubbleClass}`}
    >
      {label}
    </span>
  );
}

function Sidebar3({
  collapsed,
  permissions,
  onNavigate,
}: SidebarProps) {
  const pathname = usePathname();
  const [menuTooltip, setMenuTooltip] = useState<{
    label: string;
    top: number;
    left: number;
  } | null>(null);

  const showMenuTooltip = (label: string, target: HTMLElement) => {
    if (!collapsed && label !== "Access restricted") return;

    const bounds = target.getBoundingClientRect();
    setMenuTooltip({
      label,
      top: bounds.top + bounds.height / 2,
      left: bounds.right + 8,
    });
  };

  return (
    <aside
      className="flex h-full min-h-0 w-full flex-col
        bg-[#012A4A] dark:bg-[#1D1D1D]
        text-white"
    >
{/* Logo Section */}
      <div
        className={`flex shrink-0 items-center justify-center border-b border-white/[0.08]
          ${collapsed ? "px-2 py-4" : "px-4 py-3"}`}
      >
        <Image
          src="/assets/images/blackstone.png"
          width={150}
          height={160}
          alt="Blackstone Academy"
          className={`object-contain transition-all duration-300
            ${collapsed ? "h-12 w-12" : "h-[85px] w-auto max-w-full"}`}
        />
      </div>

      {/* Portal Information */}
      {/* {!collapsed && (
        <div className="mx-3 mt-4 flex shrink-0 items-center
          gap-2.5 rounded-xl border border-white/[0.08]
          bg-white/[0.04] p-2.5"
        >
          <div className="flex h-9 w-9 shrink-0 items-center
            justify-center rounded-lg bg-[#576CBC]"
          >
            <LuShieldCheck size={19} />
          </div>

          <div className="min-w-0">
            <p className="truncate text-[12px] font-semibold">
              Supervisor Portal
            </p>

            <p className="mt-0.5 text-[9px] text-[#91A9BF]">
              Management Workspace
            </p>
          </div>
        </div>
      )} */}

      {/* Navigation */}
      <nav
        className="mt-5 min-h-0 flex-1 space-y-5
          overflow-y-auto px-3 pb-4 scrollbar-none"
        onScroll={() => setMenuTooltip(null)}
      >
        {SidebarGroups.map((group) => (
          <div key={group.title}>
            {!collapsed ? (
              <p
                className="mb-2 px-2 text-[9px] font-semibold
                  uppercase tracking-[1.2px] text-[#7894AC]"
              >
                {group.title}
              </p>
            ) : (
              <div className="mx-2 mb-3 border-t border-white/10" />
            )}

            <ul className="space-y-1">
              {group.items.map(({ name, href, icon: Icon }) => {
                const key = name.toLowerCase().replace(/\s+/g, "");

                const hasReadAccess =
                  permissions?.[key]?.read ?? true;

                const isActive =
                  pathname === href ||
                  pathname.startsWith(`${href}/`);

                const itemClass = `
                  relative flex w-full items-center
                  rounded-lg py-3 transition-all duration-200
                  ${collapsed ? "justify-center px-2" : "gap-3 px-3"}
                  ${
                    !hasReadAccess
                      ? "cursor-not-allowed text-[#7894AC] opacity-40"
                      : isActive
                        ? "bg-[#576CBC] text-white shadow-[0_3px_10px_rgba(0,0,0,0.12)]"
                        : "text-[#A8B9CC] hover:bg-white/[0.06] hover:text-white"
                  }
                `;

                const content = (
                  <>
                    <Icon
                      size={19}
                      className="shrink-0"
                    />

                    {!collapsed && (
                      <span
                        className={`flex-1 whitespace-nowrap text-left
                          text-[12px] xl:text-[13px]
                          ${isActive ? "font-medium" : "font-normal"}`}
                      >
                        {name}
                      </span>
                    )}

                    {isActive && hasReadAccess && !collapsed && (
                      <span
                        className="absolute right-2 top-1/2
                          h-4 w-[3px] -translate-y-1/2
                          rounded-full bg-white"
                      />
                    )}
                  </>
                );

                return (
                  <li
                    key={name}
                    onMouseEnter={(event) =>
                      showMenuTooltip(
                        hasReadAccess ? name : "Access restricted",
                        event.currentTarget
                      )
                    }
                    onMouseLeave={() => setMenuTooltip(null)}
                  >
                    {hasReadAccess ? (
                      <Link
                        href={href}
                        onClick={onNavigate}
                        onFocus={(event) =>
                          showMenuTooltip(name, event.currentTarget)
                        }
                        onBlur={() => setMenuTooltip(null)}
                        aria-current={isActive ? "page" : undefined}
                        aria-label={name}
                        className={itemClass}
                      >
                        {content}
                      </Link>
                    ) : (
                      <button
                        disabled
                        className={itemClass}
                      >
                        {content}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      {menuTooltip && (
        <span
          aria-hidden="true"
          className={`pointer-events-none fixed z-[100] -translate-y-1/2
            ${tooltipBubbleClass}`}
          style={{ top: menuTooltip.top, left: menuTooltip.left }}
        >
          {menuTooltip.label}
        </span>
      )}
    </aside>
  );
}

export default function BaseLayout3({ children }: Props) {
  const [permissions, setPermissions] = useState<Permissions>({});
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const pathname = usePathname();

  /* Load Supervisor Permissions */
  useEffect(() => {
    const roleAccessRaw = localStorage.getItem(
      "SupervisorRolePermission"
    );

    if (roleAccessRaw) {
      try {
        const roleAccess = JSON.parse(roleAccessRaw);

        setPermissions(
          roleAccess?.supervisormodules || roleAccess
        );
      } catch (error) {
        console.error(
          "Invalid SupervisorRolePermission JSON",
          error
        );
      }
    }

    const savedCollapsed = localStorage.getItem(
      "SupervisorSidebarCollapsed"
    );

    setCollapsed(savedCollapsed === "true");
  }, []);

  /* Close Mobile Sidebar on Navigation */
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleSidebar = () => {
    const nextValue = !collapsed;

    setCollapsed(nextValue);

    localStorage.setItem(
      "SupervisorSidebarCollapsed",
      String(nextValue)
    );
  };

  const toggleLabel = collapsed ? "Expand sidebar" : "Collapse sidebar";

  return (
    <PermissionsContext.Provider value={permissions}>
      <div
        className="flex h-[100dvh] w-full overflow-hidden
          bg-[#E4E7F4] text-black
          dark:bg-[#252525] dark:text-white"
      >
        {/* Desktop Sidebar */}
        <div
          className={`relative z-20 hidden h-full shrink-0 overflow-visible
            transition-[width] duration-300 ease-in-out md:block
            ${collapsed ? "w-[76px]" : "w-[240px]"}`}
        >
          <Sidebar3
            collapsed={collapsed}
            permissions={permissions}
            onNavigate={() => {}}
          />

          {/* Sidebar Edge Toggle */}
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={toggleLabel}
            aria-expanded={!collapsed}
            className="group absolute right-0 top-[30px] z-50 flex h-[25px] w-[25px]
              translate-x-1/2 items-center justify-center rounded-full
              bg-[#576cbc] text-[#fff] shadow-[0_2px_8px_rgba(0,0,0,0.08)]
              transition-colors duration-200 hover:bg-[#F1F5F9]
              hover:text-[#576CBC] dark:bg-[#303030] dark:text-white border-[4px] border-[#012a4a]"
          >
            {collapsed ? <LuChevronRight size={15} /> : <LuChevronLeft size={15} />}
            <SidebarTooltip label={toggleLabel} />
          </button>
        </div>

        {/* Mobile Sidebar Overlay */}
        {mobileOpen && (
          <button
            aria-label="Close sidebar"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-black/50
              backdrop-blur-sm md:hidden"
          />
        )}

        {/* Mobile Sidebar */}
        <div
          className={`fixed inset-y-0 left-0 z-50
            w-[260px] transition-transform duration-300
            md:hidden
            ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <button
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="group absolute right-3 top-4 z-10
              rounded-lg p-2 text-white hover:bg-white/10"
          >
            <LuX size={20} />
            <SidebarTooltip label="Close sidebar" placement="left" />
          </button>

          <Sidebar3
            collapsed={false}
            permissions={permissions}
            onNavigate={() => setMobileOpen(false)}
          />
        </div>

        {/* Main Content */}
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Mobile Header */}
          <header
            className="flex shrink-0 items-center gap-3
              border-b border-[#E8EBF1] bg-white
              px-4 py-3 dark:border-white/10
              dark:bg-[#1D1D1D] md:hidden"
          >
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar"
              className="group relative rounded-lg p-2 text-[#576CBC]
                hover:bg-[#576CBC]/10"
            >
              <LuMenu size={22} />
              <SidebarTooltip label="Open sidebar" />
            </button>

            <span className="text-sm font-semibold">
              Supervisor Portal
            </span>
          </header>

          {/* Page Content */}
          <div
            className="min-h-0 flex-1 overflow-y-auto
              px-3 py-3 scrollbar-none
              sm:px-4 lg:px-5"
          >
            {children}
          </div>
        </main>
      </div>
    </PermissionsContext.Provider>
  );
}
