import React, { ReactNode } from "react";

interface ProfileCardProps {
  title: string;
  children: ReactNode;
  className?: string;
}

export const ProfileCard = ({
  title,
  children,
  className = "",
}: ProfileCardProps) => {
  return (
    <section
      className={`rounded-lg bg-white p-4 dark:bg-[#30343f] ${className}`}
    >
      <h3 className="mb-3 text-base font-semibold text-[#010e30] dark:text-white">
        {title}
      </h3>

      {children}
    </section>
  );
};

interface DetailRowProps {
  label: string;
  value?: ReactNode;
}

export const DetailRow = ({
  label,
  value,
}: DetailRowProps) => {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">

      <span className="shrink-0 font-medium text-[#263149] dark:text-gray-200">
        {label}
      </span>

      <span className="min-w-0 break-words text-right leading-6 text-[#667085] dark:text-gray-400">
        {value ?? "—"}
      </span>

    </div>
  );
};

interface SkillGroupProps {
  title: string;
  skills: string[];
}

export const SkillGroup = ({
  title,
  skills,
}: SkillGroupProps) => {
  return (
    <div className="space-y-1.5">

      <p className="text-sm text-[#263149] dark:text-gray-200">
        {title}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        {skills.map((skill) => (
          <span
            key={skill}
            className="text-xs text-[#576CBC] dark:text-[#a5b4fc]"
          >
            {skill}
          </span>
        ))}
      </div>

    </div>
  );
};