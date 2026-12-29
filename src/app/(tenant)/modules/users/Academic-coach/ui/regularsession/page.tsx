"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  Search,
  X,
} from "lucide-react";
import { MdTune } from "react-icons/md";
import BaseLayout1 from "@/app/(tenant)/modules/users/Academic-coach/components/BaseLayout1";
import AcademicHeader from "../../components/academicHeader";
import TrialStudentFormModal, {
  type TrialStudentDraft,
} from "../../components/TrialStudentFormModal";
import Pagination from "@/components/Pagination";
import {
  initialSessionFilters,
  type SessionFilters,
  type SessionKind,
  type SessionRow,
  type SessionTab,
} from "./components/types";
import { sessionData } from "./components/sessionData";
import UpcomingTab from "./components/tabs/UpcomingTab";
import RescheduledTab from "./components/tabs/RescheduledTab";
import CompletedTab from "./components/tabs/CompletedTab";
import CancelledTab from "./components/tabs/CancelledTab";

function formatSessionTime(value: string): string {
  const [hoursText, minutes] = value.split(":");
  const hours = Number(hoursText);
  if (!Number.isInteger(hours) || !minutes) return value;
  return `${hours % 12 || 12}:${minutes} ${hours >= 12 ? "PM" : "AM"}`;
}

function getDurationFilterLabel(
  session: SessionRow,
  activeTab: SessionTab,
): string {
  if (activeTab === "upcoming") {
    return `${session.packageDuration || "2 Month"} - ${session.courseDuration.replace(/day$/i, "Days")}`;
  }
  return `${session.completedDuration} / ${session.courseDuration}`;
}

export default function RegularSessionPage() {
  const [activeTab, setActiveTab] = useState<SessionTab>("upcoming");
  const [sessionKind, setSessionKind] = useState<SessionKind>("one-to-one");
  const [customSessions, setCustomSessions] = useState<SessionRow[]>([]);
  const [search, setSearch] = useState("");
  const [filters, setFilters] =
    useState<SessionFilters>(initialSessionFilters);
  const [draftFilters, setDraftFilters] =
    useState<SessionFilters>(initialSessionFilters);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isAddNewOpen, setIsAddNewOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;
  const sourceRows = sessionData[activeTab][sessionKind];
  const rowsWithNewSessions = useMemo(
    () =>
      activeTab === "upcoming"
        ? [
            ...customSessions.filter((session) =>
              session.id.startsWith(`${sessionKind}-`),
            ),
            ...sourceRows,
          ]
        : sourceRows,
    [activeTab, customSessions, sessionKind, sourceRows],
  );
  const courses = Array.from(
    new Set(rowsWithNewSessions.map((session) => session.courseName)),
  );
  const teachers = Array.from(
    new Set(rowsWithNewSessions.map((session) => session.teacherName)),
  );
  const durations = Array.from(
    new Set(
      rowsWithNewSessions.map((session) =>
        getDurationFilterLabel(session, activeTab),
      ),
    ),
  );
  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rowsWithNewSessions.filter((session) => {
      const duration = getDurationFilterLabel(session, activeTab);
      const status =
        activeTab === "upcoming"
          ? "Scheduled"
          : activeTab === "rescheduled"
            ? "Rescheduled"
            : activeTab === "completed"
              ? session.completionStatus || "Regular"
              : session.cancelStatus || "Regular";
      const matchesSearch = [
        session.classId,
        session.studentName,
        ...(session.students || []),
        session.courseName,
        session.classMode,
        session.teacherName,
        session.classTopic,
        session.rescheduledReason || "",
        session.completionStatus || "",
        session.cancellationReason || "",
        session.cancelStatus || "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
      return (
        matchesSearch &&
        (filters.teacher === "All" || session.teacherName === filters.teacher) &&
        (filters.mode === "All" || session.classMode === filters.mode) &&
        (filters.course === "All" || session.courseName === filters.course) &&
        (filters.duration === "All" || duration === filters.duration) &&
        (filters.status === "All" || status === filters.status)
      );
    });
  }, [activeTab, filters, rowsWithNewSessions, search]);
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const visibleRows = filteredRows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, sessionKind, search, filters]);

  const handleStudentCreated = (student: TrialStudentDraft) => {
    const courseCode = student.course
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const row: SessionRow = {
      id: `${sessionKind}-${Date.now()}`,
      classId: `${sessionKind === "group" ? "GRP" : "INDL"} ${courseCode}`,
      studentName: student.studentName,
      students: sessionKind === "group" ? [student.studentName] : undefined,
      packageDuration: "2 Month",
      courseName: student.course,
      classMode: student.mode === "Offline" ? "Offline" : "Online",
      teacherName: student.teacher,
      classTopic: student.course,
      completedDuration: "0",
      courseDuration: "60 Day",
      classDays: "Mon, Wed, Fri",
      startTime: formatSessionTime(student.fromTime),
      endTime: formatSessionTime(student.toTime),
      classDate: student.date,
    };
    setCustomSessions((current) => [row, ...current]);
    setSearch("");
    setFilters(initialSessionFilters);
    setDraftFilters(initialSessionFilters);
    setCurrentPage(1);
  };

  const statusOptions =
    activeTab === "upcoming"
      ? ["Scheduled"]
      : activeTab === "rescheduled"
        ? ["Rescheduled"]
        : activeTab === "completed"
          ? ["Regular", "Rescheduled", "Reassigned"]
          : ["Regular", "Rescheduled"];
  // Shared filters for all tabs; options follow the active tab and class type.
  const filterFields: {
    key: keyof SessionFilters;
    label: string;
    options: string[];
  }[] = [
    { key: "teacher", label: "Teacher Name", options: teachers },
    { key: "mode", label: "Mode", options: ["Online", "Offline"] },
    { key: "course", label: "Course", options: courses },
    { key: "duration", label: "Class Duration", options: durations },
    { key: "status", label: "Status", options: statusOptions },
  ];

  const ActiveTab =
    activeTab === "upcoming"
      ? UpcomingTab
      : activeTab === "rescheduled"
        ? RescheduledTab
        : activeTab === "completed"
          ? CompletedTab
          : CancelledTab;
  return (
    <BaseLayout1>
      <AcademicHeader
        currentSection="Regular Session"
        onAddStudent={() => setIsAddNewOpen(true)}
      />

      <nav
        aria-label="Regular session status"
        className="mb-3 flex gap-6 overflow-x-auto px-2"
      >
        {([
          ["upcoming", `Upcoming (${sessionData.upcoming[sessionKind].length + customSessions.filter((session) => session.id.startsWith(`${sessionKind}-`)).length})`],
          ["rescheduled", `Rescheduled (${sessionData.rescheduled[sessionKind].length})`],
          ["completed", "Completed"],
          ["cancelled", "Cancelled"],
        ] as const).map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            aria-pressed={activeTab === tab}
            onClick={() => {
              setActiveTab(tab);
              setFilters(initialSessionFilters);
              setDraftFilters(initialSessionFilters);
            }}
            className={`relative shrink-0 py-2.5 text-[14px] font-medium ${
              activeTab === tab
                ? "text-[#576cbc]"
                : "text-[#4d5568] hover:text-[#576cbc] dark:text-[#c2c6ce] dark:hover:text-white"
            }`}
          >
            {label}
            {activeTab === tab && (
              <span className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-[#576cbc]" />
            )}
          </button>
        ))}
      </nav>

      <section className="rounded-xl bg-[#F2F3FA] p-2.5 shadow-sm dark:bg-[#343434]">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Session type"
            className="inline-flex rounded-lg bg-[#FFFFFF] p-1 dark:bg-[#292D3A]"
          >
            {([
              ["one-to-one", "One-to-One"],
              ["group", "Group"],
            ] as const).map(([kind, label]) => (
              <button
                key={kind}
                type="button"
                aria-pressed={sessionKind === kind}
                onClick={() => {
                  setSessionKind(kind);
                  setFilters(initialSessionFilters);
                  setDraftFilters(initialSessionFilters);
                }}
                className={`min-w-[88px] rounded-md px-3 py-1.5 text-[11px] transition-colors ${
                  sessionKind === kind
                    ? "bg-[#576CBC] font-medium text-white shadow-sm"
                    : "text-[#526078] hover:text-[#576CBC] dark:text-gray-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
            <label className="flex h-9 min-w-[160px] max-w-[260px] flex-1 items-center gap-2 rounded-md border border-[#e4e6eb] bg-white px-2.5 text-xs text-[#667085] dark:border-[#555555] dark:bg-[#303030]">
              <Search size={14} className="shrink-0" aria-hidden="true" />
              <span className="sr-only">Search regular sessions</span>
              <input
                type="search"
                placeholder="Search by keyword"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#9aa1ae] dark:text-white"
              />
            </label>
            <div className="relative">
              <button
                type="button"
                aria-expanded={isFilterOpen}
                onClick={() => {
                  setDraftFilters(filters);
                  setIsFilterOpen(true);
                }}
                className="flex h-9 items-center gap-2 rounded-md border border-[#e4e6eb] bg-white px-3 text-xs text-[#526078] hover:border-[#576cbc] dark:border-[#555555] dark:bg-[#303030] dark:text-gray-300"
              >
                <MdTune className="h-4 w-4" />
                Filter
                <ChevronDown size={13} />
              </button>
            </div>
          </div>
        </div>

        <ActiveTab
          sessionKind={sessionKind}
          rows={visibleRows}
        />
      </section>

      <div className="mt-3">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>

      {isFilterOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsFilterOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="regular-session-filter-title"
            className="w-full max-w-[300px] rounded-lg bg-white p-4 text-[#17233c] shadow-xl dark:bg-[#252525] dark:text-white"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2
                id="regular-session-filter-title"
                className="text-sm font-semibold"
              >
                Filter by
              </h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setIsFilterOpen(false)}
                className="rounded p-1 text-[#667085] hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-[#343434]"
              >
                <X size={14} />
              </button>
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                setFilters(draftFilters);
                setIsFilterOpen(false);
              }}
              className="space-y-2.5"
            >
              {filterFields.map((field) => (
                <label
                  key={field.key}
                  className="block text-[11px] font-medium text-[#344054] dark:text-gray-200"
                >
                  {field.label}
                  <select
                    value={draftFilters[field.key]}
                    onChange={(event) =>
                      setDraftFilters((current) => ({
                        ...current,
                        [field.key]: event.target.value,
                      }))
                    }
                    className="mt-1 h-8 w-full rounded-md border border-[#d1d5db] bg-white px-2 text-[10px] text-[#344054] outline-none focus:border-[#576cbc] dark:border-[#5F5959] dark:bg-[#343434] dark:text-white"
                  >
                    <option value="All">All</option>
                    {field.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <div className="flex justify-end gap-2 border-t border-[#e5e7eb] pt-2.5 dark:border-[#555555]">
                <button
                  type="button"
                  onClick={() => {
                    setDraftFilters(filters);
                    setIsFilterOpen(false);
                  }}
                  className="rounded-md border border-[#576cbc] px-3 py-1.5 text-[11px] font-medium text-[#576cbc] dark:text-[#A9B6F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#576cbc] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#4459A9]"
                >
                  Submit
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {isAddNewOpen && (
        <TrialStudentFormModal
          onClose={() => setIsAddNewOpen(false)}
          onCreated={handleStudentCreated}
        />
      )}
    </BaseLayout1>
  );
}