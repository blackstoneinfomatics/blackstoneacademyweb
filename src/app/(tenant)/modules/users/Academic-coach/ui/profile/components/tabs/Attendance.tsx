"use client";

import {
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";

type AttendanceRecord = {
  id: string;
  attendanceId?: string;
  dateValue: string;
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
  id?: string;
  createdAt?: string;
  attendanceDate?: string;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  attendanceStatus?: string | null;
  sessions?: AttendanceSession[];
};

type AttendanceDetail = {
  supervisorName?: string | null;
  supervisorRole?: string | null;
  createdAt?: string;
  attendanceStatus?: string | null;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  workingHours?: string | number | null;
  preferedWorkingHours?: string | number | null;
  preferedShiftFrom?: string | null;
  preferedShiftTo?: string | null;
};

type AttendanceHistoryResponse = {
  success: boolean;
  message?: string;
  data: AttendanceHistoryItem[];
};

type MonthlyAttendanceSummary = {
  month: string;
  totalWorkingDays: number;
  presentCount: number;
  absentCount: number;
  attendancePercentage: number;
};

type MonthlyAttendanceSummaryResponse = {
  success: boolean;
  message?: string;
  data: MonthlyAttendanceSummary;
};

type AttendanceFilters = {
  fromDate: string;
  toDate: string;
  status: string;
};

type AttendanceDetailResponse = {
  success: boolean;
  message?: string;
  data: AttendanceDetail;
};

const pageSize = 10;

const createEmptyAttendanceFilters = (): AttendanceFilters => ({
  fromDate: "",
  toDate: "",
  status: "All",
});

function getLocalDateValue(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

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

function formatHoursValue(value?: string | number | null) {
  if (value === undefined || value === null || value === "") return "—";
  if (typeof value === "number") {
    return Number.isFinite(value) ? `${value} Hours` : "—";
  }
  const timeOnly = value.trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (timeOnly) return formatDuration(Number(timeOnly[1]) * 60 + Number(timeOnly[2]));
  return value;
}

function getMinutesFromHoursValue(value?: string | number | null) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? Math.round(value * 60) : null;
  }
  if (!value) return null;

  const clockValue = value.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (clockValue) return Number(clockValue[1]) * 60 + Number(clockValue[2]);

  const numericHours = value.trim().match(/^\d+(?:\.\d+)?$/);
  if (numericHours) return Math.round(Number(numericHours[0]) * 60);

  const duration = value.match(
    /^\s*(?:(\d+(?:\.\d+)?)\s*(?:h|hours?)\s*)?(?:(\d+)\s*(?:m|minutes?)\s*)?$/i,
  );
  if (!duration || (!duration[1] && !duration[2])) return null;
  return Math.round(Number(duration[1] || 0) * 60 + Number(duration[2] || 0));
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
  const attendanceId = record._id || record.id;
  const id = attendanceId || `${dateValue || "attendance"}-${index}`;

  return {
    id,
    attendanceId,
    dateValue: getLocalDateValue(dateValue),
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
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState<AttendanceFilters>(
    createEmptyAttendanceFilters,
  );
  const [draftFilters, setDraftFilters] = useState<AttendanceFilters>(
    createEmptyAttendanceFilters,
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [openActionId, setOpenActionId] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<AttendanceRecord | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<AttendanceDetail | null>(null);
  const [history, setHistory] = useState<AttendanceHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [monthlySummary, setMonthlySummary] =
    useState<MonthlyAttendanceSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");
  const [summaryReloadKey, setSummaryReloadKey] = useState(0);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [supervisorName, setSupervisorName] = useState("AcademicCoach");
  const detailRequestRef = useRef<AbortController | null>(null);
  const actionMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const storedName =
      window.localStorage.getItem("AcademicCoachPortalName") ||
      window.localStorage.getItem("AcademicCoachUserName");
    if (storedName) setSupervisorName(storedName);

    const loadAttendanceHistory = async () => {
      setIsLoading(true);
      setError("");

      try {
        const token = window.localStorage.getItem("AcademicCoachAuthToken");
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
            result.message || "Unable to load academic coach attendance history.",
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
            : "Unable to load academic coach attendance history.",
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

  useEffect(() => {
    const controller = new AbortController();

    const loadMonthlySummary = async () => {
      setSummaryLoading(true);
      setSummaryError("");

      try {
        const token = window.localStorage.getItem("AcademicCoachAuthToken");
        if (!token) {
          throw new Error("Your session has expired. Please sign in again.");
        }

        const baseUrl = AppApiEndpoints.API_END_POINT.replace(/\/$/, "");
        const response = await fetch(
          `${baseUrl}${AppApiEndpoints.SUPERVISOR_ATTENDANCE.GET_MONTHLY_SUMMARY}`,
          {
            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          },
        );
        const result =
          (await response.json()) as Partial<MonthlyAttendanceSummaryResponse>;

        if (!response.ok || result.success !== true || !result.data) {
          throw new Error(
            result.message || "Unable to load monthly attendance summary.",
          );
        }

        setMonthlySummary(result.data);
      } catch (requestError) {
        if (requestError instanceof Error && requestError.name === "AbortError") {
          return;
        }
        setSummaryError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load monthly attendance summary.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setSummaryLoading(false);
        }
      }
    };

    void loadMonthlySummary();
    return () => controller.abort();
  }, [summaryReloadKey]);

  const attendanceRecords = useMemo<AttendanceRecord[]>(
    () => history.map(mapAttendanceRecord),
    [history],
  );

  const summaryCards = [
    {
      label: "Working Days",
      value: monthlySummary?.totalWorkingDays,
      color: "text-[#d97706]",
    },
    {
      label: "Present Days",
      value: monthlySummary?.presentCount,
      color: "text-[#218838]",
    },
    {
      label: "Absent Days",
      value: monthlySummary?.absentCount,
      color: "text-[#ef2929]",
    },
    {
      label: "Attendance %",
      value:
        monthlySummary === null
          ? undefined
          : `${Math.round(monthlySummary.attendancePercentage)} %`,
      color: "text-[#173bba]",
    },
  ];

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
      const matchesDateRange =
        (!appliedFilters.fromDate && !appliedFilters.toDate) ||
        Boolean(
          record.dateValue &&
            (!appliedFilters.fromDate ||
              record.dateValue >= appliedFilters.fromDate) &&
            (!appliedFilters.toDate ||
              record.dateValue <= appliedFilters.toDate),
        );
      const matchesStatus =
        appliedFilters.status === "All" ||
        record.status === appliedFilters.status;
      return matchesSearch && matchesDateRange && matchesStatus;
    });
  }, [attendanceRecords, search, appliedFilters]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));
  const pageRecords = filteredRecords.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const lastItem = Math.min(currentPage * pageSize, filteredRecords.length);

  useEffect(() => {
    setCurrentPage(1);
  }, [attendanceRecords, search, appliedFilters]);

  const openFilter = () => {
    setDraftFilters(appliedFilters);
    setIsFilterOpen(true);
  };

  const handleFilterSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      draftFilters.fromDate &&
      draftFilters.toDate &&
      draftFilters.fromDate > draftFilters.toDate
    ) {
      return;
    }
    setAppliedFilters(draftFilters);
    setIsFilterOpen(false);
  };

  const handleFilterReset = () => {
    const emptyFilters = createEmptyAttendanceFilters();
    setDraftFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
  };

  const isDraftDateRangeInvalid = Boolean(
    draftFilters.fromDate &&
      draftFilters.toDate &&
      draftFilters.fromDate > draftFilters.toDate,
  );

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
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      detailRequestRef.current?.abort();
    };
  }, [selectedRecord]);

  const setPage = (page: number) => {
    setCurrentPage(Math.min(Math.max(1, page), totalPages));
  };

  const handleViewDetails = async (record: AttendanceRecord) => {
    detailRequestRef.current?.abort();
    setSelectedRecord(record);
    setSelectedDetail(null);
    setDetailError("");

    if (!record.attendanceId) {
      setDetailLoading(false);
      setDetailError(
        "Attendance record ID is missing. Include the attendance _id in the history response.",
      );
      return;
    }

    const controller = new AbortController();
    detailRequestRef.current = controller;
    setDetailLoading(true);

    try {
      const token = window.localStorage.getItem("AcademicCoachAuthToken");
      if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const baseUrl = AppApiEndpoints.API_END_POINT.replace(/\/$/, "");
      const response = await fetch(
        `${baseUrl}${AppApiEndpoints.SUPERVISOR_ATTENDANCE.GET_BY_ID(record.attendanceId)}`,
        {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        },
      );
      const result = (await response.json()) as Partial<AttendanceDetailResponse>;
      if (!response.ok || result.success !== true || !result.data) {
        throw new Error(result.message || "Unable to load attendance details.");
      }

      setSelectedDetail(result.data);
    } catch (requestError) {
      if (requestError instanceof Error && requestError.name === "AbortError") {
        return;
      }
      setDetailError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load attendance details.",
      );
    } finally {
      if (!controller.signal.aborted) {
        setDetailLoading(false);
      }
    }
  };

  const detailCheckIn = selectedDetail?.checkInTime
    ? formatAttendanceTime(selectedDetail.checkInTime)
    : selectedRecord?.checkIn ?? "—";
  const detailCheckOut = selectedDetail?.checkOutTime
    ? formatAttendanceTime(selectedDetail.checkOutTime)
    : selectedRecord?.checkOut ?? "—";
  const detailWorkingMinutes =
    getMinutesFromHoursValue(selectedDetail?.workingHours) ??
    selectedRecord?.workingMinutes ??
    0;
  const detailShiftFrom = selectedDetail?.preferedShiftFrom
    ? formatAttendanceTime(selectedDetail.preferedShiftFrom)
    : "";
  const detailShiftTo = selectedDetail?.preferedShiftTo
    ? formatAttendanceTime(selectedDetail.preferedShiftTo)
    : "";
  const shiftTiming =
    detailShiftFrom || detailShiftTo
      ? `${detailShiftFrom || "—"} – ${detailShiftTo || "—"}`
      : `${detailCheckIn} – ${detailCheckOut}`;
  const detailStatus = selectedDetail?.attendanceStatus
    ? formatAttendanceStatus(selectedDetail.attendanceStatus)
    : selectedRecord?.status ?? "Unknown";
  const detailName = selectedDetail?.supervisorName?.trim() || supervisorName;
  const detailRole = selectedDetail?.supervisorRole?.trim() || "Academic Coach";
  const detailDate = selectedDetail?.createdAt
    ? formatDetailDate(selectedDetail.createdAt)
    : selectedRecord?.detailDate ?? "—";
  const detailDay = selectedDetail?.createdAt
    ? formatAttendanceDay(selectedDetail.createdAt)
    : selectedRecord?.day ?? "—";
  const expectedHours = formatHoursValue(selectedDetail?.preferedWorkingHours);
  const performanceTarget =
    getMinutesFromHoursValue(selectedDetail?.preferedWorkingHours) ?? 8 * 60;
  const performancePercent = selectedRecord
    ? Math.min(100, Math.round((detailWorkingMinutes / performanceTarget) * 100))
    : 0;
  const supervisorInitials =
    detailName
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
            className="rounded-lg bg-white px-3 py-3 dark:bg-[#30343f]"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[12px] text-[#475467] dark:text-gray-300">
                {card.label}
              </p>
              <p className="text-[11px] text-[#667085] dark:text-gray-400">
                This Month
              </p>
            </div>
            <p className={`mt-1 text-[19px] font-semibold leading-6 ${card.color}`}>
              {summaryLoading ? "..." : card.value ?? "—"}
            </p>
          </section>
        ))}
      </div>

      {summaryError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-[11px] text-red-600 dark:bg-[#30343f] dark:text-red-400"
        >
          <span>{summaryError}</span>
          <button
            type="button"
            onClick={() => setSummaryReloadKey((key) => key + 1)}
            className="font-medium underline"
          >
            Retry
          </button>
        </div>
      )}

      <section className="rounded-lg bg-white dark:bg-[#30343f]">
        <div className="flex min-w-0 items-center rounded-md bg-white dark:border-[#4a4f5a] dark:bg-[#30343f]">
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
          <button
            type="button"
            aria-label="Open attendance filters"
            aria-haspopup="dialog"
            aria-expanded={isFilterOpen}
            onClick={openFilter}
            className="flex h-9 flex-1 items-center gap-2 border-l border-[#e5e7eb] px-4 text-[#9a9a9a] hover:bg-[#fafafa] dark:border-[#4a4f5a] dark:hover:bg-[#373b46]"
          >
            <SlidersHorizontal aria-hidden="true" size={15} />
            <span className="text-[12px]">Filter</span>
            <ChevronDown aria-hidden="true" size={13} className="ml-auto" />
          </button>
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
                                void handleViewDetails(record);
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

      {isFilterOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsFilterOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="attendance-filter-title"
            className="relative w-full max-w-[526px] rounded-lg bg-white p-6 shadow-xl dark:bg-[#252525]"
          >
            <button
              type="button"
              aria-label="Close attendance filters"
              onClick={() => setIsFilterOpen(false)}
              className="absolute right-4 top-3 text-[#98a2b3] hover:text-[#475467] dark:hover:text-white"
            >
              <X aria-hidden="true" size={20} />
            </button>
            <h2
              id="attendance-filter-title"
              className="mb-5 text-lg font-semibold text-[#101828] dark:text-white"
            >
              Filter by
            </h2>
            <form onSubmit={handleFilterSubmit}>
              <div className="mb-4">
                <label className="mb-1 block text-sm font-medium text-[#101828] dark:text-gray-200">
                  Date Range
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    aria-label="Filter attendance from date"
                    max={draftFilters.toDate || undefined}
                    value={draftFilters.fromDate}
                    onChange={(event) =>
                      setDraftFilters((current) => ({
                        ...current,
                        fromDate: event.target.value,
                      }))
                    }
                    className="w-full rounded-md border border-[#e5e7eb] bg-white px-3 py-2 text-xs text-[#344054] dark:border-[#565656] dark:bg-[#343434] dark:text-white"
                  />
                  <input
                    type="date"
                    aria-label="Filter attendance to date"
                    min={draftFilters.fromDate || undefined}
                    value={draftFilters.toDate}
                    onChange={(event) =>
                      setDraftFilters((current) => ({
                        ...current,
                        toDate: event.target.value,
                      }))
                    }
                    className="w-full rounded-md border border-[#e5e7eb] bg-white px-3 py-2 text-xs text-[#344054] dark:border-[#565656] dark:bg-[#343434] dark:text-white"
                  />
                </div>
                {isDraftDateRangeInvalid && (
                  <p className="mt-1 text-xs text-red-600" role="alert">
                    The end date must be on or after the start date.
                  </p>
                )}
              </div>
              <label
                htmlFor="attendance-filter-status"
                className="mb-1 block text-sm font-medium text-[#101828] dark:text-gray-200"
              >
                Attendance Status
              </label>
              <select
                id="attendance-filter-status"
                value={draftFilters.status}
                onChange={(event) =>
                  setDraftFilters((current) => ({
                    ...current,
                    status: event.target.value,
                  }))
                }
                className="mb-6 w-full rounded-md border border-[#e5e7eb] bg-white px-3 py-2 text-xs text-[#344054] dark:border-[#565656] dark:bg-[#343434] dark:text-white"
              >
                <option value="All">All</option>
                {availableStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={handleFilterReset}
                  className="rounded-md border border-[#576cbc] px-4 py-1.5 font-medium text-[#576cbc] hover:bg-[#f5f7ff] dark:hover:bg-[#343434]"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={isDraftDateRangeInvalid}
                  className="rounded-md bg-[#576cbc] px-4 py-1.5 font-medium text-white hover:bg-[#465ba8] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Submit
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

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
              {detailLoading && (
                <p className="text-[10px] text-[#667085] dark:text-gray-400">
                  Loading attendance details...
                </p>
              )}
              {detailError && (
                <p role="alert" className="text-[10px] text-red-600 dark:text-red-400">
                  {detailError}
                </p>
              )}
              <section className="rounded-lg border border-[#eaecf0] p-3 dark:border-[#4a4f5a]">
                <h3 className="mb-2 font-semibold text-[#17223e] dark:text-gray-200">
                  Academic Coach Information
                </h3>
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-sm font-semibold text-[#2455ba]">
                    {supervisorInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[16px] font-semibold text-[#17223e] dark:text-white">
                      {detailName}
                    </p>
                    <p className="mt-1 text-[10px] text-[#667085] dark:text-gray-400">
                      {detailRole}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${getAttendanceStatusClass(detailStatus)}`}
                  >
                    {detailStatus}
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
                      {detailDate}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#667085] dark:text-gray-400">Day</dt>
                    <dd className="mt-1 font-medium text-[#17223e] dark:text-gray-200">
                      {detailDay}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#667085] dark:text-gray-400">
                      Attendance Status
                    </dt>
                    <dd className="mt-1 font-medium text-[#17223e] dark:text-gray-200">
                      {detailStatus}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#667085] dark:text-gray-400">
                      Shift Timing
                    </dt>
                    <dd className="mt-1 font-medium text-[#17223e] dark:text-gray-200">
                      {shiftTiming}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#667085] dark:text-gray-400">
                      Login Time
                    </dt>
                    <dd className="mt-1 font-medium text-[#17223e] dark:text-gray-200">
                      {detailCheckIn}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#667085] dark:text-gray-400">
                      Logout Time
                    </dt>
                    <dd className="mt-1 font-medium text-[#17223e] dark:text-gray-200">
                      {detailCheckOut}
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
                        {formatDuration(detailWorkingMinutes)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#667085] dark:text-gray-400">
                        Expected Hours
                      </dt>
                      <dd className="mt-1 font-medium text-[#17223e] dark:text-gray-200">
                        {expectedHours}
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
                    Target: {expectedHours}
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
