import React from "react";
import {
  LuUsers,
  LuMail,
  LuPhone,
  LuCheck,
} from "react-icons/lu";

interface ProfileSummaryProps {
  onEdit?: () => void;
}

const ProfileSummary = ({ onEdit }: ProfileSummaryProps) => {
  return (
    <div className="flex flex-col gap-4 rounded-lg bg-[#f1f2f8] p-5 dark:bg-[#30343f] lg:flex-row lg:items-center lg:justify-between">

      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">

        {/* Profile Avatar */}
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-lg font-semibold text-[#2455ba]">
          AK
        </div>

        {/* Profile Details */}
        <div className="space-y-2">

          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold text-[#101828] dark:text-white">
              Arjun Kumar
            </h2>

            <span className="rounded-full bg-[#cdebd7] px-3 py-1 text-xs text-[#287747]">
              Present
            </span>

            <span className="flex items-center gap-1 rounded-full bg-[#e2e7ed] px-3 py-1 text-xs text-[#45505c]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#45505c]" />
              Supervisor
            </span>

            <span className="text-xs text-[#6b7280] dark:text-gray-400">
              Joined 12 Feb 2026
            </span>
          </div>

          {/* Contact Details */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#667085] dark:text-gray-300">

            <span className="flex items-center gap-1.5">
              <LuUsers size={14} />
              SUP-0012
            </span>

            <span className="flex items-center gap-1.5">
              <LuMail size={14} />
              arjun.kumar@academia.in
            </span>

            <span className="flex items-center gap-1.5">
              <LuPhone size={14} />
              +91 98765 43210
            </span>

          </div>

          {/* Completion Status */}
          <div className="flex flex-wrap items-center gap-2">

            <span className="flex items-center gap-1 rounded-full bg-[#dcfce7] px-2.5 py-1 text-xs text-[#15803d]">
              <LuCheck size={12} />
              Personal info
            </span>

            <span className="flex items-center gap-1 rounded-full bg-[#dcfce7] px-2.5 py-1 text-xs text-[#15803d]">
              <LuCheck size={12} />
              Employment info
            </span>

            <span className="rounded-full bg-[#fef3c7] px-2.5 py-1 text-xs text-[#b45309]">
              Documents: 3 need attention
            </span>

          </div>
        </div>
      </div>

      {/* Edit Profile Button */}
      <button
        onClick={onEdit}
        className="shrink-0 self-start rounded-lg bg-[#576CBC] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#485ba5] lg:self-auto"
      >
        Edit Profile
      </button>

    </div>
  );
};

export default ProfileSummary;