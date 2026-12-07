"use client";

import React, { useState } from "react";
import { ProfileCard } from "../ProfileShared";

type AttendancePeriod = "daily" | "weekly" | "monthly";

const Attendance = () => {
  const [period, setPeriod] =
    useState<AttendancePeriod>("daily");

  const attendanceCards = [
    { label: "Present", value: 22, color: "text-green-600" },
    { label: "Absent", value: 1, color: "text-red-600" },
    { label: "Leave", value: 2, color: "text-amber-600" },
  ];

  return (
    <div className="space-y-4">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <h2 className="font-semibold text-[#010e30] dark:text-white">
          Attendance Overview
        </h2>

        <div className="flex rounded-lg bg-white p-1 dark:bg-[#30343f]">
          {(["daily", "weekly", "monthly"] as const).map(
            (item) => (
              <button
                key={item}
                onClick={() => setPeriod(item)}
                className={`rounded-md px-4 py-2 text-sm capitalize ${
                  period === item
                    ? "bg-[#576CBC] text-white"
                    : "text-[#667085] dark:text-gray-300"
                }`}
              >
                {item}
              </button>
            )
          )}
        </div>

      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        {attendanceCards.map((item) => (
          <div
            key={item.label}
            className="rounded-lg bg-white p-4 dark:bg-[#30343f]"
          >
            <p className="text-sm text-[#667085] dark:text-gray-400">
              {item.label}
            </p>

            <h3 className={`mt-2 text-2xl font-semibold ${item.color}`}>
              {item.value}
            </h3>
          </div>
        ))}

      </div>

      <ProfileCard title="Attendance Records">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="bg-[#f1f2f8] text-[#010e30] dark:bg-[#414654] dark:text-white">
              <tr>
                {["Date", "Check In", "Check Out", "Working Hours", "Status"].map(
                  (heading) => (
                    <th key={heading} className="p-3 font-medium">
                      {heading}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              <tr>
                <td
                  colSpan={5}
                  className="p-8 text-center text-gray-500"
                >
                  No attendance records available
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </ProfileCard>

    </div>
  );
};

export default Attendance;