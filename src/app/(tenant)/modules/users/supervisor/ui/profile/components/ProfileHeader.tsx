import React from "react";
import {
  LuCalendarDays,
  LuBell,
  LuSun,
} from "react-icons/lu";

const ProfileHeader = () => {
  const iconClass =
    "flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#010e30] shadow-sm dark:bg-[#30343f] dark:text-white";

  return (
    <div className="flex items-center justify-between">
      <h1 className="text-xl font-semibold text-[#010e30] dark:text-white">
        My Profile
      </h1>

      <div className="flex items-center gap-2">
        <button className={iconClass} aria-label="Calendar">
          <LuCalendarDays size={18} />
        </button>

        <button className={iconClass} aria-label="Notifications">
          <LuBell size={18} />
        </button>

        <button className={iconClass} aria-label="Theme">
          <LuSun size={18} />
        </button>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
          AK
        </div>
      </div>
    </div>
  );
};

export default ProfileHeader;