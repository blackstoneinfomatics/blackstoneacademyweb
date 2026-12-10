// "use client";

// import { ReactNode, useEffect, useState } from "react";
// import { IconBaseProps } from "react-icons";
// import Image from "next/image";
// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import { RiDashboardFill } from "react-icons/ri";
// import {
//   MdContactSupport,
//   MdOutlineContactSupport,
//   MdConfirmationNumber,
//   MdGroupAdd,
// } from "react-icons/md";
// import { IoPeopleSharp } from "react-icons/io5";
// import { FaBookOpenReader } from "react-icons/fa6";
// import { LuMessagesSquare } from "react-icons/lu";
// import { FaBriefcase } from "react-icons/fa";
// import { BsPersonFillCheck, BsCashCoin } from "react-icons/bs";
// import { BiSolidCalendarEvent } from "react-icons/bi";
// import { MdForum } from "react-icons/md";
// import { PermissionsContext } from "../../../../../../contexts/PermissionsContext";

// interface Props {
//   readonly children: ReactNode | ReactNode[];
// }

// const SidebarItems = [
//   {
//     name: "Dashboard",
//     href: "/modules/users/supervisor/ui/dashboard",
//     icon: RiDashboardFill,
//   },
//   {
//     name: "Recruitment",
//     href: "/modules/users/supervisor/ui/recruitment",
//     icon: (props: IconBaseProps) => (
//       <MdGroupAdd
//         {...props}
//         className={`${props.className || ""} -scale-x-100`}
//       />
//     ),
//   },
//   {
//     name: "Meeting & Training",
//     href: "/modules/users/supervisor/ui/meetingandtraining",
//     icon: FaBriefcase,
//   },
//   {
//     name: "Teachers Manage",
//     href: "/modules/users/supervisor/ui/teachers",
//     icon: FaBookOpenReader,
//   },
//   {
//     name: "Attendance Manage",
//     href: "/modules/users/supervisor/ui/attendance",
//     icon: BsPersonFillCheck,
//   },
//   {
//     name: "Leave Management",
//     href: "/modules/users/supervisor/ui/Leavemanagement",
//     icon: BiSolidCalendarEvent,
//   },
//   {
//     name: "Salary and Wages",
//     href: "/modules/users/supervisor/ui/salarywages",
//     icon: BsCashCoin,
//   },
//   {
//     name: "Messages",
//     href: "/modules/users/supervisor/ui/chat",
//     icon: MdForum,
//   },
//   {
//     name: "Tickets",
//     href: "/modules/users/supervisor/ui/tickets",
//     icon: MdConfirmationNumber,
//   },
//   {
//     name: "Support",
//     href: "/modules/users/supervisor/ui/support",
//     icon: MdOutlineContactSupport,
//   },
// ];

// function Sidebar3() {
//   const pathname = usePathname();
//   const [permissions, setPermissions] = useState<any>({});

//   useEffect(() => {
//     const roleAccessRaw = localStorage.getItem("SupervisorRolePermission");
//     if (roleAccessRaw) {
//       try {
//         const roleAccess = JSON.parse(roleAccessRaw);
//         const modules = roleAccess?.supervisormodules || roleAccess;
//         setPermissions(modules);
//       } catch (error) {
//         console.error("❌ Invalid SupervisorRolePermission JSON", error);
//       }
//     }
//   }, []);

//   return (
//     <div className="sidebar__wrapper bg-[#012A4A] dark:bg-[#1D1D1D] p-2 h-full w-full max-w-full overflow-y-auto flex flex-col">
//       {/* Logo Section */}
//       <div className="flex items-center gap-2 mb-2 px-2">
//         <Image
//           src="/assets/images/blackstone.png"
//           width={150}
//           height={160}
//           className="h-[94px] w-auto sm:h-[110px] xl:h-[125px] object-contain"
//           alt="Blackstone logo"
//         />
//       </div>

//       {/* Menu List */}
//       <ul className="space-y-2 flex-1">
//         {SidebarItems.map(({ name, href, icon: Icon }) => {
//           const key = name.toLowerCase().replace(/\s+/g, "");
//           const modulePermission = permissions?.[key] || {};
//           const hasReadAccess = modulePermission.read ?? true;
//           return (
//             <li key={name}>
//               <Link
//                 href={hasReadAccess ? href : "#"}
//                 className="block no-underline"
//               >
//                 <button
//                   className={`w-full flex items-center gap-3 px-3 py-3.5
//                     text-[10px] sm:text-[12px] xl:text-[13px]
//                     cursor-${hasReadAccess ? "pointer" : "not-allowed"} rounded transition-colors duration-200
//                     ${
//                       pathname === href
//                         ? "text-white font-medium bg-[#576CBC]"
//                         : hasReadAccess
//                           ? "text-[#818790] hover:text-[#a0c4ff]"
//                           : "text-[#818790] hover:text-[#a0c4ff] opacity-70"
//                     }
//                   `}
//                   disabled={!hasReadAccess}
//                 >
//                   <span className="text-[18px] w-5 flex justify-center">
//                     <Icon size={20} />
//                   </span>
//                   <span className="flex-1 text-left">{name}</span>
//                 </button>
//               </Link>
//             </li>
//           );
//         })}
//       </ul>
//     </div>
//   );
// }

// export default function BaseLayout3({ children }: Props) {
//   const [permissions, setPermissions] = useState<any>({});
//   const [scale, setScale] = useState(1);

//   useEffect(() => {
//     const roleAccessRaw = localStorage.getItem("AcademicRolePermission");
//     if (roleAccessRaw) {
//       try {
//         const roleAccess = JSON.parse(roleAccessRaw);
//         const modules = roleAccess?.academicmodules || roleAccess;
//         setPermissions(modules);
//       } catch (error) {
//         console.error("❌ Invalid AcademicRolePermission JSON", error);
//       }
//     }
//   }, []);

//   useEffect(() => {
//     const dpi = window.devicePixelRatio;
//     if (dpi === 1.25) setScale(0.99);
//     else if (dpi === 1.5) setScale(0.985);
//     else if (dpi === 1.75) setScale(0.96);
//     else if (dpi === 2) setScale(0.94);
//     else setScale(1);
//   }, []);

//   const inverseScale = 1 / scale;

//   return (
//     <PermissionsContext.Provider value={permissions}>
//       <div
//         style={{
//           width: `100vw`,
//           height: `100vh`,
//           overflow: "hidden",
//         }}
//         className="bg-[#E4E7F4] dark:bg-[#252525] text-black dark:text-white"
//       >
//         <div
//           style={{
//             transform: `scale(${scale})`,
//             transformOrigin: "top left",
//             width: `${100 * inverseScale}vw`,
//             height: `${100 * inverseScale}vh`,
//           }}
//           className="grid grid-cols-1 md:grid-cols-[240px_1fr] transition-all"
//         >
//           {/* Sidebar */}
//           <div className="hidden md:block min-h-screen bg-[#012A4A] dark:bg-[#001E34] overflow-y-auto">
//             <Sidebar3 />
//           </div>

//           {/* Main Content */}
//           <div className="overflow-y-auto py-2 px-4 scrollbar-none h-screen">
//             {children}
//           </div>
//         </div>
//       </div>
//     </PermissionsContext.Provider>
//   );
// }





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
  LuPanelLeftClose,
  LuPanelLeftOpen,
  LuShieldCheck,
  LuMenu,
  LuX,
  LuUserRound,
} from "react-icons/lu";

import { PermissionsContext } from "../../../../../../contexts/PermissionsContext";

interface Props {
  readonly children: ReactNode | ReactNode[];
}

interface ModulePermission {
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
  onToggle: () => void;
  onNavigate: () => void;
}

function Sidebar3({
  collapsed,
  permissions,
  onToggle,
  onNavigate,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className="flex h-full min-h-0 w-full flex-col
        bg-[#012A4A] dark:bg-[#1D1D1D]
        text-white"
    >
      {/* Logo Section */}
      <div
        className={`relative flex shrink-0 items-center
          border-b border-white/[0.08]
          ${collapsed ? "justify-center px-2 py-5" : "px-5 py-3"}`}
      >
        <Image
          src="/assets/images/blackstone.png"
          width={150}
          height={160}
          alt="Blackstone Academy"
          className={`object-contain transition-all duration-300
            ${collapsed ? "h-12 w-12" : "h-[85px] w-auto"}`}
        />

        {!collapsed && (
          <button
            onClick={onToggle}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            className="absolute right-3 top-4 hidden rounded-lg
              p-1.5 text-[#91A9BF] transition-colors
              hover:bg-white/10 hover:text-white md:flex"
          >
            <LuPanelLeftClose size={18} />
          </button>
        )}
      </div>

      {/* Expand Button */}
      {collapsed && (
        <button
          onClick={onToggle}
          title="Expand sidebar"
          aria-label="Expand sidebar"
          className="mx-auto mt-3 rounded-lg p-2
            text-[#91A9BF] hover:bg-white/10 hover:text-white"
        >
          <LuPanelLeftOpen size={18} />
        </button>
      )}

      {/* Portal Information */}
      {!collapsed && (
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
      )}

      {/* Navigation */}
      <nav
        className="mt-5 min-h-0 flex-1 space-y-5
          overflow-y-auto px-3 pb-4 scrollbar-none"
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
                  <li key={name}>
                    {hasReadAccess ? (
                      <Link
                        href={href}
                        onClick={onNavigate}
                        title={collapsed ? name : undefined}
                        aria-current={isActive ? "page" : undefined}
                        aria-label={name}
                        className={itemClass}
                      >
                        {content}
                      </Link>
                    ) : (
                      <button
                        disabled
                        title="Access restricted"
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

  return (
    <PermissionsContext.Provider value={permissions}>
      <div
        className="flex h-[100dvh] w-full overflow-hidden
          bg-[#F5F7FC] text-black
          dark:bg-[#252525] dark:text-white"
      >
        {/* Desktop Sidebar */}
        <div
          className={`hidden h-full shrink-0 overflow-hidden
            transition-[width] duration-300 ease-in-out md:block
            ${collapsed ? "w-[76px]" : "w-[240px]"}`}
        >
          <Sidebar3
            collapsed={collapsed}
            permissions={permissions}
            onToggle={toggleSidebar}
            onNavigate={() => {}}
          />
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
            className="absolute right-3 top-4 z-10
              rounded-lg p-2 text-white hover:bg-white/10"
          >
            <LuX size={20} />
          </button>

          <Sidebar3
            collapsed={false}
            permissions={permissions}
            onToggle={() => {}}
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
              className="rounded-lg p-2 text-[#576CBC]
                hover:bg-[#576CBC]/10"
            >
              <LuMenu size={22} />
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
