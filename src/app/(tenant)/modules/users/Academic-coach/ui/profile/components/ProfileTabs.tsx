import React from "react";

const tabs = [
  "Personal Information",
  "Documents",
  "Employment Details",
  "Salary & Payments",
  "Attendance",
  "Leave Management",
] as const;

export type ProfileTab = (typeof tabs)[number];

interface ProfileTabsProps {
  activeTab: ProfileTab;
  onTabChange: (tab: ProfileTab) => void;
}

const ProfileTabs = ({
  activeTab,
  onTabChange,
}: ProfileTabsProps) => {
  return (
    <div className="flex items-center gap-6 overflow-x-auto px-2">

      {tabs.map((tab) => {
        const isActive = activeTab === tab;

        return (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            aria-pressed={isActive}
            className={`relative shrink-0 whitespace-nowrap px-1 pb-3 pt-1 text-sm font-medium transition-colors ${
              isActive
                ? "text-[#576CBC]"
                : "text-[#010e30] hover:text-[#576CBC] dark:text-gray-300"
            }`}
          >
            {tab}

            {isActive && (
              <span className="absolute bottom-0 left-2 right-2 h-1 rounded-full bg-[#576CBC]" />
            )}
          </button>
        );
      })}

    </div>
  );
};

export default ProfileTabs;