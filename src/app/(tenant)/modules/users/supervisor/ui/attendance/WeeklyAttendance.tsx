"use client";

import { useEffect, useState } from "react";
import { MoreVertical } from "lucide-react";
import Pagination from "@/components/Pagination";

type WeeklyTeacher = {
  id: number;
  name: string;
  initials: string;
  employmentType: string;
  classType: "Online" | "Offline";
  subject: string;
};

export type DailyMark = "P" | "A" | "L" | "H" | "Off";

type WeeklyAttendanceProps = {
  records: WeeklyTeacher[];
  selectedDate: Date;
  subjectFilter: string;
  statusFilter: string;
  onViewDetails: (recordId: number) => void;
};

const weeklyMarks: Record<number, DailyMark[]> = {
  1: ["P", "P", "P", "P", "P", "P", "Off"],
  2: ["P", "P", "A", "P", "P", "P", "Off"],
  3: ["P", "L", "P", "P", "P", "P", "Off"],
  4: ["P", "P", "P", "P", "A", "P", "Off"],
  5: ["P", "P", "P", "P", "A", "P", "Off"],
  6: ["A", "P", "P", "P", "P", "P", "Off"],
  7: ["P", "P", "P", "A", "P", "P", "Off"],
  8: ["P", "P", "L", "P", "P", "P", "Off"],
  9: ["P", "P", "L", "P", "P", "P", "Off"],
};

const markStyles: Record<DailyMark, string> = {
  P: "bg-[#dff5e3] text-[#258342] dark:bg-[#173c25] dark:text-[#89d99d]",
  A: "bg-[#f9e5e5] text-[#d84a4a] dark:bg-[#462323] dark:text-[#f39a9a]",
  L: "bg-[#fff1dc] text-[#d98a00] dark:bg-[#45371f] dark:text-[#f3c36c]",
  H: "bg-[#ecebfa] text-[#6259a8] dark:bg-[#302e4d] dark:text-[#b6afff]",
  Off: "bg-[#e9e9e9] text-[#777] dark:bg-[#3b3b3b] dark:text-gray-300",
};

const legendItems: { mark: DailyMark; label: string }[] = [
  { mark: "P", label: "Present" },
  { mark: "A", label: "Absent" },
  { mark: "H", label: "Half Day" },
  { mark: "Off", label: "Off" },
];

export function AttendanceStatusLegend() {
  return (
    <div className="flex flex-nowrap items-center gap-x-3 whitespace-nowrap">
      {legendItems.map(({ mark, label }) => (
        <span key={mark} className="flex items-center gap-1.5 text-[10px] text-[#35415f] dark:text-gray-300">
          <span className={`flex h-4 w-4 items-center justify-center rounded ${markStyles[mark]} text-[9px] font-semibold`}>
            {mark === "Off" ? "—" : mark}
          </span>
          {label}
        </span>
      ))}
    </div>
  );
}

export function getWeeklyDates(selectedDate: Date) {
  const start = new Date(selectedDate);
  const daysSinceMonday = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - daysSinceMonday - 7);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
}

export function getWeeklyMarks(recordId: number): DailyMark[] {
  return weeklyMarks[recordId] ?? ["Off", "Off", "Off", "Off", "Off", "Off", "Off"];
}

export default function WeeklyAttendance({
  records,
  selectedDate,
  subjectFilter,
  statusFilter,
  onViewDetails,
}: WeeklyAttendanceProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [openActionId, setOpenActionId] = useState<number | null>(null);
  const pageSize = 10;
  const weekDates = getWeeklyDates(selectedDate);
  const filteredRecords = records.filter((record) => {
    const marks = getWeeklyMarks(record.id);
    const matchesSubject = subjectFilter === "All Subjects" || record.subject === subjectFilter;
    const matchesStatus =
      statusFilter === "All statuses" ||
      (statusFilter === "Present" && marks.includes("P")) ||
      (statusFilter === "Absent" && marks.includes("A")) ||
      (statusFilter === "Late" && marks.includes("L"));
    return matchesSubject && matchesStatus;
  });
  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const visibleRecords = filteredRecords.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [subjectFilter, statusFilter]);

  const renderActions = (recordId: number, name: string) => (
    <div className="relative flex justify-center">
      <button
        type="button"
        aria-label={`Actions for ${name}`}
        aria-expanded={openActionId === recordId}
        onClick={() =>
          setOpenActionId((current) => current === recordId ? null : recordId)
        }
        className="rounded p-1 text-[#686d76] hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/10"
      >
        <MoreVertical size={16} />
      </button>
      {openActionId === recordId && (
        <div className="absolute right-0 top-full z-10 w-32 rounded-md border border-gray-100 bg-white py-1 text-left shadow-lg dark:border-[#444] dark:bg-[#303030]">
          <button
            type="button"
            onClick={() => {
              onViewDetails(recordId);
              setOpenActionId(null);
            }}
            className="w-full px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-[#3a3a3a]"
          >
            View details
          </button>
          <button
            type="button"
            onClick={() => setOpenActionId(null)}
            className="w-full border-t border-gray-100 px-3 py-2 text-xs text-gray-500 hover:bg-gray-50 dark:border-[#444] dark:text-gray-300 dark:hover:bg-[#3a3a3a]"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="grid gap-2 lg:hidden">
        {visibleRecords.map((record) => {
          const marks = getWeeklyMarks(record.id);
          const presentDays = marks.slice(0, 6).filter((mark) => mark === "P").length;
          return (
            <article
              key={record.id}
              className="rounded-lg border border-gray-100 bg-white p-3 text-[#17213b] shadow-sm dark:border-[#3c3c3c] dark:bg-[#222] dark:text-gray-200"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[10px] font-medium text-blue-600">
                    {record.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium">{record.name}</p>
                    <p className="truncate text-[10px] text-slate-500 dark:text-gray-400">
                      {record.employmentType} · {record.classType} · {record.subject}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="whitespace-nowrap text-[10px]">{presentDays} / 6 days</span>
                  {renderActions(record.id, record.name)}
                </div>
              </div>
              <div className="mt-3 grid grid-cols-7 gap-1">
                {weekDates.map((date, index) => {
                  const mark = marks[index];
                  return (
                    <div key={date.toISOString()} className="flex min-w-0 flex-col items-center gap-1">
                      <span className="text-[9px] text-slate-500 dark:text-gray-400">
                        {new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date)}
                      </span>
                      <span className={`flex h-7 w-full max-w-9 items-center justify-center rounded text-[10px] font-medium ${markStyles[mark]}`}>
                        {mark === "Off" ? "—" : mark}
                      </span>
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}
        {filteredRecords.length === 0 && (
          <p className="rounded-lg bg-white px-4 py-8 text-center text-sm text-gray-500 dark:bg-[#222] dark:text-gray-400">
            No attendance records match these filters.
          </p>
        )}
      </div>

      <div className="hidden lg:block">
        <table className="w-full table-fixed border-collapse text-left text-[12px] xl:text-[11px]">
          <colgroup>
            <col className="w-[13%]" />
            <col className="w-[11%]" />
            <col className="w-[8%]" />
            <col className="w-[13%]" />
            {weekDates.map((date) => <col key={date.toISOString()} className="w-[5%]" />)}
            <col className="w-[9%]" />
            <col className="w-[5%]" />
          </colgroup>
          <thead>
            <tr className="h-9 bg-[#4D6992] text-white">
              <th className="truncate px-2 font-medium">Teacher Name</th>
              <th className="truncate px-2 font-medium">Employment Type</th>
              <th className="truncate px-2 font-medium">Class Type</th>
              <th className="truncate px-2 font-medium">Subject</th>
              {weekDates.map((date) => (
                <th key={date.toISOString()} className="whitespace-nowrap px-0.5 text-center font-medium">
                  {new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date)}{" "}
                  {date.getDate()}
                </th>
              ))}
              <th className="truncate px-1 text-center font-medium">Present Days</th>
              <th className="truncate px-0.5 text-center font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {visibleRecords.map((record, rowIndex) => {
              const marks = getWeeklyMarks(record.id);
              const presentDays = marks.slice(0, 6).filter((mark) => mark === "P").length;
              return (
                <tr
                  key={record.id}
                  className={`h-10 text-[#17213b] dark:text-gray-200 ${
                    rowIndex % 2 === 0
                      ? "bg-white dark:bg-[#222]"
                      : "bg-[#f7f7f7] dark:bg-[#292929]"
                  }`}
                >
                  <td className="truncate whitespace-nowrap px-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[8px] font-medium text-blue-600">
                        {record.initials}
                      </span>
                      <span className="truncate">{record.name}</span>
                    </div>
                  </td>
                  <td className="truncate whitespace-nowrap px-2">{record.employmentType}</td>
                  <td className={`truncate whitespace-nowrap px-2 font-medium ${record.classType === "Online" ? "text-[#536CBC]" : "text-[#00A846]"}`}>
                    {record.classType}
                  </td>
                  <td className="truncate whitespace-nowrap px-2">{record.subject}</td>
                  {marks.map((mark, index) => (
                    <td key={`${record.id}-${index}`} className="px-0.5 text-center">
                      <span className={`mx-auto flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-medium ${markStyles[mark]}`}>
                        {mark === "Off" ? "—" : mark}
                      </span>
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-1 text-center">{presentDays} / 6</td>
                  <td className="px-0.5 text-center">
                    {renderActions(record.id, record.name)}
                  </td>
                </tr>
              );
            })}
            {filteredRecords.length === 0 && (
              <tr>
                <td colSpan={13} className="bg-white px-4 py-10 text-center text-sm text-gray-500 dark:bg-[#222] dark:text-gray-400">
                  No attendance records match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />
    </>
  );
}
