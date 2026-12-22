"use client";

import { useEffect, useMemo, useState } from "react";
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
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";
import MonthlyAttendance from "./MonthlyAttendance";
import type { MonthlyAttendanceSummary } from "./MonthlyAttendance";
import MonthlyAttendanceDetails from "./MonthlyAttendanceDetails";
import WeeklyAttendance, { AttendanceStatusLegend } from "./WeeklyAttendance";
import type { DailyMark, WeeklyAttendanceSummary } from "./WeeklyAttendance";
import type { MonthlyMark } from "./MonthlyAttendance";
import WeeklyAttendanceDetails from "./WeeklyAttendanceDetails";

type AttendanceView = "Daily" | "Weekly" | "Monthly";
type AttendanceStatus = "Present" | "Absent" | "Late" | "Not checked in";

type AttendanceEntry = {
  attendanceDate: string;
  userId?: string;
  employmentDetails?: EmploymentDetails;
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
  teacherName?: string;
  timeZone?: string;
};

type EmploymentDetails = {
  employmentType?: string;
  availableWorkingDays?: string[];
  teachingMode?: string[];
  position?: string;
  preferedWorkingHours?: string;
};

type AttendanceApiData = Omit<AttendanceEntry, "attendanceDate"> & {
  attendanceDate?: string;
  startDate?: string;
  endDate?: string;
  records?: AttendanceEntry[];
};

type AttendancePeriodData = AttendanceApiData & {
  period?: string;
  startDate: string;
  endDate: string;
  records?: AttendanceEntry[];
  summary?: MonthlyAttendanceSummary;
};

type AttendanceStatusData = Pick<
  AttendanceEntry,
  "attendanceStatus" | "attendanceCategory" | "checkInTime" | "checkInTimeLocal" | "sessions"
>;

type AttendanceRecord = {
  id: number;
  name: string;
  initials: string;
  employmentType: string;
  classType: "Online" | "Offline";
  position: string;
  checkIn: string;
  checkOut: string;
  status: AttendanceStatus;
  weeklyMarks: DailyMark[];
  weeklyAttendanceRecords: AttendanceEntry[];
  weeklySummary?: WeeklyAttendanceSummary;
  monthlyMarks: MonthlyMark[];
  monthlyAttendanceRecords: AttendanceEntry[];
  monthlySummary?: MonthlyAttendanceSummary;
  preferredWorkingHours: string;
};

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

function dateKeyInTimeZone(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function getPeriodLabel(date: Date, view: AttendanceView) {
  if (view === "Monthly") {
    return new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(date);
  }
  if (view === "Weekly") {
    const start = new Date(date);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    const dayMonth = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short" });
    const year = new Intl.DateTimeFormat("en-GB", { year: "numeric" });
    return `${dayMonth.format(start)} – ${dayMonth.format(end)} ${year.format(end)}`;
  }
  return getRangeLabel(date);
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getPeriodStart(date: Date, view: AttendanceView) {
  const start = new Date(date);
  if (view === "Weekly") {
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  } else if (view === "Monthly") {
    start.setDate(1);
  }
  start.setHours(0, 0, 0, 0);
  return start;
}

function isCurrentOrFuturePeriod(date: Date, view: AttendanceView) {
  return dateKey(getPeriodStart(date, view)) >= dateKey(getPeriodStart(new Date(), view));
}

function isFuturePeriod(date: Date, view: AttendanceView) {
  return dateKey(getPeriodStart(date, view)) > dateKey(getPeriodStart(new Date(), view));
}

function parseDate(date: string | undefined) {
  if (!date) return null;
  const [year, month, day] = date.slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function formatApiTime(utcTime?: string | null, localTime?: string | null) {
  if (!utcTime && !localTime) return "—";
  const value = localTime || utcTime!;
  const timePart = localTime
    ? localTime.match(/\b(\d{1,2}):(\d{2})(?::\d{2})?\b/)?.slice(1, 3)
    : null;
  const parsed = timePart
    ? timePart.map(Number)
    : (() => {
        const time = new Date(value);
        return Number.isNaN(time.getTime())
          ? null
          : [time.getHours(), time.getMinutes()];
      })();
  if (!parsed) return "—";
  const [hours, minutes] = parsed;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function getAttendanceMark(entry?: AttendanceStatusData): DailyMark {
  if (!entry) return "Pending";
  const status = entry.attendanceStatus?.toLowerCase() ?? "";
  if (status.includes("late")) return "L";
  if (entry.attendanceCategory?.toLowerCase().includes("half")) return "H";
  if (status.includes("absent")) return "A";
  if (
    entry.checkInTime ||
    entry.checkInTimeLocal ||
    entry.sessions?.some((session) => session.checkInTime || session.checkInTimeLocal) ||
    status.includes("present") ||
    status.includes("checked out")
  ) {
    return "P";
  }
  return "Pending";
}

function markForDate(
  date: Date,
  entriesByDate: Map<string, AttendanceEntry>,
  availableWorkingDays: string[],
  today: string,
): DailyMark {
  const entry = entriesByDate.get(dateKey(date));
  if (entry) return getAttendanceMark(entry);

  const isScheduledWorkday = availableWorkingDays.length
    ? availableWorkingDays.some(
        (day) => day.toLowerCase() === new Intl.DateTimeFormat("en-US", { weekday: "long" }).format(date).toLowerCase(),
      )
    : date.getDay() !== 0;
  if (!isScheduledWorkday) return "Off";
  return dateKey(date) < today ? "A" : "Pending";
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
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedPosition, setSelectedPosition] = useState("All Positions");
  const [selectedStatus, setSelectedStatus] = useState("All statuses");
  const [selectedTeacherName, setSelectedTeacherName] = useState("");
  const [selectedEmploymentType, setSelectedEmploymentType] = useState("All employment types");
  const [selectedClassType, setSelectedClassType] = useState("All class types");
  const [draftTeacherName, setDraftTeacherName] = useState("");
  const [draftEmploymentType, setDraftEmploymentType] = useState("All employment types");
  const [draftClassType, setDraftClassType] = useState("All class types");
  const [draftStatus, setDraftStatus] = useState("All statuses");
  const [currentPage, setCurrentPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openActionId, setOpenActionId] = useState<number | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);
  const [selectedRecordView, setSelectedRecordView] = useState<AttendanceView>("Daily");
  const [attendanceData, setAttendanceData] = useState<
    AttendanceApiData | AttendanceEntry[] | AttendancePeriodData[] | null
  >(null);
  const [attendanceLoading, setAttendanceLoading] = useState(true);
  const [attendanceError, setAttendanceError] = useState("");
  const [fallbackTeacherName, setFallbackTeacherName] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const period = activeView.toLowerCase();

    async function fetchAttendance() {
      setAttendanceLoading(true);
      setAttendanceError("");
      setAttendanceData(null);

      try {
        const token = window.localStorage.getItem("SupervisorAuthToken");
        if (!token) {
          throw new Error("Your session has expired. Please sign in again.");
        }

        setFallbackTeacherName(
          window.localStorage.getItem("SupervisorPortalName") ||
            window.localStorage.getItem("SupervisorUserName") ||
            "",
        );

        const response = await fetch(
          `${AppApiEndpoints.API_END_POINT.replace(/\/$/, "")}/teacher-attendance/today?period=${period}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          },
        );
        const result = await response.json();
        if (!response.ok || result?.success !== true || !result?.data) {
          throw new Error(result?.message || "Unable to load teacher attendance.");
        }

        const data = result.data as
          | AttendanceApiData
          | AttendanceEntry[]
          | AttendancePeriodData[];
        setAttendanceData(data);
        const responseDate = parseDate(
          Array.isArray(data)
            ? activeView === "Daily"
              ? (data as AttendanceEntry[])[0]?.attendanceDate
              : (data as AttendancePeriodData[])[0]?.startDate
            : data.attendanceDate || data.startDate,
        );
        if (responseDate) setSelectedDate(responseDate);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setAttendanceError(
          error instanceof Error ? error.message : "Unable to load teacher attendance.",
        );
      } finally {
        if (!controller.signal.aborted) setAttendanceLoading(false);
      }
    }

    void fetchAttendance();
    return () => controller.abort();
  }, [activeView]);

  const pageSize = 10;
  const attendanceRecords = useMemo<AttendanceRecord[]>(() => {
    if (!attendanceData) return [];

    const createRecord = (
      entry: AttendanceApiData | AttendanceEntry | AttendancePeriodData,
      index: number,
      records: AttendanceEntry[],
    ): AttendanceRecord => {
      const teacherNameFromApi =
        entry.teacherName || records.find((record) => record.teacherName)?.teacherName;
      const teacherName =
        teacherNameFromApi ||
        (activeView === "Daily" ? fallbackTeacherName : `Teacher ${index + 1}`) ||
        "Teacher";
      const initials = teacherName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("");
      const employmentDetails = entry.employmentDetails || records[0]?.employmentDetails;
      const employmentType = employmentDetails?.employmentType
        ?.replace(/[-_]/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase()) || "—";
      const entriesByDate = new Map(records.map((record) => [record.attendanceDate, record]));
      if (entry.attendanceDate && !entriesByDate.has(entry.attendanceDate)) {
        entriesByDate.set(entry.attendanceDate, {
          ...entry,
          attendanceDate: entry.attendanceDate,
        });
      }
      const availableWorkingDays = employmentDetails?.availableWorkingDays ?? [];
      const timeZone = entry.timeZone || records[0]?.timeZone;
      const today = timeZone
        ? dateKeyInTimeZone(new Date(), timeZone)
        : dateKey(new Date());
      const weeklyMarks = Array.from({ length: 7 }, (_, dayIndex) => {
        const date = new Date(selectedDate);
        date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + dayIndex);
        return markForDate(date, entriesByDate, availableWorkingDays, today);
      });
      const daysInMonth = new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth() + 1,
        0,
      ).getDate();
      const monthlyMarks = Array.from({ length: daysInMonth }, (_, dayIndex) => {
        const date = new Date(
          selectedDate.getFullYear(),
          selectedDate.getMonth(),
          dayIndex + 1,
        );
        return markForDate(date, entriesByDate, availableWorkingDays, today);
      });
      const selectedEntry =
        entriesByDate.get(dateKey(selectedDate)) ||
        (activeView === "Daily" ? entry : undefined);
      const status = getAttendanceMark(selectedEntry);
      const classMode = employmentDetails?.teachingMode?.[0] ?? "";
      const sessions = selectedEntry?.sessions ?? [];
      const lastSession = sessions[sessions.length - 1];

      return {
        id: index + 1,
        name: teacherName,
        initials: initials || "T",
        employmentType,
        classType: classMode.toLowerCase().includes("online") ? "Online" : "Offline",
        position: employmentDetails?.position || "—",
        checkIn: formatApiTime(
          selectedEntry?.checkInTime || sessions[0]?.checkInTime,
          selectedEntry?.checkInTimeLocal || sessions[0]?.checkInTimeLocal,
        ),
        checkOut: formatApiTime(
          selectedEntry?.checkOutTime || lastSession?.checkOutTime,
          selectedEntry?.checkOutTimeLocal || lastSession?.checkOutTimeLocal,
        ),
        status:
          status === "P"
            ? "Present"
            : status === "A"
              ? "Absent"
              : status === "L"
                ? "Late"
                : "Not checked in",
        weeklyMarks,
        weeklyAttendanceRecords: records,
        weeklySummary: "summary" in entry ? entry.summary : undefined,
        preferredWorkingHours: employmentDetails?.preferedWorkingHours || "—",
        monthlyMarks,
        monthlyAttendanceRecords: records,
        monthlySummary: "summary" in entry ? entry.summary : undefined,
      };
    };

    if (Array.isArray(attendanceData)) {
      if (activeView === "Daily") {
        return (attendanceData as AttendanceEntry[]).map((entry, index) =>
          createRecord(entry, index, [entry]),
        );
      }

      const periods = attendanceData as AttendancePeriodData[];
      const visiblePeriods = activeView === "Weekly" || activeView === "Monthly"
        ? periods.filter((period) => (period.records?.length ?? 0) > 0)
        : periods;
      return visiblePeriods.map((period, index) =>
        createRecord(period, index, period.records ?? []),
      );
    }

    const records = attendanceData.records ??
      (attendanceData.attendanceDate
        ? [{
            ...attendanceData,
            attendanceDate: attendanceData.attendanceDate,
          }]
        : []);
    return [createRecord(attendanceData, 0, records)];
  }, [activeView, attendanceData, fallbackTeacherName, selectedDate]);
  const positions = useMemo(
    () => Array.from(new Set(attendanceRecords.map((record) => record.position))),
    [attendanceRecords],
  );
  const employmentTypes = useMemo(
    () => Array.from(new Set(attendanceRecords.map((record) => record.employmentType).filter((type) => type !== "—"))),
    [attendanceRecords],
  );
  const classTypes = useMemo(
    () => Array.from(new Set(attendanceRecords.map((record) => record.classType))),
    [attendanceRecords],
  );
  const attendanceFilteredRecords = attendanceRecords.filter(
    (record) =>
      (!selectedTeacherName || record.name.toLowerCase().includes(selectedTeacherName.trim().toLowerCase())) &&
      (selectedEmploymentType === "All employment types" || record.employmentType === selectedEmploymentType) &&
      (selectedClassType === "All class types" || record.classType === selectedClassType),
  );
  const filteredRecords = attendanceFilteredRecords.filter(
    (record) =>
      (selectedPosition === "All Positions" || record.position === selectedPosition) &&
      (activeView !== "Daily" || selectedStatus === "All statuses" || record.status === selectedStatus),
  );
  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const visibleRecords = filteredRecords.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [
    activeView,
    attendanceData,
    selectedPosition,
    selectedStatus,
    selectedTeacherName,
    selectedEmploymentType,
    selectedClassType,
  ]);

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
      if (direction > 0 && isFuturePeriod(nextDate, activeView)) return currentDate;
      return nextDate;
    });
  };

  return (
    <BaseLayout3>
      <SupervisorHeader currentSection="Attendance" />
      <main className="min-h-screen bg-[#E7EAF6] pt-2 dark:bg-[#252525]">
        <section className="rounded-xl border-[10px] border-[#F2F3FA] bg-[#F2F3FA] dark:border-[#343434] dark:bg-[#1d1d1d] sm:p-0.5">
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
                  {getPeriodLabel(selectedDate, activeView)}
                </span>
                <button
                  type="button"
                  aria-label="Next period"
                  disabled={isCurrentOrFuturePeriod(selectedDate, activeView)}
                  onClick={() => changeDate(1)}
                  className="rounded p-1 text-[#40516f] hover:bg-[#f1f3f8] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent dark:text-gray-300 dark:hover:bg-[#3b3b3b] dark:disabled:hover:bg-transparent"
                >
                  <ChevronRight size={17} />
                </button>
              </div>

              <div className="relative w-full sm:w-auto">
                <button
                  type="button"
                  aria-expanded={filtersOpen}
                  onClick={() => {
                    if (!filtersOpen) {
                      setDraftTeacherName(selectedTeacherName);
                      setDraftEmploymentType(selectedEmploymentType);
                      setDraftClassType(selectedClassType);
                      setDraftStatus(selectedStatus);
                    }
                    setFiltersOpen((open) => !open);
                  }}
                  className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-[#edf0f7] bg-white px-3 text-xs text-[#25314d] hover:bg-[#f8f9fc] dark:border-[#404040] dark:bg-[#292929] dark:text-gray-200 dark:hover:bg-[#333] sm:w-auto"
                >
                  <SlidersHorizontal size={14} />
                  Filter
                </button>
                {filtersOpen && (
                  <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/20 p-4">
                    <section
                      aria-labelledby="attendance-filter-title"
                      aria-modal="true"
                      className="w-full max-w-[350px] rounded-lg bg-white p-2 shadow-xl"
                      role="dialog"
                    >
                      <div className="rounded-lg bg-white p-3 dark:bg-[#292929]">
                        <h2 id="attendance-filter-title" className="mb-3 text-base font-semibold text-[#17213b] dark:text-gray-100">
                          Filter
                        </h2>
                        <div className="space-y-3 rounded-xl border border-[#dce1ea] p-3 dark:border-[#444]">
                          <div>
                            <label className="mb-1 block text-sm font-medium text-[#17213b] dark:text-gray-200" htmlFor="attendance-teacher-filter">
                              Teacher Name
                            </label>
                            <input
                              id="attendance-teacher-filter"
                              type="text"
                              value={draftTeacherName}
                              onChange={(event) => setDraftTeacherName(event.target.value)}
                              placeholder="Enter teacher name"
                              className="h-7 w-full rounded border border-[#dce1ea] bg-white px-2 text-[11px] text-[#52607d] outline-none focus:border-[#576CBC] dark:border-[#4a4a4a] dark:bg-[#202020] dark:text-gray-200"
                            />
                          </div>
                          <div>
                            <label className="mb-1 block text-sm font-medium text-[#17213b] dark:text-gray-200" htmlFor="attendance-employment-filter">
                              Employment Type
                            </label>
                            <select
                              id="attendance-employment-filter"
                              value={draftEmploymentType}
                              onChange={(event) => setDraftEmploymentType(event.target.value)}
                              className="h-7 w-full rounded border border-[#dce1ea] bg-white px-2 text-[11px] text-[#52607d] outline-none focus:border-[#576CBC] dark:border-[#4a4a4a] dark:bg-[#202020] dark:text-gray-200"
                            >
                              <option>All employment types</option>
                              {employmentTypes.map((type) => <option key={type}>{type}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="mb-1 block text-sm font-medium text-[#17213b] dark:text-gray-200" htmlFor="attendance-class-filter">
                              Class Type
                            </label>
                            <select
                              id="attendance-class-filter"
                              value={draftClassType}
                              onChange={(event) => setDraftClassType(event.target.value)}
                              className="h-7 w-full rounded border border-[#dce1ea] bg-white px-2 text-[11px] text-[#52607d] outline-none focus:border-[#576CBC] dark:border-[#4a4a4a] dark:bg-[#202020] dark:text-gray-200"
                            >
                              <option>All class types</option>
                              {classTypes.map((type) => <option key={type}>{type}</option>)}
                            </select>
                          </div>
                          {activeView === "Daily" && (
                            <div>
                              <label className="mb-1 block text-sm font-medium text-[#17213b] dark:text-gray-200" htmlFor="attendance-status-filter">
                                Status
                              </label>
                              <select
                                id="attendance-status-filter"
                                value={draftStatus}
                                onChange={(event) => setDraftStatus(event.target.value)}
                                className="h-7 w-full rounded border border-[#dce1ea] bg-white px-2 text-[11px] text-[#52607d] outline-none focus:border-[#576CBC] dark:border-[#4a4a4a] dark:bg-[#202020] dark:text-gray-200"
                              >
                                <option>All statuses</option>
                                <option>Present</option>
                                <option>Absent</option>
                                <option>Late</option>
                                <option>Not checked in</option>
                              </select>
                            </div>
                          )}
                        </div>
                        <div className="mt-3 flex justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setDraftTeacherName("");
                              setDraftEmploymentType("All employment types");
                              setDraftClassType("All class types");
                              setDraftStatus("All statuses");
                              setSelectedTeacherName("");
                              setSelectedEmploymentType("All employment types");
                              setSelectedClassType("All class types");
                              setSelectedStatus("All statuses");
                              setSelectedPosition("All Positions");
                              setCurrentPage(1);
                              setFiltersOpen(false);
                            }}
                            className="h-8 min-w-[86px] rounded-md border border-[#576CBC] bg-[#f0f2fa] px-4 text-[11px] font-semibold text-[#576CBC] hover:bg-[#e6e9f5] dark:bg-[#292929] dark:hover:bg-[#333]"
                          >
                            Reset
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTeacherName(draftTeacherName.trim());
                              setSelectedEmploymentType(draftEmploymentType);
                              setSelectedClassType(draftClassType);
                              setSelectedStatus(draftStatus);
                              setCurrentPage(1);
                              setFiltersOpen(false);
                            }}
                            className="h-8 min-w-[100px] rounded-md bg-[#576CBC] px-4 text-[11px] font-semibold text-white hover:bg-[#495da9]"
                          >
                            Submit
                          </button>
                        </div>
                      </div>
                    </section>
                  </div>
                )}
              </div>

              <div className="relative w-full sm:w-[150px]">
                <select
                  aria-label="Filter by position"
                  value={selectedPosition}
                  onChange={(event) => {
                    setSelectedPosition(event.target.value);
                    setCurrentPage(1);
                  }}
                  className="h-9 w-full appearance-none rounded-lg border border-[#edf0f7] bg-white py-2 pl-3 pr-8 text-xs text-[#25314d] outline-none hover:bg-[#f8f9fc] focus:border-[#576CBC] dark:border-[#404040] dark:bg-[#292929] dark:text-gray-200"
                >
                  <option>All Positions</option>
                  {positions.map((position) => (
                    <option key={position}>{position}</option>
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

          {attendanceLoading ? (
            <div
              role="status"
              aria-live="polite"
              aria-busy="true"
              className="overflow-hidden rounded-lg border border-[#e5e9f2] bg-white dark:border-[#3c3c3c] dark:bg-[#222]"
            >
              <div className="flex items-center gap-3 border-b border-[#edf0f7] px-4 py-3 dark:border-[#3c3c3c]">
                <span className="h-5 w-5 animate-spin rounded-full border-[3px] border-[#576CBC]/20 border-t-[#576CBC]" />
                <div>
                  <p className="text-sm font-medium text-[#25314d] dark:text-gray-200">
                    Loading {activeView.toLowerCase()} attendance
                  </p>
                </div>
              </div>
              <div aria-hidden="true" className="animate-pulse">
                <div className="h-10 bg-[#4D6992]/10 dark:bg-white/5" />
                {[0, 1, 2].map((row) => (
                  <div
                    key={row}
                    className="grid grid-cols-4 items-center gap-4 border-t border-[#edf0f7] px-4 py-4 dark:border-[#3c3c3c] sm:grid-cols-6 lg:grid-cols-8"
                  >
                    <span className="h-3 w-24 rounded bg-[#e6eaf2] dark:bg-[#3b3b3b]" />
                    <span className="h-3 w-16 rounded bg-[#eef1f6] dark:bg-[#343434]" />
                    <span className="h-3 w-12 rounded bg-[#eef1f6] dark:bg-[#343434]" />
                    <span className="h-6 w-8 rounded bg-[#eef1f6] dark:bg-[#343434]" />
                    <span className="hidden h-6 w-8 rounded bg-[#eef1f6] dark:bg-[#343434] sm:block" />
                    <span className="hidden h-6 w-8 rounded bg-[#eef1f6] dark:bg-[#343434] sm:block" />
                    <span className="hidden h-3 w-16 rounded bg-[#eef1f6] dark:bg-[#343434] lg:block" />
                    <span className="hidden h-6 w-8 rounded bg-[#eef1f6] dark:bg-[#343434] lg:block" />
                  </div>
                ))}
              </div>
            </div>
          ) : attendanceError ? (
            <p role="alert" className="rounded-lg bg-white px-4 py-10 text-center text-sm text-red-600 dark:bg-[#222] dark:text-red-400">
              {attendanceError}
            </p>
          ) : activeView === "Weekly" ? (
            <WeeklyAttendance
              records={attendanceFilteredRecords}
              selectedDate={selectedDate}
              positionFilter={selectedPosition}
              statusFilter="All statuses"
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
              records={attendanceFilteredRecords}
              selectedDate={selectedDate}
              positionFilter={selectedPosition}
              statusFilter="All statuses"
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
                    "Position",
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
                    className={`h-[50px] text-[#17213b] dark:text-gray-200 ${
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
                    <td className="whitespace-nowrap px-3">{record.position}</td>
                    <td className="whitespace-nowrap px-3">{record.checkIn}</td>
                    <td className="whitespace-nowrap px-3">{record.checkOut}</td>
                    <td className="whitespace-nowrap px-3">
                      <span
                        className={`inline-flex min-w-[65px] justify-center rounded-md px-2.5 py-1 text-[10px] font-medium ${
                          record.status === "Present"
                            ? "bg-[#eafaf0] text-[#23843d] dark:bg-[#173c25] dark:text-[#89d99d]"
                            : record.status === "Absent"
                              ? "bg-[#f9e8e8] text-[#df4242] dark:bg-[#462323] dark:text-[#f39a9a]"
                              : record.status === "Late"
                                ? "bg-[#fff4e3] text-[#d98a00] dark:bg-[#45371f] dark:text-[#f3c36c]"
                                : "bg-[#f1f3f5] text-[#687386] dark:bg-[#30343a] dark:text-gray-300"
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
        {activeView === "Daily" && !attendanceLoading && !attendanceError && (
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
                className="rounded-full p-1 text-white bg-[#ACACAC] hover:bg-gray-200 hover:text-gray-700 dark:hover:bg-[#383838] dark:hover:text-white"
              >
                <X size={12} />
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
                    {selectedRecord.employmentType} · {selectedRecord.classType} · {selectedRecord.position}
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
