"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  SlidersHorizontal,
  X,
} from "lucide-react";
import BaseLayout3 from "@/app/(tenant)/modules/users/supervisor/components/BaseLayout3";
import SupervisorHeader from "../../components/supervisorHeader";
import Pagination from "@/components/Pagination";
import MonthlyAttendance from "./MonthlyAttendance";
import MonthlyAttendanceDetails from "./MonthlyAttendanceDetails";
import WeeklyAttendance, { AttendanceStatusLegend } from "./WeeklyAttendance";
import WeeklyAttendanceDetails from "./WeeklyAttendanceDetails";

type AttendanceView = "Daily" | "Weekly" | "Monthly";
type AttendanceStatus = "Present" | "Absent" | "Late";

type AttendanceRecord = {
  id: number;
  name: string;
  initials: string;
  employmentType: string;
  classType: "Online" | "Offline";
  subject: string;
  checkIn: string;
  checkOut: string;
  status: AttendanceStatus;
};

const attendanceRecords: AttendanceRecord[] = [
  { id: 1, name: "Arjun Kumar", initials: "AK", employmentType: "Full Time", classType: "Offline", subject: "UI/UX Design", checkIn: "08:52", checkOut: "17:34", status: "Present" },
  { id: 2, name: "Priya Devi", initials: "PD", employmentType: "Pre class", classType: "Online", subject: "Video Editing", checkIn: "08:47", checkOut: "17:10", status: "Absent" },
  { id: 3, name: "Karthik Raj", initials: "KR", employmentType: "Pre Hour", classType: "Offline", subject: "Graphic Design", checkIn: "09:21", checkOut: "17:40", status: "Present" },
  { id: 4, name: "Divya S", initials: "DS", employmentType: "Full Time", classType: "Online", subject: "Frontend Development", checkIn: "—", checkOut: "—", status: "Absent" },
  { id: 5, name: "Suresh Babu", initials: "SB", employmentType: "Full Time", classType: "Online", subject: "Backend Development", checkIn: "09:21", checkOut: "17:40", status: "Present" },
  { id: 6, name: "Meena", initials: "M", employmentType: "Pre class", classType: "Online", subject: "Digital Marketing", checkIn: "09:21", checkOut: "17:40", status: "Present" },
  { id: 7, name: "Vignesh", initials: "V", employmentType: "Pre class", classType: "Online", subject: "Python Programming", checkIn: "—", checkOut: "—", status: "Absent" },
  { id: 8, name: "Kavya", initials: "K", employmentType: "Pre class", classType: "Offline", subject: "Java Programming", checkIn: "09:21", checkOut: "17:40", status: "Present" },
  { id: 9, name: "Ramesh", initials: "R", employmentType: "Pre class", classType: "Online", subject: "Java Programming", checkIn: "10:00", checkOut: "17:05", status: "Late" },
];

const initialsColors = [
  "bg-blue-100 text-blue-600",
  "bg-fuchsia-100 text-fuchsia-600",
  "bg-blue-100 text-blue-600",
  "bg-pink-100 text-pink-600",
  "bg-blue-100 text-blue-600",
];

function getRangeLabel(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatAttendanceTime(time: string) {
  if (time === "—") return "—";
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;
  return `${String(displayHours).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
}

function getDurationMinutes(checkIn: string, checkOut: string) {
  if (checkIn === "—" || checkOut === "—") return 0;
  const [startHour, startMinute] = checkIn.split(":").map(Number);
  const [endHour, endMinute] = checkOut.split(":").map(Number);
  return Math.max(0, endHour * 60 + endMinute - (startHour * 60 + startMinute));
}

function formatDuration(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}h ${String(minutes % 60).padStart(2, "0")}m`;
}

export default function AttendancePage() {
  const [activeView, setActiveView] = useState<AttendanceView>("Daily");
  const [selectedDate, setSelectedDate] = useState(new Date(2026, 9, 26));
  const [selectedSubject, setSelectedSubject] = useState("All Subjects");
  const [selectedStatus, setSelectedStatus] = useState("All statuses");
  const [currentPage, setCurrentPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openActionId, setOpenActionId] = useState<number | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);
  const [selectedRecordView, setSelectedRecordView] = useState<AttendanceView>("Daily");

  const pageSize = 10;
  const subjects = useMemo(
    () => Array.from(new Set(attendanceRecords.map((record) => record.subject))),
    [],
  );
  const filteredRecords = attendanceRecords.filter(
    (record) =>
      (selectedSubject === "All Subjects" || record.subject === selectedSubject) &&
      (selectedStatus === "All statuses" || record.status === selectedStatus),
  );
  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const visibleRecords = filteredRecords.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const changeDate = (direction: -1 | 1) => {
    setSelectedDate((currentDate) => {
      const nextDate = new Date(currentDate);
      if (activeView === "Daily") nextDate.setDate(nextDate.getDate() + direction);
      if (activeView === "Weekly") nextDate.setDate(nextDate.getDate() + 7 * direction);
      if (activeView === "Monthly") {
        const dayOfMonth = nextDate.getDate();
        nextDate.setDate(1);
        nextDate.setMonth(nextDate.getMonth() + direction);
        const lastDayOfMonth = new Date(
          nextDate.getFullYear(),
          nextDate.getMonth() + 1,
          0,
        ).getDate();
        nextDate.setDate(Math.min(dayOfMonth, lastDayOfMonth));
      }
      return nextDate;
    });
  };

  return (
    <BaseLayout3>
      <SupervisorHeader currentSection="Attendance" />
      <main className="min-h-screen bg-[#E7EAF6] px-2 pb-8 pt-2 dark:bg-[#252525] sm:px-4">
        <section className="rounded-xl border-[10px] border-[#F2F3FA] bg-[#F2F3FA] p-2 dark:border-[#343434] dark:bg-[#1d1d1d] sm:p-3">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-wrap items-center gap-2 sm:flex-nowrap sm:shrink-0">
              <div
                aria-label="Attendance period"
                className="flex w-fit shrink-0 items-center gap-1 rounded-lg bg-white p-1 shadow-sm dark:bg-[#292929]"
              >
                {(["Daily", "Weekly", "Monthly"] as const).map((view) => (
                  <button
                    key={view}
                    type="button"
                    aria-pressed={activeView === view}
                    onClick={() => setActiveView(view)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      activeView === view
                        ? "bg-[#576CBC] text-white"
                        : "text-[#35415f] hover:bg-[#eef1fa] dark:text-gray-300 dark:hover:bg-[#383838]"
                    }`}
                  >
                    {view}
                  </button>
                ))}
              </div>
              {activeView !== "Daily" && <AttendanceStatusLegend />}
            </div>

            <div className="grid shrink-0 grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
              <div className="col-span-2 flex h-9 min-w-0 items-center rounded-lg border border-[#edf0f7] bg-white px-2 dark:border-[#404040] dark:bg-[#292929] sm:col-span-1 sm:w-[270px]">
                <button
                  type="button"
                  aria-label="Previous period"
                  onClick={() => changeDate(-1)}
                  className="rounded p-1 text-[#40516f] hover:bg-[#f1f3f8] dark:text-gray-300 dark:hover:bg-[#3b3b3b]"
                >
                  <ChevronLeft size={17} />
                </button>
                <CalendarDays className="mx-1.5 text-[#52658a]" size={15} />
                <span className="min-w-0 flex-1 truncate text-center text-xs text-[#25314d] dark:text-gray-200">
                  {getRangeLabel(selectedDate)}
                </span>
                <button
                  type="button"
                  aria-label="Next period"
                  onClick={() => changeDate(1)}
                  className="rounded p-1 text-[#40516f] hover:bg-[#f1f3f8] dark:text-gray-300 dark:hover:bg-[#3b3b3b]"
                >
                  <ChevronRight size={17} />
                </button>
              </div>

              <div className="relative w-full sm:w-auto">
                <button
                  type="button"
                  aria-expanded={filtersOpen}
                  onClick={() => setFiltersOpen((open) => !open)}
                  className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#edf0f7] bg-white px-3 text-xs text-[#25314d] hover:bg-[#f8f9fc] dark:border-[#404040] dark:bg-[#292929] dark:text-gray-200 dark:hover:bg-[#333] sm:w-auto"
                >
                  <SlidersHorizontal size={14} />
                  Filter
                </button>
                {filtersOpen && (
                  <div className="absolute right-0 z-20 mt-2 w-52 rounded-lg border border-gray-100 bg-white p-3 shadow-lg dark:border-[#444] dark:bg-[#292929]">
                    <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-300" htmlFor="attendance-status-filter">
                      Attendance status
                    </label>
                    <select
                      id="attendance-status-filter"
                      value={selectedStatus}
                      onChange={(event) => {
                        setSelectedStatus(event.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-full rounded-md border border-gray-200 bg-white px-2 py-2 text-xs text-gray-700 outline-none focus:border-[#576CBC] dark:border-[#4a4a4a] dark:bg-[#202020] dark:text-gray-200"
                    >
                      <option>All statuses</option>
                      <option>Present</option>
                      <option>Absent</option>
                      <option>Late</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedStatus("All statuses");
                        setCurrentPage(1);
                        setFiltersOpen(false);
                      }}
                      className="mt-2 text-xs font-medium text-[#576CBC] hover:underline"
                    >
                      Clear filter
                    </button>
                  </div>
                )}
              </div>

              <div className="relative w-full sm:w-[150px]">
                <select
                  aria-label="Filter by subject"
                  value={selectedSubject}
                  onChange={(event) => {
                    setSelectedSubject(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-9 w-full appearance-none rounded-lg border border-[#edf0f7] bg-white py-2 pl-3 pr-8 text-xs text-[#25314d] outline-none hover:bg-[#f8f9fc] focus:border-[#576CBC] dark:border-[#404040] dark:bg-[#292929] dark:text-gray-200"
                >
                  <option>All Subjects</option>
                  {subjects.map((subject) => (
                    <option key={subject}>{subject}</option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  size={14}
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#52658a]"
                />
              </div>
            </div>
          </div>

          {activeView === "Weekly" ? (
            <WeeklyAttendance
              records={attendanceRecords}
              selectedDate={selectedDate}
              subjectFilter={selectedSubject}
              statusFilter={selectedStatus}
              onViewDetails={(recordId) => {
                const record = attendanceRecords.find((item) => item.id === recordId);
                if (record) {
                  setSelectedRecordView("Weekly");
                  setSelectedRecord(record);
                }
              }}
            />
          ) : activeView === "Monthly" ? (
            <MonthlyAttendance
              records={attendanceRecords}
              selectedDate={selectedDate}
              subjectFilter={selectedSubject}
              statusFilter={selectedStatus}
              onViewDetails={(recordId) => {
                const record = attendanceRecords.find((item) => item.id === recordId);
                if (record) {
                  setSelectedRecordView("Monthly");
                  setSelectedRecord(record);
                }
              }}
            />
          ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] border-collapse text-left text-xs">
              <thead>
                <tr className="h-11 bg-[#4D6992] text-white">
                  {[
                    "Teacher Name",
                    "Employment Type",
                    "Class Type",
                    "Subject",
                    "Check-In",
                    "Check-Out",
                    "Attendance Status",
                    "Action",
                  ].map((heading) => (
                    <th key={heading} className="whitespace-nowrap px-3 font-medium">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleRecords.map((record, index) => (
                  <tr
                    key={record.id}
                    className={`h-[46px] text-[#17213b] dark:text-gray-200 ${
                      index % 2 === 0
                        ? "bg-white dark:bg-[#222]"
                        : "bg-[#f7f7f7] dark:bg-[#292929]"
                    }`}
                  >
                    <td className="whitespace-nowrap px-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-medium ${
                            initialsColors[index % initialsColors.length]
                          }`}
                        >
                          {record.initials}
                        </span>
                        <span>{record.name}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3">{record.employmentType}</td>
                    <td
                      className={`whitespace-nowrap px-3 font-medium ${
                        record.classType === "Online" ? "text-[#536CBC]" : "text-[#00A846]"
                      }`}
                    >
                      {record.classType}
                    </td>
                    <td className="whitespace-nowrap px-3">{record.subject}</td>
                    <td className="whitespace-nowrap px-3">{record.checkIn}</td>
                    <td className="whitespace-nowrap px-3">{record.checkOut}</td>
                    <td className="whitespace-nowrap px-3">
                      <span
                        className={`inline-flex min-w-[65px] justify-center rounded-md px-2.5 py-1 text-[10px] font-medium ${
                          record.status === "Present"
                            ? "bg-[#eafaf0] text-[#23843d] dark:bg-[#173c25] dark:text-[#89d99d]"
                            : record.status === "Absent"
                              ? "bg-[#f9e8e8] text-[#df4242] dark:bg-[#462323] dark:text-[#f39a9a]"
                              : "bg-[#fff4e3] text-[#d98a00] dark:bg-[#45371f] dark:text-[#f3c36c]"
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>
                    <td className="relative px-3">
                      <button
                        type="button"
                        aria-label={`Actions for ${record.name}`}
                        aria-expanded={openActionId === record.id}
                        onClick={() =>
                          setOpenActionId((current) =>
                            current === record.id ? null : record.id,
                          )
                        }
                        className="rounded p-1 text-[#686d76] hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/10"
                      >
                        <MoreVertical size={17} />
                      </button>
                      {openActionId === record.id && (
                        <div className="absolute right-3 top-9 z-10 w-32 rounded-md border border-gray-100 bg-white py-1 shadow-lg dark:border-[#444] dark:bg-[#303030]">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedRecordView("Daily");
                              setSelectedRecord(record);
                              setOpenActionId(null);
                            }}
                            className="w-full px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-[#3a3a3a]"
                          >
                            View details
                          </button>
                          <button
                            type="button"
                            onClick={() => setOpenActionId(null)}
                            className="w-full border-t border-gray-100 px-3 py-2 text-left text-xs text-gray-500 hover:bg-gray-50 dark:border-[#444] dark:text-gray-300 dark:hover:bg-[#3a3a3a]"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan={8} className="bg-white px-4 py-10 text-center text-sm text-gray-500 dark:bg-[#222] dark:text-gray-400">
                      No attendance records match these filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          )}
        </section>
        {activeView === "Daily" && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
      </main>
      {selectedRecord && (
        selectedRecordView === "Weekly" ? (
          <WeeklyAttendanceDetails
            record={selectedRecord}
            selectedDate={selectedDate}
            onClose={() => setSelectedRecord(null)}
          />
        ) : selectedRecordView === "Monthly" ? (
          <MonthlyAttendanceDetails
            record={selectedRecord}
            selectedDate={selectedDate}
            onClose={() => setSelectedRecord(null)}
          />
        ) : (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedRecord(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="attendance-details-title"
            className="my-auto w-full max-w-3xl rounded-xl bg-white p-4 text-[#101b36] shadow-2xl dark:bg-[#202020] dark:text-gray-100 sm:p-6"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 id="attendance-details-title" className="text-base font-semibold">
                Teacher Attendance Details
              </h2>
              <button
                type="button"
                aria-label="Close attendance details"
                onClick={() => setSelectedRecord(null)}
                className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-[#383838] dark:hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <section className="rounded-lg border border-gray-200 p-3 dark:border-[#3c3c3c]">
              <h3 className="mb-3 text-sm font-medium">Student Information</h3>
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-base font-semibold text-blue-600">
                  {selectedRecord.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xl font-semibold">{selectedRecord.name}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
                    {selectedRecord.employmentType} · {selectedRecord.classType} · {selectedRecord.subject}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    selectedRecord.status === "Present"
                      ? "bg-[#d9f3df] text-[#318345]"
                      : selectedRecord.status === "Absent"
                        ? "bg-[#f9e8e8] text-[#d63f3f]"
                        : "bg-[#fff1d8] text-[#b87900]"
                  }`}
                >
                  {selectedRecord.status}
                </span>
              </div>
            </section>

            <section className="mt-3 rounded-lg border border-gray-200 p-3 dark:border-[#3c3c3c]">
              <h3 className="mb-3 text-sm font-medium">Attendance Information</h3>
              <div className="grid grid-cols-1 gap-x-6 gap-y-3 text-xs sm:grid-cols-3">
                <DetailField
                  label="Attendance Date"
                  value={new Intl.DateTimeFormat("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  }).format(selectedDate)}
                />
                <DetailField
                  label="Day"
                  value={new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(selectedDate)}
                />
                <DetailField label="Attendance Status" value={selectedRecord.status} />
                <DetailField label="Shift Timing" value="09:00 AM – 05:00 PM" />
                <DetailField label="Login Time" value={formatAttendanceTime(selectedRecord.checkIn)} />
                <DetailField label="Logout Time" value={formatAttendanceTime(selectedRecord.checkOut)} />
              </div>
            </section>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <section className="rounded-lg border border-gray-200 p-3 dark:border-[#3c3c3c]">
                <h3 className="mb-3 text-sm font-medium">Working Hours Summary</h3>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <DetailField
                    label="Total Duration"
                    value={formatDuration(
                      getDurationMinutes(selectedRecord.checkIn, selectedRecord.checkOut),
                    )}
                  />
                  <DetailField label="Expected Hours" value="08h 00m" />
                </div>
              </section>
              <section className="rounded-lg border border-gray-200 p-3 dark:border-[#3c3c3c]">
                <h3 className="mb-3 text-sm font-medium">Attendance Performance</h3>
                <div className="mb-1 flex items-center justify-between text-xs text-slate-600 dark:text-gray-300">
                  <span>
                    {new Intl.DateTimeFormat("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    }).format(selectedDate)}
                  </span>
                  <span className="font-semibold text-green-700 dark:text-green-400">
                    {selectedRecord.status === "Absent"
                      ? 0
                      : Math.min(
                          100,
                          Math.round(
                            (getDurationMinutes(selectedRecord.checkIn, selectedRecord.checkOut) /
                              480) *
                              100,
                          ),
                        )}
                    %
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Attendance performance"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={
                    selectedRecord.status === "Absent"
                      ? 0
                      : Math.min(
                          100,
                          Math.round(
                            (getDurationMinutes(selectedRecord.checkIn, selectedRecord.checkOut) /
                              480) *
                              100,
                          ),
                        )
                  }
                  className="h-1.5 overflow-hidden rounded-full bg-gray-200 dark:bg-[#424242]"
                >
                  <div
                    className="h-full rounded-full bg-green-600"
                    style={{
                      width: `${
                        selectedRecord.status === "Absent"
                          ? 0
                          : Math.min(
                              100,
                              Math.round(
                                (getDurationMinutes(selectedRecord.checkIn, selectedRecord.checkOut) /
                                  480) *
                                  100,
                              ),
                            )
                      }%`,
                    }}
                  />
                </div>
                <p className="mt-1 text-right text-[10px] text-gray-500">Target: 8 Hours</p>
              </section>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:border-[#555] dark:text-gray-200 dark:hover:bg-[#333]"
              >
                Cancel
              </button>
            </div>
          </section>
        </div>
        )
      )}
    </BaseLayout3>
  );
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="mb-1 text-slate-500 dark:text-gray-400">{label}</p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  );
}
