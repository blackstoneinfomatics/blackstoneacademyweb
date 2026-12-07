import React from "react";

interface ProfileCompletionProps {
  percentage: number;
}

const ProfileCompletion = ({
  percentage,
}: ProfileCompletionProps) => {
  const progress = Math.min(100, Math.max(0, percentage));

  return (
    <div className="space-y-2 px-2">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-[#010e30] dark:text-white">
          Profile completion
        </h2>

        <span className="text-sm font-semibold text-[#576CBC]">
          {progress}%
        </span>
      </div>

      <div
        className="h-3 w-full overflow-hidden rounded-full bg-[#d6dbee] dark:bg-[#414654]"
        role="progressbar"
        aria-label="Profile completion"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-[#576CBC] transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

export default ProfileCompletion;