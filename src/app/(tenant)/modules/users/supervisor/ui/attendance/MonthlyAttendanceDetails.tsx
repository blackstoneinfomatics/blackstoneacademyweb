"use client";

import { X } from "lucide-react";
import { getMonthlyMarks } from "./MonthlyAttendance";
import type {
  MonthlyAttendanceEntry,
  MonthlyAttendanceSummary,
  MonthlyMark,
} from "./MonthlyAttendance";

type MonthlyDetailRecord = {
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

type MonthlyAttendanceDetailsProps = {
  record: MonthlyDetailRecord;
  selectedDate: Date;
  onClose: () => void;
};

function formatDuration(minutes: number) {
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
}

function formatAttendanceTime(utcTime?: string | null, localTime?: string | null) {
  const localMatch = localTime?.match(/\b(\d{1,2}):(\d{2})(?::\d{2})?\b/);
  const date = utcTime ? new Date(utcTime) : null;
  if (!localMatch && (!date || Number.isNaN(date.getTime()))) return "—";

  const hours = localMatch ? Number(localMatch[1]) : date!.getHours();
  const minutes = localMatch ? Number(localMatch[2]) : date!.getMinutes();
  const period = hours >= 12 ? "PM" : "AM";
  return `${String(hours % 12 || 12).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
}

function getWorkedMinutes(entry: MonthlyAttendanceEntry) {
  if (typeof entry.totalWorkingMinutes === "number") return entry.totalWorkingMinutes;
  return entry.sessions?.reduce(
    (total, session) => total + (session.workingMinutes ?? 0),
    0,
  ) ?? 0;
}

function getMarkLabel(mark: MonthlyMark) {
  if (mark === "Off") return "Weekly Off";
  if (mark === "H") return "Half Day";
  if (mark === "L") return "Late";
  if (mark === "Pending") return "Pending";
  return mark === "P" ? "Present" : "Absent";
}

export default function MonthlyAttendanceDetails({
  record,
  selectedDate,
  onClose,
}: MonthlyAttendanceDetailsProps) {
  const marks = getMonthlyMarks(record);
  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();
  const days = Array.from({ length: marks.length }, (_, index) => index + 1);
  const entriesByDate = new Map(
    record.monthlyAttendanceRecords.map((entry) => [entry.attendanceDate, entry]),
  );
  const totalWorkingDays =
    record.monthlySummary?.totalDays ?? record.monthlyAttendanceRecords.length;
  const presentDays = record.monthlyAttendanceRecords.filter(
    (entry) =>
      entry.checkInTime ||
      entry.checkInTimeLocal ||
      entry.sessions?.some((session) => session.checkInTime || session.checkInTimeLocal),
  ).length;
  const absentDays = marks.filter((mark) => mark === "A").length;
  const halfDays = record.monthlyAttendanceRecords.filter((entry) =>
    entry.attendanceCategory?.toLowerCase().includes("half"),
  ).length;
  const lateArrivals = record.monthlyAttendanceRecords.filter((entry) =>
    entry.attendanceStatus?.toLowerCase().includes("late"),
  ).length;
  const weeklyOffDays = marks.filter((mark) => mark === "Off").length;
  const totalWorkedMinutes =
    record.monthlySummary?.totalWorkingMinutes ??
    record.monthlyAttendanceRecords.reduce(
      (total, entry) => total + getWorkedMinutes(entry),
      0,
    );
  const attendanceStatus = presentDays > 0 ? "Present" : "Absent";
  const summaryRows = [
    ["Total Attendance Days", totalWorkingDays],
    ["Present Days", presentDays],
    ["Absent Days", absentDays],
    ["Half Days", halfDays],
    ["Late Arrivals", lateArrivals],
    ["Weekly Off Days", weeklyOffDays],
  ] as const;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="monthly-attendance-details-title"
        className="my-auto max-h-[90vh] w-full max-w-[800px] overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#B8C2D8_transparent] [&::-webkit-scrollbar]:w-[6px] [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#C7D0E0] [&::-webkit-scrollbar-thumb:hover]:bg-[#8798C9] dark:[scrollbar-color:#59647D_transparent] dark:[&::-webkit-scrollbar-thumb]:bg-[#59647D] dark:[&::-webkit-scrollbar-thumb:hover]:bg-[#8494BD] rounded-lg bg-[#f7f7f6] p-3 text-[#101b36] shadow-2xl dark:bg-[#202020] dark:text-gray-100 sm:p-4"
      >
        <div className="mb-2 flex items-center justify-between">
          <h2 id="monthly-attendance-details-title" className="text-sm font-semibold">
            Teacher Attendance Details
          </h2>
          <button
            type="button"
            aria-label="Close attendance details"
            onClick={onClose}
            className="rounded-full p-0.5 text-white bg-[#ACACAC] hover:bg-gray-200 hover:text-gray-700 dark:hover:bg-[#383838] dark:hover:text-white"
          >
            <X size={13} />
          </button>
        </div>

        <section className="rounded-lg border border-gray-200 bg-white p-3 dark:border-[#3c3c3c] dark:bg-[#242424]">
          <h3 className="mb-2 text-xs font-medium">Student Information</h3>
          <div className="flex items-center gap-3">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-blue-100 text-base font-semibold text-blue-600">
              {record.initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xl font-semibold">{record.name}</p>
              <p className="mt-1 text-[10px] text-slate-500 dark:text-gray-400">
                {record.employmentType} · {record.classType} · {record.position}
              </p>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${
                attendanceStatus === "Present"
                  ? "bg-[#d9f3df] text-[#318345]"
                  : "bg-[#f9e8e8] text-[#d63f3f]"
              }`}
            >
              {attendanceStatus}
            </span>
          </div>
        </section>

        <section className="mt-2 rounded-lg border border-gray-200 bg-white p-3 dark:border-[#3c3c3c] dark:bg-[#242424]">
          <h3 className="mb-2 text-xs font-medium">Attendance Information</h3>
          <div className="grid grid-cols-1 gap-3 text-[10px] sm:grid-cols-2">
            <DetailField
              label="Month"
              value={new Intl.DateTimeFormat("en-GB", {
                month: "long",
                year: "numeric",
              }).format(selectedDate)}
            />
            <DetailField label="Preferred Working Hours" value={record.preferredWorkingHours} />
          </div>
        </section>

        <div className="mt-2 grid grid-cols-1 gap-3 lg:grid-cols-[0.8fr_1.7fr]">
          <section className="rounded-lg border border-gray-200 bg-white p-3 dark:border-[#3c3c3c] dark:bg-[#242424]">
            <h3 className="mb-3 text-xs font-medium">Attendance Performance</h3>
            <div className="mb-2 flex justify-between text-[11px] text-slate-800 dark:text-gray-400">
              <span>Description</span>
              <span>Days</span>
            </div>
            <div className="space-y-2">
              {summaryRows.map(([label, count]) => (
                <div key={label} className="flex justify-between gap-2 text-[10px]">
                  <span className="text-slate-600 dark:text-gray-300">{label}</span>
                  <span>{count}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="min-w-0 rounded-lg border border-gray-200 bg-white p-3 dark:border-[#3c3c3c] dark:bg-[#242424]">
            <h3 className="mb-3 text-xs font-medium">Day-wise Working Hours</h3>
            <div className="max-h-60 overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#B8C2D8_transparent] [&::-webkit-scrollbar]:w-[6px] [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#C7D0E0] [&::-webkit-scrollbar-thumb:hover]:bg-[#8798C9] dark:[scrollbar-color:#59647D_transparent] dark:[&::-webkit-scrollbar-thumb]:bg-[#59647D] dark:[&::-webkit-scrollbar-thumb:hover]:bg-[#8494BD]">
              <table className="w-full table-fixed text-left text-[10px]">
                <thead className="sticky top-0 bg-white dark:bg-[#242424]">
                  <tr className="text-slate-600 dark:text-gray-300">
                    <th className="w-[36%] pb-2 pr-2 font-medium">Day</th>
                    <th className="w-[20%] pb-2 pr-2 font-medium">Login</th>
                    <th className="w-[20%] pb-2 pr-2 font-medium">Logout</th>
                    <th className="w-[24%] pb-2 font-medium">Worked</th>
                  </tr>
                </thead>
                <tbody>
                  {days.map((day) => {
                    const mark = marks[day - 1];
                    const date = new Date(year, month, day);
                    const entry = entriesByDate.get(
                      `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
                    );
                    const firstSession = entry?.sessions?.[0];
                    const lastSession = entry?.sessions?.[entry.sessions.length - 1];
                    const login = entry
                      ? formatAttendanceTime(
                          entry.checkInTime || firstSession?.checkInTime,
                          entry.checkInTimeLocal || firstSession?.checkInTimeLocal,
                        )
                      : "—";
                    const logout = entry
                      ? formatAttendanceTime(
                          entry.checkOutTime || lastSession?.checkOutTime,
                          entry.checkOutTimeLocal || lastSession?.checkOutTimeLocal,
                        )
                      : "—";
                    const workedMinutes = entry ? getWorkedMinutes(entry) : 0;
                    return (
                      <tr key={day} className="text-[#27324d] dark:text-gray-200">
                        <td className="truncate py-1 pr-2">
                          {day} {new Intl.DateTimeFormat("en-GB", { month: "short" }).format(date)},{" "}
                          {new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date)}
                        </td>
                        <td className="whitespace-nowrap py-1 pr-2">{login}</td>
                        <td className="whitespace-nowrap py-1 pr-2">{logout}</td>
                        <td className="whitespace-nowrap py-1">
                          {entry ? formatDuration(workedMinutes) : "—"}
                          <span className="sr-only">{getMarkLabel(mark)}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <section className="mt-2 rounded-lg border border-gray-200 bg-white p-3 dark:border-[#3c3c3c] dark:bg-[#242424]">
          <h3 className="mb-3 text-xs font-medium">Overall Working Hours</h3>
          <div className="grid grid-cols-1 gap-3 text-[10px] sm:grid-cols-2">
            <DetailField label="Total Duration" value={formatDuration(totalWorkedMinutes)} />
            <DetailField label="Preferred Working Hours" value={record.preferredWorkingHours} />
          </div>
        </section>
      </section>
    </div>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="mb-1 text-slate-500 dark:text-gray-400">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  );
}
