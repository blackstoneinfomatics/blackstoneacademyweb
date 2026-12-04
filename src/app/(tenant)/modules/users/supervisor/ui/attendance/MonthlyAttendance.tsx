"use client";

import { useEffect, useState } from "react";
import { Download, MoreVertical } from "lucide-react";
import Pagination from "@/components/Pagination";

type MonthlyTeacher = {
  id: number;
  name: string;
  initials: string;
  employmentType: string;
  classType: "Online" | "Offline";
  position: string;
  monthlyMarks: MonthlyMark[];
  monthlyAttendanceRecords: MonthlyAttendanceEntry[];
  monthlySummary?: MonthlyAttendanceSummary;
  preferredWorkingHours: string;
};

export type MonthlyMark = "P" | "A" | "L" | "H" | "Off" | "Pending";

export type MonthlyAttendanceEntry = {
  attendanceDate: string;
  attendanceStatus?: string | null;
  attendanceCategory?: string;
  checkInTime?: string | null;
  checkInTimeLocal?: string | null;
  checkOutTime?: string | null;
  checkOutTimeLocal?: string | null;
  totalWorkingMinutes?: number;
  sessions?: Array<{
    checkInTime?: string | null;
    checkInTimeLocal?: string | null;
    checkOutTime?: string | null;
    checkOutTimeLocal?: string | null;
    workingMinutes?: number;
  }>;
};

export type MonthlyAttendanceSummary = {
  totalDays?: number;
  totalWorkingMinutes?: number;
  totalSalaryAmount?: number;
};

type MonthlyAttendanceProps = {
  records: MonthlyTeacher[];
  selectedDate: Date;
  positionFilter: string;
  statusFilter: string;
  onViewDetails: (recordId: number) => void;
};

const markStyles: Record<MonthlyMark, string> = {
  P: "bg-[#dff5e3] text-[#258342] dark:bg-[#173c25] dark:text-[#89d99d]",
  A: "bg-[#f9e5e5] text-[#d84a4a] dark:bg-[#462323] dark:text-[#f39a9a]",
  L: "bg-[#fff1dc] text-[#d98a00] dark:bg-[#45371f] dark:text-[#f3c36c]",
  H: "bg-[#ecebfa] text-[#6259a8] dark:bg-[#302e4d] dark:text-[#b6afff]",
  Off: "bg-[#e9e9e9] text-[#777] dark:bg-[#3b3b3b] dark:text-gray-300",
  Pending: "bg-[#f1f3f5] text-[#687386] dark:bg-[#30343a] dark:text-gray-300",
};

function getClassTypeBadgeStyle(classType: MonthlyTeacher["classType"]) {
  return classType === "Online"
    ? "bg-[#e8edff] text-[#536CBC] dark:bg-[#252f52] dark:text-[#aebdff]"
    : "bg-[#fff0e5] text-[#c45b12] dark:bg-[#462f20] dark:text-[#ffb77f]";
}

function getEmploymentTypeStyle(employmentType: string) {
  const normalizedType = employmentType.toLowerCase().replace(/[-_]/g, " ");
  if (normalizedType.includes("half")) {
    return "text-[#c27a00] dark:text-[#f3c36c]";
  }
  if (normalizedType.includes("hourly")) {
    return "text-[#7b4ab3] dark:text-[#c7a2f0]";
  }
  if (normalizedType.includes("full")) {
    return "text-[#258342] dark:text-[#89d99d]";
  }
  return "text-slate-500 dark:text-gray-400";
}

export function getMonthlyMarks(record: Pick<MonthlyTeacher, "monthlyMarks">): MonthlyMark[] {
  return record.monthlyMarks;
}

function getMarkLabel(mark: MonthlyMark) {
  if (mark === "Off") return "Weekly off";
  if (mark === "H") return "Half day";
  if (mark === "L") return "Late";
  if (mark === "Pending") return "Pending";
  return mark === "P" ? "Present" : "Absent";
}

function downloadMonthlyRecord(record: MonthlyTeacher, date: Date) {
  const marks = getMonthlyMarks(record);
  const daysInMonth = marks.length;
  const presentDays = marks.filter((mark) => mark === "P" || mark === "H" || mark === "L").length;
  const absentDays = marks.filter((mark) => mark === "A").length;
  const halfDays = marks.filter((mark) => mark === "H").length;
  const weeklyOffDays = marks.filter((mark) => mark === "Off").length;
  const workingDays = marks.filter((mark) => mark !== "Off" && mark !== "Pending").length;
  const attendancePercentage = workingDays
    ? Math.round((presentDays / workingDays) * 100)
    : 0;
  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(date);
  const headers = [
    "Teacher Name",
    "Employment Type",
    "Class Type",
    "Position",
    "Month",
    ...Array.from({ length: daysInMonth }, (_, index) => {
      const currentDay = new Date(date.getFullYear(), date.getMonth(), index + 1);
      return `Day ${index + 1} (${new Intl.DateTimeFormat("en-US", {
        weekday: "short",
      }).format(currentDay)})`;
    }),
    "Present Days",
    "Absent Days",
    "Half Days",
    "Weekly Off Days",
    "Overall Attendance %",
  ];
  const values = [
    record.name,
    record.employmentType,
    record.classType,
    record.position,
    monthLabel,
    ...marks.map(getMarkLabel),
    presentDays,
    absentDays,
    halfDays,
    weeklyOffDays,
    attendancePercentage,
  ];
  const escapeCsv = (value: string | number) =>
    `"${String(value).replace(/"/g, '""')}"`;
  const csv = `\uFEFF${[headers, values]
    .map((row) => row.map(escapeCsv).join(","))
    .join("\r\n")}`;
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const downloadUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const safeName =
    record.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") ||
    "teacher";

  anchor.href = downloadUrl;
  anchor.download = `attendance-${safeName}-${date.getFullYear()}-${String(
    date.getMonth() + 1,
  ).padStart(2, "0")}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
}

export default function MonthlyAttendance({
  records,
  selectedDate,
  positionFilter,
  statusFilter,
  onViewDetails,
}: MonthlyAttendanceProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [openActionId, setOpenActionId] = useState<number | null>(null);
  const pageSize = 10;
  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, index) => index + 1);
  const filteredRecords = records.filter((record) => {
    const marks = getMonthlyMarks(record);
    const matchesPosition = positionFilter === "All Positions" || record.position === positionFilter;
    const matchesStatus =
      statusFilter === "All statuses" ||
      (statusFilter === "Present" && marks.some((mark) => mark === "P" || mark === "H" || mark === "L")) ||
      (statusFilter === "Absent" && marks.includes("A")) ||
      (statusFilter === "Late" && marks.includes("L")) ||
      (statusFilter === "Not checked in" && marks.includes("Pending"));
    return matchesPosition && matchesStatus;
  });
  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const visibleRecords = filteredRecords.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [positionFilter, statusFilter, selectedDate]);

  const renderActions = (record: MonthlyTeacher) => (
    <div className="relative flex justify-center">
      <button
        type="button"
        aria-label={`Actions for ${record.name}`}
        aria-expanded={openActionId === record.id}
        onClick={() =>
          setOpenActionId((current) => current === record.id ? null : record.id)
        }
        className="rounded p-1 text-[#686d76] hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/10"
      >
        <MoreVertical size={16} />
      </button>
      {openActionId === record.id && (
        <div className="absolute right-0 top-full z-10 w-40 rounded-md border border-gray-100 bg-white py-1 text-left shadow-lg dark:border-[#444] dark:bg-[#303030]">
          <button
            type="button"
            onClick={() => {
              onViewDetails(record.id);
              setOpenActionId(null);
            }}
            className="w-full px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-[#3a3a3a]"
          >
            View details
          </button>
          <button
            type="button"
            onClick={() => {
              downloadMonthlyRecord(record, selectedDate);
              setOpenActionId(null);
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-[#3a3a3a]"
          >
            <Download size={14} />
            Download record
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
      <div className="grid gap-3 lg:hidden">
        {visibleRecords.map((record) => {
          const marks = getMonthlyMarks(record);
          const workingDays = marks.filter((mark) => mark !== "Off" && mark !== "Pending").length;
          const presentDays = marks.filter((mark) => mark === "P" || mark === "H" || mark === "L").length;
          const absentDays = marks.filter((mark) => mark === "A").length;
          const calendarCells = [
            ...Array.from({ length: new Date(year, month, 1).getDay() }, () => null),
            ...days,
          ];
          return (
            <article
              key={record.id}
              className="rounded-lg border border-gray-100 bg-white p-3 text-[#17213b] shadow-sm dark:border-[#3c3c3c] dark:bg-[#222] dark:text-gray-200"
            >
              <div className="mb-3 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex min-w-0 items-center gap-1">
                    <p className="truncate text-sm font-medium">{record.name}</p>
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] ${getClassTypeBadgeStyle(record.classType)}`}
                    >
                      {record.classType}
                    </span>
                  </div>
                  <p className="flex min-w-0 items-center gap-1 truncate text-[10px] text-slate-500 dark:text-gray-400">
                    <span className="truncate">{record.position}</span>
                    <span className={`shrink-0 font-medium ${getEmploymentTypeStyle(record.employmentType)}`}>
                      {record.employmentType}
                    </span>
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="rounded bg-[#dff5e3] px-3 py-1 text-[10px] text-[#258342]">
                    {presentDays} Present
                  </span>
                  <span className="rounded bg-[#f9e5e5] px-3 py-1 text-[10px] text-[#d84a4a]">
                    {absentDays} Absent
                  </span>
                  {renderActions(record)}
                </div>
              </div>
              <div className="grid grid-cols-7 gap-1">
                {calendarCells.map((day, index) => {
                  if (day === null) return <span key={`empty-${index}`} />;
                  const mark = marks[day - 1];
                  const weekday = new Date(year, month, day).getDay();
                  return (
                    <div
                      key={day}
                      title={`${day} ${new Intl.DateTimeFormat("en", { month: "short" }).format(selectedDate)}: ${getMarkLabel(mark)}`}
                      className={`flex min-h-10 flex-col items-center justify-center rounded text-[9px] ${markStyles[mark]}`}
                    >
                      <span>{day}</span>
                      <span className="font-semibold">{mark === "Off" ? "—" : mark === "Pending" ? "…" : mark}</span>
                      <span className="sr-only">{weekday}</span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-2 text-right text-[10px] text-slate-500 dark:text-gray-400">
                {presentDays} / {workingDays} working days ·{" "}
                {workingDays ? Math.round((presentDays / workingDays) * 100) : 0}%
              </p>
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
        <table className="w-full table-fixed border-collapse text-left text-xs">
          <colgroup>
            <col className="w-[14%]" />
            {days.map((day) => <col key={day} className="w-[2%]" />)}
            <col className="w-[6%]" />
            <col className="w-[6%]" />
            <col className="w-[6%]" />
            <col className="w-[6%]" />
          </colgroup>
          <thead>
            <tr className="h-11 bg-[#4D6992] text-white">
              <th className="px-3 text-left font-medium">Teachers Details</th>
              {days.map((day) => {
                const weekday = new Date(year, month, day);
                return (
                  <th key={day} className="px-0 text-center font-medium text-[10px]">
                    <span className="block leading-3">{day}</span>
                    <span className="block leading-3">
                      {new Intl.DateTimeFormat("en-US", { weekday: "narrow" }).format(weekday)}
                    </span>
                  </th>
                );
              })}
              <th className="px-0.5 text-center font-medium">Present</th>
              <th className="px-0.5 text-center font-medium">Absent</th>
              <th className="px-0.5 text-center font-medium">Overall %</th>
              <th className="px-0.5 text-center font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {visibleRecords.map((record, rowIndex) => {
              const marks = getMonthlyMarks(record);
              const workingDays = marks.filter((mark) => mark !== "Off" && mark !== "Pending").length;
              const presentDays = marks.filter((mark) => mark === "P" || mark === "H" || mark === "L").length;
              const absentDays = marks.filter((mark) => mark === "A").length;
              const overallPercent = workingDays
                ? Math.round((presentDays / workingDays) * 100)
                : 0;
              return (
                <tr
                  key={record.id}
                  className={`h-[50px] text-[#17213b] dark:text-gray-200 ${
                    rowIndex % 2 === 0
                      ? "bg-white dark:bg-[#222]"
                      : "bg-[#f7f7f7] dark:bg-[#292929]"
                  }`}
                >
                  <td className="truncate px-3">
                    <div className="flex min-w-0 items-center gap-1">
                      <p className="truncate text-xs">{record.name}</p>
                      <span
                        className={`shrink-0 rounded px-1 py-0.5 text-[8px] ${getClassTypeBadgeStyle(record.classType)}`}
                      >
                        {record.classType}
                      </span>
                    </div>
                    <p className="flex min-w-0 items-center gap-1 truncate text-[10px] text-slate-500 dark:text-gray-400">
                      <span className="truncate">{record.position}</span>
                      <span className={`shrink-0 font-medium ${getEmploymentTypeStyle(record.employmentType)}`}>
                        {record.employmentType}
                      </span>
                    </p>
                  </td>
                  {marks.map((mark, index) => (
                    <td key={`${record.id}-${index}`} className="px-0 text-center">
                      <span
                        title={`${index + 1}: ${getMarkLabel(mark)}`}
                        className={`mx-auto flex h-4 w-[90%] max-w-4 items-center justify-center rounded text-[8px] font-medium ${markStyles[mark]}`}
                      >
                        {mark === "Off" ? "—" : mark === "Pending" ? "…" : mark}
                      </span>
                    </td>
                  ))}
                  <td className="px-0.5 text-center">
                    <span className="inline-flex rounded bg-[#dff5e3] px-1 py-0.5 text-[9px] text-[#258342]">
                      {presentDays}
                    </span>
                  </td>
                  <td className="px-0.5 text-center">
                    <span className="inline-flex rounded bg-[#f9e5e5] px-1 py-0.5 text-[9px] text-[#d84a4a]">
                      {absentDays}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-0.5 text-center font-medium text-green-700 dark:text-green-400">
                    {overallPercent}%
                  </td>
                  <td className="px-0.5 text-center">{renderActions(record)}</td>
                </tr>
              );
            })}
            {filteredRecords.length === 0 && (
              <tr>
                <td colSpan={daysInMonth + 5} className="bg-white px-4 py-10 text-center text-sm text-gray-500 dark:bg-[#222] dark:text-gray-400">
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
