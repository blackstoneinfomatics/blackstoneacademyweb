"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import {
  PermissionsContext,
  type PermissionState,
} from "@/contexts/PermissionsContext";
import Sidebar1 from "./Sidebar1";

interface Props {
  readonly children: ReactNode | ReactNode[];
}

export default function BaseLayout1({ children }: Props) {
  const [permissions, setPermissions] = useState<PermissionState>({});
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const roleAccessRaw = localStorage.getItem("AcademicRolePermission");
    if (roleAccessRaw) {
      try {
        const roleAccess: unknown = JSON.parse(roleAccessRaw);
        if (!roleAccess || typeof roleAccess !== "object") {
          throw new Error("AcademicRolePermission must be an object");
        }
        const access = roleAccess as Record<string, unknown>;
        const modules = access.academicmodules || access;
        if (typeof modules !== "object" || modules === null) {
          throw new Error("AcademicRolePermission modules must be an object");
        }
        setPermissions(modules as PermissionState);
      } catch (error) {
        console.error("❌ Invalid AcademicRolePermission JSON", error);
      }
    }
  }, []);

  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [pathname]);

  return (
    <PermissionsContext.Provider value={permissions}>
      <div className="flex h-screen w-full overflow-hidden bg-[#E4E7F4] text-black dark:bg-[#252525] dark:text-white">
        <div className="hidden h-full w-[240px] shrink-0 overflow-y-auto md:block">
          <Sidebar1 permissions={permissions} />
        </div>

        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div className="h-full w-[min(82vw,300px)] shadow-xl">
              <Sidebar1
                permissions={permissions}
                onNavigate={() => setMobileSidebarOpen(false)}
              />
            </div>
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileSidebarOpen(false)}
              className="flex-1 bg-black/40"
            />
          </div>
        )}

        <main className="min-w-0 flex-1 overflow-y-auto px-3 py-2 sm:px-4">
          <div className="mb-2 md:hidden">
            <button
              type="button"
              aria-label={mobileSidebarOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileSidebarOpen}
              onClick={() => setMobileSidebarOpen((open) => !open)}
              className="rounded-lg bg-[#062c4b] p-2 text-white"
            >
              {mobileSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
          {children}
        </main>
      </div>
    </PermissionsContext.Provider>
  );
}

