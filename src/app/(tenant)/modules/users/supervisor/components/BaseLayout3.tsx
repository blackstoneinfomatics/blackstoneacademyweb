"use client";

import { ReactNode, useEffect, useState } from "react";
import { IconBaseProps } from "react-icons";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { RiDashboardFill } from "react-icons/ri";
import {
  MdContactSupport,
  MdOutlineContactSupport,
  MdConfirmationNumber,
  MdGroupAdd,
} from "react-icons/md";
import { IoPeopleSharp } from "react-icons/io5";
import { FaBookOpenReader } from "react-icons/fa6";
import { LuMessagesSquare } from "react-icons/lu";
import { FaBriefcase } from "react-icons/fa";
import { BsPersonFillCheck, BsCashCoin } from "react-icons/bs";
import { BiSolidCalendarEvent } from "react-icons/bi";
import { MdForum } from "react-icons/md";
import { PermissionsContext } from "../../../../../../contexts/PermissionsContext";

interface Props {
  readonly children: ReactNode | ReactNode[];
}

const SidebarItems = [
  {
    name: "Dashboard",
    href: "/modules/users/supervisor/ui/dashboard",
    icon: RiDashboardFill,
  },
  {
    name: "Recruitment",
    href: "/modules/users/supervisor/ui/recruitment",
    icon: (props: IconBaseProps) => (
      <MdGroupAdd
        {...props}
        className={`${props.className || ""} -scale-x-100`}
      />
    ),
  },
  {
    name: "Meeting & Training",
    href: "/modules/users/supervisor/ui/meetingandtraining",
    icon: FaBriefcase,
  },
  {
    name: "Teachers Manage",
    href: "/modules/users/supervisor/ui/teachers",
    icon: FaBookOpenReader,
  },
  {
    name: "Attendance Manage",
    href: "/modules/users/supervisor/ui/attendance",
    icon: BsPersonFillCheck,
  },
  {
    name: "Leave Management",
    href: "/modules/users/supervisor/ui/Leavemanagement",
    icon: BiSolidCalendarEvent,
  },
  {
    name: "Salary and Wages",
    href: "/modules/users/supervisor/ui/salarywages",
    icon: BsCashCoin,
  },
  {
    name: "Messages",
    href: "/modules/users/supervisor/ui/chat",
    icon: MdForum,
  },
  {
    name: "Tickets",
    href: "/modules/users/supervisor/ui/tickets",
    icon: MdConfirmationNumber,
  },
  {
    name: "Support",
    href: "/modules/users/supervisor/ui/support",
    icon: MdOutlineContactSupport,
  },
];

function Sidebar3() {
  const pathname = usePathname();
  const [permissions, setPermissions] = useState<any>({});

  useEffect(() => {
    const roleAccessRaw = localStorage.getItem("SupervisorRolePermission");
    if (roleAccessRaw) {
      try {
        const roleAccess = JSON.parse(roleAccessRaw);
        const modules = roleAccess?.supervisormodules || roleAccess;
        setPermissions(modules);
      } catch (error) {
        console.error("❌ Invalid SupervisorRolePermission JSON", error);
      }
    }
  }, []);

  return (
    <div className="sidebar__wrapper bg-[#012A4A] dark:bg-[#1D1D1D] p-2 h-full w-full max-w-full overflow-y-auto flex flex-col">
      {/* Logo Section */}
      <div className="flex items-center gap-2 mb-2 px-2">
        <Image
          src="/assets/images/blackstone.png"
          width={150}
          height={160}
          className="h-[94px] w-auto sm:h-[110px] xl:h-[125px] object-contain"
          alt="Blackstone logo"
        />
      </div>

      {/* Menu List */}
      <ul className="space-y-2 flex-1">
        {SidebarItems.map(({ name, href, icon: Icon }) => {
          const key = name.toLowerCase().replace(/\s+/g, "");
          const modulePermission = permissions?.[key] || {};
          const hasReadAccess = modulePermission.read ?? true;
          return (
            <li key={name}>
              <Link
                href={hasReadAccess ? href : "#"}
                className="block no-underline"
              >
                <button
                  className={`w-full flex items-center gap-3 px-3 py-3.5
                    text-[10px] sm:text-[12px] xl:text-[13px]
                    cursor-${hasReadAccess ? "pointer" : "not-allowed"} rounded transition-colors duration-200
                    ${
                      pathname === href
                        ? "text-white font-medium bg-[#576CBC]"
                        : hasReadAccess
                          ? "text-[#818790] hover:text-[#a0c4ff]"
                          : "text-[#818790] hover:text-[#a0c4ff] opacity-70"
                    }
                  `}
                  disabled={!hasReadAccess}
                >
                  <span className="text-[18px] w-5 flex justify-center">
                    <Icon size={20} />
                  </span>
                  <span className="flex-1 text-left">{name}</span>
                </button>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function BaseLayout3({ children }: Props) {
  const [permissions, setPermissions] = useState<any>({});
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const roleAccessRaw = localStorage.getItem("AcademicRolePermission");
    if (roleAccessRaw) {
      try {
        const roleAccess = JSON.parse(roleAccessRaw);
        const modules = roleAccess?.academicmodules || roleAccess;
        setPermissions(modules);
      } catch (error) {
        console.error("❌ Invalid AcademicRolePermission JSON", error);
      }
    }
  }, []);

  useEffect(() => {
    const dpi = window.devicePixelRatio;
    if (dpi === 1.25) setScale(0.99);
    else if (dpi === 1.5) setScale(0.985);
    else if (dpi === 1.75) setScale(0.96);
    else if (dpi === 2) setScale(0.94);
    else setScale(1);
  }, []);

  const inverseScale = 1 / scale;

  return (
    <PermissionsContext.Provider value={permissions}>
      <div
        style={{
          width: `100vw`,
          height: `100vh`,
          overflow: "hidden",
        }}
        className="bg-[#E4E7F4] dark:bg-[#252525] text-black dark:text-white"
      >
        <div
          style={{
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            width: `${100 * inverseScale}vw`,
            height: `${100 * inverseScale}vh`,
          }}
          className="grid grid-cols-1 md:grid-cols-[240px_1fr] transition-all"
        >
          {/* Sidebar */}
          <div className="hidden md:block min-h-screen bg-[#012A4A] dark:bg-[#001E34] overflow-y-auto">
            <Sidebar3 />
          </div>

          {/* Main Content */}
          <div className="overflow-y-auto py-2 px-4 scrollbar-none h-screen">
            {children}
          </div>
        </div>
      </div>
    </PermissionsContext.Provider>
  );
}
