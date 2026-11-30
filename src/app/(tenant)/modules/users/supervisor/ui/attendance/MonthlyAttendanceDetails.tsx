"use client";

import { X } from "lucide-react";
import { getMonthlyMarks } from "./MonthlyAttendance";
import type { MonthlyMark } from "./MonthlyAttendance";

type MonthlyDetailRecord = {
  id: number;
  name: string;
  initials: string;
  employmentType: string;
  classType: "Online" | "Offline";
  subject: string;
};

type MonthlyAttendanceDetailsProps = {
  record: MonthlyDetailRecord;
  selectedDate: Date;
  onClose: () => void;
};

type DayWorkingHours = {
  login: string;
  logout: string;
  minutes: number;
  difference: string;
};

const hoursByMark: Record<MonthlyMark, DayWorkingHours> = {
  P: { login: "08:52 AM", logout: "05:34 PM", minutes: 522, difference: "+42m" },
  A: { login: "—", logout: "—", minutes: 0, difference: "" },
  H: { login: "08:52 AM", logout: "01:00 PM", minutes: 248, difference: "-3h 52m" },
  Off: { login: "—", logout: "—", minutes: 0, difference: "" },
};

function formatDuration(minutes: number) {
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
}

function getMarkLabel(mark: MonthlyMark) {
  if (mark === "Off") return "Weekly Off";
  if (mark === "H") return "Half Day";
  return mark === "P" ? "Present" : "Absent";
}

export default function MonthlyAttendanceDetails({
  record,
  selectedDate,
  onClose,
}: MonthlyAttendanceDetailsProps) {
  const marks = getMonthlyMarks(record.id, selectedDate);
  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();
  const days = Array.from({ length: marks.length }, (_, index) => index + 1);
  const totalWorkingDays = marks.filter((mark) => mark !== "Off").length;
  const presentDays = marks.filter((mark) => mark === "P").length;
  const absentDays = marks.filter((mark) => mark === "A").length;
  const halfDays = marks.filter((mark) => mark === "H").length;
  const weeklyOffDays = marks.filter((mark) => mark === "Off").length;
  const totalWorkedMinutes = marks.reduce(
    (total, mark) => total + hoursByMark[mark].minutes,
    0,
  );
  const expectedMinutes = totalWorkingDays * 480;
  const attendanceStatus = presentDays + halfDays > 0 ? "Present" : "Absent";
  const summaryRows = [
    ["Total Working Days", totalWorkingDays],
    ["Present Days", presentDays],
    ["Absent Days", absentDays],
    ["Half Days", halfDays],
    ["Late Arrivals", 0],
    ["Early Logouts", halfDays],
    ["Weekly Off Days", weeklyOffDays],
  ] as const;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-5"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="monthly-attendance-details-title"
        className="my-auto max-h-[94vh] w-full max-w-[880px] overflow-y-auto rounded-lg bg-[#f7f7f6] p-3 text-[#101b36] shadow-2xl dark:bg-[#202020] dark:text-gray-100 sm:p-4"
      >
        <div className="mb-2 flex items-center justify-between">
          <h2 id="monthly-attendance-details-title" className="text-sm font-semibold">
            Teacher Attendance Details
          </h2>
          <button
            type="button"
            aria-label="Close attendance details"
            onClick={onClose}
            className="rounded-full p-0.5 text-gray-400 hover:bg-gray-200 hover:text-gray-700 dark:hover:bg-[#383838] dark:hover:text-white"
          >
            <X size={15} />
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
                {record.employmentType} · {record.classType} · {record.subject}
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

        <section className="mt-3 rounded-lg border border-gray-200 bg-white p-3 dark:border-[#3c3c3c] dark:bg-[#242424]">
          <h3 className="mb-2 text-xs font-medium">Attendance Information</h3>
          <div className="grid grid-cols-1 gap-3 text-[10px] sm:grid-cols-2">
            <DetailField
              label="Month"
              value={new Intl.DateTimeFormat("en-GB", {
                month: "long",
                year: "numeric",
              }).format(selectedDate)}
            />
            <DetailField label="Shift Timing" value="09:00 AM – 05:00 PM" />
          </div>
        </section>

        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[0.8fr_1.7fr]">
          <section className="rounded-lg border border-gray-200 bg-white p-3 dark:border-[#3c3c3c] dark:bg-[#242424]">
            <h3 className="mb-3 text-xs font-medium">Attendance Performance</h3>
            <div className="mb-2 flex justify-between text-[10px] text-slate-500 dark:text-gray-400">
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
            <div className="max-h-72 overflow-y-auto">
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
                    const hours = hoursByMark[mark];
                    const date = new Date(year, month, day);
                    return (
                      <tr key={day} className="text-[#27324d] dark:text-gray-200">
                        <td className="truncate py-1 pr-2">
                          {day} {new Intl.DateTimeFormat("en-GB", { month: "short" }).format(date)},{" "}
                          {new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date)}
                        </td>
                        <td className="whitespace-nowrap py-1 pr-2">{hours.login}</td>
                        <td className="whitespace-nowrap py-1 pr-2">{hours.logout}</td>
                        <td className="whitespace-nowrap py-1">
                          {hours.minutes > 0 ? formatDuration(hours.minutes) : "—"}
                          {hours.difference && (
                            <span
                              className={`ml-1 ${
                                hours.difference.startsWith("-") ? "text-red-500" : "text-green-600"
                              }`}
                            >
                              {hours.difference}
                            </span>
                          )}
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

        <section className="mt-3 rounded-lg border border-gray-200 bg-white p-3 dark:border-[#3c3c3c] dark:bg-[#242424]">
          <h3 className="mb-3 text-xs font-medium">Overall Working Hours</h3>
          <div className="grid grid-cols-1 gap-3 text-[10px] sm:grid-cols-2">
            <DetailField label="Total Duration" value={formatDuration(totalWorkedMinutes)} />
            <DetailField label="Expected Hours" value={formatDuration(expectedMinutes)} />
          </div>
        </section>

        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-gray-300 px-4 py-2 text-xs text-gray-700 hover:bg-gray-50 dark:border-[#555] dark:text-gray-200 dark:hover:bg-[#333]"
          >
            Cancel
          </button>
        </div>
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
