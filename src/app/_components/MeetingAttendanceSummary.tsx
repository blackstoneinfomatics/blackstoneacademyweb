"use client";

import React from "react";
import type { MeetingAttendanceValue } from "@/app/utils/meeting-attendance";

interface MeetingAttendanceSummaryProps {
  label: string;
  value: MeetingAttendanceValue;
}

export default function MeetingAttendanceSummary({
  label,
  value,
}: MeetingAttendanceSummaryProps) {
  return (
    <div className="rounded-md border border-gray-300 p-3 dark:border-gray-600">
      <p className="mb-2 text-sm font-medium text-gray-800 dark:text-white">{label}</p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-gray-600 dark:text-gray-300">Attendance status</p>
          <p className="mt-1 text-sm font-medium capitalize text-gray-900 dark:text-white">
            {value.attendanceStatus}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-600 dark:text-gray-300">Minutes attended</p>
          <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
            {value.minutesAttended}
          </p>
        </div>
      </div>
    </div>
  );
}
