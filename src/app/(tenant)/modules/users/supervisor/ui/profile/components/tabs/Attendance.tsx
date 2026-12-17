"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  MoreVertical,
  Search,
  X,
} from "lucide-react";

import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";

type AttendanceRecord = {
  id: string;
  date: string;
  checkIn: string;
  checkOut: string;
  status: string;
  detailDate: string;
  day: string;
  workingMinutes: number;
};

type AttendanceSession = {
  checkInTime?: string | null;
  checkInTimeLocal?: string | null;
  checkOutTime?: string | null;
  checkOutTimeLocal?: string | null;
  workingMinutes?: number;
};

type AttendanceHistoryItem = {
  _id?: string;
  createdAt?: string;
  attendanceDate?: string;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  attendanceStatus?: string | null;
  sessions?: AttendanceSession[];
};

type AttendanceHistoryResponse = {
  success: boolean;
  message?: string;
  data: AttendanceHistoryItem[];
};

const pageSize = 10;

function formatAttendanceDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDetailDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatAttendanceDay(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", { weekday: "long" });
}

function formatAttendanceTime(value?: string | null) {
  if (!value) return "—";
  const timeOnly = value.trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i);

  if (timeOnly) {
    let hours = Number(timeOnly[1]);
    const minutes = timeOnly[2];
    const meridiem = timeOnly[3]?.toUpperCase();
    if (meridiem) {
      hours = hours % 12 + (meridiem === "PM" ? 12 : 0);
    }
    return `${String(hours % 12 || 12).padStart(2, "0")}:${minutes} ${hours >= 12 ? "PM" : "AM"}`;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getMinutesFromTime(value: string) {
  const time = value.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!time) return null;

  let hours = Number(time[1]) % 12;
  if (time[3].toUpperCase() === "PM") hours += 12;
  return hours * 60 + Number(time[2]);
}

function getWorkingMinutes(
  sessions: AttendanceSession[] | undefined,
  checkIn: string,
  checkOut: string,
) {
  const sessionMinutes =
    sessions?.reduce((total, session) => total + (session.workingMinutes || 0), 0) || 0;
  if (sessionMinutes > 0) return sessionMinutes;

  const start = getMinutesFromTime(checkIn);
  const end = getMinutesFromTime(checkOut);
  if (start === null || end === null) return 0;
  return end >= start ? end - start : end + 24 * 60 - start;
}

function formatDuration(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}h ${String(minutes % 60).padStart(2, "0")}m`;
}

function formatAttendanceStatus(value?: string | null) {
  if (!value?.trim()) return "Unknown";
  return value
    .trim()
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getAttendanceStatusClass(status: string) {
  const normalizedStatus = status.toLowerCase();
  if (normalizedStatus.includes("late")) {
    return "bg-[#fef3c7] text-[#b45309] dark:bg-yellow-500/10 dark:text-yellow-400";
  }
  if (
    normalizedStatus.includes("present") ||
    normalizedStatus.includes("checked out")
  ) {
    return "bg-[#e8fbf1] text-[#218838] dark:bg-green-500/10 dark:text-green-400";
  }
  if (normalizedStatus.includes("absent")) {
    return "bg-[#fce9e9] text-[#ef2929] dark:bg-red-500/10 dark:text-red-400";
  }
  return "bg-[#e9eaec] text-[#626870] dark:bg-gray-500/20 dark:text-gray-300";
}

function mapAttendanceRecord(
  record: AttendanceHistoryItem,
  index: number,
): AttendanceRecord {
  const firstSession = record.sessions?.[0];
  const lastSession = record.sessions?.[record.sessions.length - 1];
  const checkInValue =
    firstSession?.checkInTimeLocal ||
    record.checkInTime ||
    firstSession?.checkInTime;
  const checkOutValue =
    lastSession?.checkOutTimeLocal ||
    record.checkOutTime ||
    lastSession?.checkOutTime;
  const checkIn = formatAttendanceTime(checkInValue);
  const checkOut = formatAttendanceTime(checkOutValue);
  const dateValue = record.attendanceDate || record.createdAt;
  const id = record._id || `${dateValue || "attendance"}-${index}`;

  return {
    id,
    date: formatAttendanceDate(dateValue),
    detailDate: formatDetailDate(dateValue),
    day: formatAttendanceDay(dateValue),
    checkIn,
    checkOut,
    status: formatAttendanceStatus(record.attendanceStatus),
    workingMinutes: getWorkingMinutes(record.sessions, checkIn, checkOut),
  };
}

const Attendance = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [openActionId, setOpenActionId] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);
  const [history, setHistory] = useState<AttendanceHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [supervisorName, setSupervisorName] = useState("Supervisor");
  const actionMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const storedName =
      window.localStorage.getItem("SupervisorPortalName") ||
      window.localStorage.getItem("SupervisorUserName");
    if (storedName) setSupervisorName(storedName);

    const loadAttendanceHistory = async () => {
      setIsLoading(true);
      setError("");

      try {
        const token = window.localStorage.getItem("SupervisorAuthToken");
        if (!token) {
          throw new Error("Your session has expired. Please sign in again.");
        }

        const baseUrl = AppApiEndpoints.API_END_POINT.replace(/\/$/, "");
        const response = await fetch(
          `${baseUrl}${AppApiEndpoints.SUPERVISOR_ATTENDANCE.GET_MY_HISTORY}`,
          {
            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          },
        );
        const result = (await response.json()) as Partial<AttendanceHistoryResponse>;

        if (!response.ok || result.success !== true || !Array.isArray(result.data)) {
          throw new Error(
            result.message || "Unable to load supervisor attendance history.",
          );
        }

        setHistory(result.data);
      } catch (requestError) {
        if (requestError instanceof Error && requestError.name === "AbortError") {
          return;
        }
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load supervisor attendance history.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void loadAttendanceHistory();
    return () => controller.abort();
  }, [reloadKey]);

  const attendanceRecords = useMemo<AttendanceRecord[]>(
    () => history.map(mapAttendanceRecord),
    [history],
  );

  const summaryCards = useMemo(() => {
    const presentDays = attendanceRecords.filter((record) => {
      const status = record.status.toLowerCase();
      return (
        status.includes("present") ||
        status.includes("late") ||
        status.includes("checked out") ||
        (record.checkIn !== "—" && !status.includes("absent"))
      );
    }).length;
    const absentDays = attendanceRecords.filter((record) =>
      record.status.toLowerCase().includes("absent"),
    ).length;
    const workingDays = attendanceRecords.filter((record) => {
      const status = record.status.toLowerCase();
      return !status.includes("off") && !status.includes("holiday");
    }).length;
    const attendancePercentage = workingDays
      ? Math.round((presentDays / workingDays) * 100)
      : 0;

    return [
      { label: "Working Days", value: String(workingDays), color: "text-[#d97706]" },
      { label: "Present Days", value: String(presentDays), color: "text-[#218838]" },
      { label: "Absent Days", value: String(absentDays), color: "text-[#ef2929]" },
      { label: "Attendance %", value: `${attendancePercentage} %`, color: "text-[#173bba]" },
    ];
  }, [attendanceRecords]);

  const availableStatuses = useMemo(
    () => Array.from(new Set(attendanceRecords.map((record) => record.status))),
    [attendanceRecords],
  );

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    return attendanceRecords.filter((record) => {
      const matchesSearch =
        !query ||
        [record.date, record.checkIn, record.checkOut, record.status].some(
          (value) => value.toLowerCase().includes(query),
        );
      const matchesStatus =
        statusFilter === "All" || record.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [attendanceRecords, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const pageRecords = filteredRecords.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const lastItem = Math.min(currentPage * pageSize, filteredRecords.length);

  useEffect(() => {
    setCurrentPage(1);
  }, [attendanceRecords, search, statusFilter]);

  useEffect(() => {
    if (openActionId === null) {
      return;
    }

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !actionMenuRef.current?.contains(event.target)
      ) {
        setOpenActionId(null);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenActionId(null);
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openActionId]);

  useEffect(() => {
    if (!selectedRecord) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedRecord(null);
      }
    };

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [selectedRecord]);

  const setPage = (page: number) => {
    setCurrentPage(Math.min(Math.max(1, page), totalPages));
  };

  const performancePercent = selectedRecord
    ? Math.min(100, Math.round((selectedRecord.workingMinutes / (8 * 60)) * 100))
    : 0;
  const supervisorInitials =
    supervisorName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "S";

  return (
    <div className="space-y-3">


      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <section
            key={card.label}
            className="rounded-lg bg-white px-3 py-2.5 dark:bg-[#30343f]"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] text-[#475467] dark:text-gray-300">
                {card.label}
              </p>
              <p className="text-[10px] text-[#667085] dark:text-gray-400">
                Attendance history
              </p>
            </div>
            <p className={`mt-1 text-[19px] font-semibold leading-6 ${card.color}`}>
              {card.value}
            </p>
          </section>
        ))}
      </div>

      <section className="rounded-lg bg-white p-2 dark:bg-[#30343f]">
        <div className="flex min-w-0 items-center rounded-md border border-[#e5e7eb] bg-white dark:border-[#4a4f5a] dark:bg-[#30343f]">
          <label className="flex h-9 min-w-0 flex-1 items-center gap-2 px-3">
            <Search aria-hidden="true" size={16} className="shrink-0 text-[#9ca3af]" />
            <span className="sr-only">Search attendance records</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by keyword"
              className="min-w-0 flex-1 bg-transparent text-[12px] text-[#17223e] outline-none placeholder:text-[#9ca3af] dark:text-gray-200"
            />
          </label>
          <label className="relative flex h-9 flex-1 items-center gap-2 border-l border-[#e5e7eb] px-3 text-[#8b8b8b] dark:border-[#4a4f5a]">
            <Filter aria-hidden="true" size={16} />
            <span className="text-[12px]">Filter</span>
            {statusFilter !== "All" && (
              <span className="ml-auto text-[11px]">{statusFilter}</span>
            )}
            <ChevronDown aria-hidden="true" size={14} className="ml-auto" />
            <select
              aria-label="Filter attendance status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
            >
              <option value="All">All statuses</option>
              {availableStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <div className="hidden h-9 flex-1 items-center border-l border-[#e5e7eb] px-4 text-[12px] text-[#8b8b8b] dark:border-[#4a4f5a] sm:flex">
            Showing {lastItem} Of {filteredRecords.length}
          </div>
        </div>

        <div className="mt-1 overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="bg-[#49658d] text-white">
                {[
                  "Attendance Date",
                  "Check-in Time",
                  "Check-out Time",
                  "Status",
                  "Action",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-3 py-3 text-[10px] font-medium"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="p-8 text-center text-[12px] text-gray-500 dark:text-gray-400"
                  >
                    Loading attendance history...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={5}
                    className="p-8 text-center text-[12px] text-red-600 dark:text-red-400"
                  >
                    <p>{error}</p>
                    <button
                      type="button"
                      onClick={() => setReloadKey((key) => key + 1)}
                      className="mt-2 font-medium underline"
                    >
                      Try again
                    </button>
                  </td>
                </tr>
              ) : pageRecords.length ? (
                pageRecords.map((record, index) => (
                  <tr
                    key={record.id}
                    className={
                      index % 2 === 0
                        ? "bg-white dark:bg-[#30343f]"
                        : "bg-[#f6f6f6] dark:bg-[#292d37]"
                    }
                  >
                    <td className="whitespace-nowrap px-3 py-3 text-[10px] text-[#17223e] dark:text-gray-300">
                      {record.date}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-[10px] text-[#17223e] dark:text-gray-300">
                      {record.checkIn}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-[10px] text-[#17223e] dark:text-gray-300">
                      {record.checkOut}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <span
                        className={`inline-flex min-w-[62px] justify-center rounded-md px-2 py-1 text-[9px] font-semibold ${getAttendanceStatusClass(record.status)}`}
                      >
                        {record.status}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-center">
                      <div className="relative inline-block">
                        <button
                          type="button"
                          aria-label={`Actions for ${record.date}`}
                          aria-expanded={openActionId === record.id}
                          onClick={() =>
                            setOpenActionId((current) =>
                              current === record.id ? null : record.id,
                            )
                          }
                          className="inline-flex h-7 w-7 items-center justify-center rounded text-[#626870] hover:bg-[#e6e9ef] dark:text-gray-300 dark:hover:bg-[#454a57]"
                        >
                          <MoreVertical aria-hidden="true" size={15} />
                        </button>
                        {openActionId === record.id && (
                          <div
                            ref={actionMenuRef}
                            className="absolute right-0 z-20 mt-1 min-w-[120px] rounded-md border border-[#e1e5ee] bg-white py-1 text-left shadow-lg dark:border-[#4a4f5a] dark:bg-[#30343f]"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedRecord(record);
                                setOpenActionId(null);
                              }}
                              className="w-full px-3 py-2 text-left text-[11px] text-[#17223e] hover:bg-[#f0f3f8] dark:text-gray-200 dark:hover:bg-[#3d424d]"
                            >
                              View Details
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="p-8 text-center text-[12px] text-gray-500 dark:text-gray-400"
                  >
                    No attendance records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <nav
        aria-label="Attendance table pagination"
        className="flex items-center justify-end gap-1.5"
      >
        <button
          type="button"
          aria-label="Previous page"
          disabled={currentPage === 1}
          onClick={() => setPage(currentPage - 1)}
          className="flex h-8 w-8 items-center justify-center rounded-md bg-[#f5f5f2] text-[#7b8494] disabled:opacity-40 dark:bg-[#414654]"
        >
          <ChevronLeft size={16} />
        </button>
        {Array.from({ length: totalPages }, (_, index) => index + 1)
          .filter(
            (page) =>
              page === 1 ||
              page === totalPages ||
              Math.abs(page - currentPage) <= 1,
          )
          .map((page, index, visiblePages) => {
            const previousPage = visiblePages[index - 1];
            return (
              <span key={page} className="flex items-center gap-1.5">
                {previousPage && page - previousPage > 1 && (
                  <span className="flex h-8 w-8 items-center justify-center text-[11px] text-[#9ca3af]">
                    ...
                  </span>
                )}
                <button
                  type="button"
                  aria-current={currentPage === page ? "page" : undefined}
                  onClick={() => setPage(page)}
                  className={`h-8 w-8 rounded-md text-[11px] ${
                    currentPage === page
                      ? "border border-[#203f78] bg-white text-[#203f78] dark:bg-[#414654] dark:text-white"
                      : "bg-[#f5f5f2] text-[#9ca3af] dark:bg-[#414654] dark:text-gray-400"
                  }`}
                >
                  {page}
                </button>
              </span>
            );
          })}
        <button
          type="button"
          aria-label="Next page"
          disabled={currentPage === totalPages}
          onClick={() => setPage(currentPage + 1)}
          className="flex h-8 w-8 items-center justify-center rounded-md bg-[#f5f5f2] text-[#7b8494] disabled:opacity-40 dark:bg-[#414654]"
        >
          <ChevronRight size={16} />
        </button>
      </nav>

      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedRecord(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="attendance-details-title"
            className="w-full max-w-[640px] rounded-lg bg-white p-3.5 shadow-xl dark:bg-[#30343f]"
          >
            <header className="mb-3 flex items-center justify-between">
              <h2
                id="attendance-details-title"
                className="text-[13px] font-semibold text-[#101828] dark:text-white"
              >
                Attendance Details
              </h2>
              <button
                type="button"
                aria-label="Close attendance details"
                onClick={() => setSelectedRecord(null)}
                className="flex h-6 w-6 items-center justify-center rounded-full text-[#98a2b3] hover:bg-[#f2f4f7] dark:hover:bg-[#414654]"
              >
                <X size={14} />
              </button>
            </header>

            <div className="space-y-3 text-[11px]">
              <section className="rounded-lg border border-[#eaecf0] p-3 dark:border-[#4a4f5a]">
                <h3 className="mb-2 font-semibold text-[#17223e] dark:text-gray-200">
                  Supervisor Information
                </h3>
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-sm font-semibold text-[#2455ba]">
                    {supervisorInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[16px] font-semibold text-[#17223e] dark:text-white">
                      {supervisorName}
                    </p>
                    <p className="mt-1 text-[10px] text-[#667085] dark:text-gray-400">
                      Supervisor attendance profile
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${getAttendanceStatusClass(selectedRecord.status)}`}
                  >
                    {selectedRecord.status}
                  </span>
                </div>
              </section>

              <section className="rounded-lg border border-[#eaecf0] p-3 dark:border-[#4a4f5a]">
                <h3 className="mb-3 font-semibold text-[#17223e] dark:text-gray-200">
                  Attendance Information
                </h3>
                <dl className="grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-3">
                  <div>
                    <dt className="text-[#667085] dark:text-gray-400">
                      Attendance Date
                    </dt>
                    <dd className="mt-1 font-medium text-[#17223e] dark:text-gray-200">
                      {selectedRecord.detailDate}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#667085] dark:text-gray-400">Day</dt>
                    <dd className="mt-1 font-medium text-[#17223e] dark:text-gray-200">
                      {selectedRecord.day}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#667085] dark:text-gray-400">
                      Attendance Status
                    </dt>
                    <dd className="mt-1 font-medium text-[#17223e] dark:text-gray-200">
                      {selectedRecord.status}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#667085] dark:text-gray-400">
                      Shift Timing
                    </dt>
                    <dd className="mt-1 font-medium text-[#17223e] dark:text-gray-200">
                      {selectedRecord.checkIn} – {selectedRecord.checkOut}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#667085] dark:text-gray-400">
                      Login Time
                    </dt>
                    <dd className="mt-1 font-medium text-[#17223e] dark:text-gray-200">
                      {selectedRecord.checkIn}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#667085] dark:text-gray-400">
                      Logout Time
                    </dt>
                    <dd className="mt-1 font-medium text-[#17223e] dark:text-gray-200">
                      {selectedRecord.checkOut}
                    </dd>
                  </div>
                </dl>
              </section>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <section className="rounded-lg border border-[#eaecf0] p-3 dark:border-[#4a4f5a]">
                  <h3 className="mb-3 font-semibold text-[#17223e] dark:text-gray-200">
                    Working Hours Summary
                  </h3>
                  <dl className="grid grid-cols-2 gap-3">
                    <div>
                      <dt className="text-[#667085] dark:text-gray-400">
                        Total Duration
                      </dt>
                      <dd className="mt-1 font-medium text-[#17223e] dark:text-gray-200">
                        {formatDuration(selectedRecord.workingMinutes)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#667085] dark:text-gray-400">
                        Expected Hours
                      </dt>
                      <dd className="mt-1 font-medium text-[#17223e] dark:text-gray-200">
                        08h 00m
                      </dd>
                    </div>
                  </dl>
                </section>

                <section className="rounded-lg border border-[#eaecf0] p-3 dark:border-[#4a4f5a]">
                  <h3 className="mb-3 font-semibold text-[#17223e] dark:text-gray-200">
                    Attendance Performance
                  </h3>
                  <div className="mb-2 flex items-center justify-between gap-3 text-[#667085] dark:text-gray-400">
                    <span>Attendance Date</span>
                    <span className="font-semibold text-[#218838] dark:text-green-400">
                      {performancePercent} %
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="Attendance performance"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={performancePercent}
                    className="h-1.5 overflow-hidden rounded-full bg-[#e5e7eb] dark:bg-[#454a57]"
                  >
                    <div
                      className="h-full rounded-full bg-[#218838] transition-[width]"
                      style={{ width: `${performancePercent}%` }}
                    />
                  </div>
                  <p className="mt-2 text-right text-[9px] text-[#667085] dark:text-gray-400">
                    Target: 8 Hours
                  </p>
                </section>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default Attendance;
