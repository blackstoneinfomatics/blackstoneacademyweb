"use client";

import { type FormEvent, useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  MoreVertical,
  Search,
  X,
} from "lucide-react";
import BaseLayout1 from "@/app/(tenant)/modules/users/Academic-coach/components/BaseLayout1";
import AcademicHeader from "../../components/academicHeader";
import TrialStudentFormModal, {
  type TrialStudentDraft,
} from "../../components/TrialStudentFormModal";
import CompletedTrialEnrollmentModal, {
  type EnrollmentValues,
} from "../../components/CompletedTrialEnrollmentModal";
import Pagination from "@/components/Pagination";
import { MdTune } from "react-icons/md";

type ActiveTab = "applicants" | "reschedule";

interface TrialApplicant {
  id: string;
  studentName: string;
  mode: string;
  course: string;
  date: string;
  fromTime: string;
  toTime: string;
  teacher: string;
  status: string;
  assignmentNotes?: string;
  rescheduleReason?: string;
  rescheduleNotes?: string;
  firstTrialTeacher?: string;
  firstTrialMode?: string;
  firstTrialDate?: string;
  firstTrialFromTime?: string;
  firstTrialToTime?: string;
  firstTrialReason?: string;
  rescheduledBy?: string;
  attendanceReason?: string;
  reportedBy?: string;
  feedbackRating?: number;
  feedbackLevel?: string;
  feedbackComment?: string;
  participation?: string;
  understanding?: string;
  studentLevel?: string;
  teacherRemarks?: string;
  enrollment?: EnrollmentValues;
}

interface TrialFilters {
  date: string;
  mode: string;
  course: string;
  status: string;
}

const initialFilters: TrialFilters = {
  date: "",
  mode: "All",
  course: "All",
  status: "All",
};

const baseApplicants: TrialApplicant[] = [
  { id: "trial-01", studentName: "Robert James", mode: "Online", course: "UI/UX Design", date: "2023-09-12", fromTime: "09:00", toTime: "09:30", teacher: "Not Assigned", status: "Pending" },
  { id: "trial-02", studentName: "Stella Salvatore", mode: "Online", course: "UI/UX Design", date: "2023-09-12", fromTime: "09:00", toTime: "09:30", teacher: "Not Assigned", status: "Pending" },
  { id: "trial-03", studentName: "Gia Rose", mode: "Offline", course: "UI/UX Design", date: "2023-09-12", fromTime: "09:00", toTime: "09:30", teacher: "John Matthew", status: "Scheduled" },
  { id: "trial-04", studentName: "Robert James", mode: "Online", course: "Arabic", date: "2023-09-12", fromTime: "09:00", toTime: "09:30", teacher: "John Matthew", status: "Completed" },
  { id: "trial-05", studentName: "Gia Rose", mode: "Offline", course: "Quran", date: "2023-09-12", fromTime: "09:00", toTime: "09:30", teacher: "John Matthew", status: "Completed" },
  { id: "trial-06", studentName: "Robert James", mode: "Offline", course: "UI/UX Design", date: "2023-09-13", fromTime: "10:00", toTime: "10:30", teacher: "John Matthew", status: "Not Attended", reportedBy: "Teacher", attendanceReason: "Student was unavailable due to a personal commitment." },
  { id: "trial-07", studentName: "Gia Rose", mode: "Online", course: "Arabic", date: "2023-09-13", fromTime: "11:00", toTime: "11:30", teacher: "John Matthew", status: "Rescheduled", firstTrialTeacher: "John Matthew", firstTrialMode: "Online", firstTrialDate: "2023-09-12", firstTrialFromTime: "09:00", firstTrialToTime: "09:30", rescheduleReason: "Student Request", rescheduleNotes: "Student was unavailable due to a personal commitment.", rescheduledBy: "Academy Coach" },
  { id: "trial-08", studentName: "Robert James", mode: "Offline", course: "Quran", date: "2023-09-13", fromTime: "12:00", toTime: "12:30", teacher: "John Matthew", status: "Completed" },
  { id: "trial-09", studentName: "Gia Rose", mode: "Online", course: "UI/UX Design", date: "2023-09-14", fromTime: "13:00", toTime: "13:30", teacher: "John Matthew", status: "Completed" },
  { id: "trial-10", studentName: "Robert James", mode: "Offline", course: "Arabic", date: "2023-09-14", fromTime: "14:00", toTime: "14:30", teacher: "John Matthew", status: "Scheduled" },
];

const sampleApplicants: TrialApplicant[] = Array.from(
  { length: 50 },
  (_, index) => ({
    ...baseApplicants[index % baseApplicants.length],
    id: `trial-${String(index + 1).padStart(2, "0")}`,
  }),
);

function formatDate(value: string): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
}

function formatTime(from: string, to: string): string {
  if (!from) return "—";
  return to ? `${from} - ${to}` : from;
}

function formatClock(value: string): string {
  const [hoursText, minutes] = value.split(":");
  const hours = Number(hoursText);
  if (!Number.isInteger(hours) || !minutes) return value || "—";
  return `${hours % 12 || 12}:${minutes} ${hours >= 12 ? "PM" : "AM"}`;
}

function formatDisplayTime(from: string, to: string): string {
  if (!from) return "—";
  return to ? `${formatClock(from)} – ${formatClock(to)}` : formatClock(from);
}

function studentEmail(studentName: string): string {
  const username = studentName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "");
  return `${username || "student"}@gmail.com`;
}

function teacherEmail(teacherName: string): string {
  const username = teacherName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "");
  return `${username || "teacher"}@example.com`;
}

function DetailsGrid({ fields }: { fields: [string, string][] }) {
  return (
    <dl className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-3">
      {fields.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-[10px] font-medium text-[#26334D] dark:text-[#D6D6D6]">
            {label}
          </dt>
          <dd className="mt-1 truncate text-[10px] text-[#526078] dark:text-gray-300">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function statusStyle(status: string): string {
  const normalized = status.toLowerCase();
  if (normalized.includes("complete") || normalized.includes("enroll")) {
    return "bg-[#ECFDF3] text-[#377E36] dark:bg-[#374336] dark:text-[#77c780]";
  }
  if (normalized.includes("schedule")) {
    return "bg-[#ECF3FD] text-[#38619A] dark:bg-[#39475A] dark:text-[#78A7E8]";
  }
  if (normalized.includes("resched")) {
    return "bg-[#FDF6EC] text-[#F0AD4E] dark:bg-[#534634] dark:text-[#F0AD4E]";
  }
  if (normalized.includes("attend") || normalized.includes("cancel")) {
    return "bg-[#FDECEC] text-[#D34645] dark:bg-[#503434] dark:text-[#ed8585]";
  }
  return "bg-[#FDF6EC] text-[#F0AD4E] dark:bg-[#534634] dark:text-[#F0AD4E]";
}

export default function TrialSessionPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("applicants");
  const [applicants, setApplicants] = useState<TrialApplicant[]>(sampleApplicants);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<TrialFilters>(initialFilters);
  const [draftFilters, setDraftFilters] =
    useState<TrialFilters>(initialFilters);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [actionMenuFor, setActionMenuFor] = useState<string | null>(null);
  const [selectedApplicant, setSelectedApplicant] =
    useState<TrialApplicant | null>(null);
  const [isEnrollmentOpen, setIsEnrollmentOpen] = useState(false);
  const [applicantToCancel, setApplicantToCancel] =
    useState<TrialApplicant | null>(null);
  const [activeDialog, setActiveDialog] = useState<
    "details" | "assign" | "reschedule" | null
  >(null);
  const [assignmentCourse, setAssignmentCourse] = useState("");
  const [assignmentTeacher, setAssignmentTeacher] = useState("");
  const [assignmentNotes, setAssignmentNotes] = useState("");
  const [assignmentError, setAssignmentError] = useState("");
  const [rescheduleMode, setRescheduleMode] = useState("");
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTimeSlot, setRescheduleTimeSlot] = useState("");
  const [rescheduleTeacher, setRescheduleTeacher] = useState("");
  const [rescheduleReason, setRescheduleReason] = useState("");
  const [rescheduleNotes, setRescheduleNotes] = useState("");
  const [rescheduleError, setRescheduleError] = useState("");
  const pageSize = 10;

  const filteredApplicants = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const matchesFilters = (applicant: TrialApplicant) =>
      (!filters.date || applicant.date === filters.date) &&
      (filters.mode === "All" || applicant.mode === filters.mode) &&
      (filters.course === "All" || applicant.course === filters.course) &&
      (filters.status === "All" || applicant.status === filters.status);
    const matchesSearch = (applicant: TrialApplicant) =>
      [
        applicant.studentName,
        applicant.mode,
        applicant.course,
        applicant.teacher,
        applicant.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(normalizedSearch);

    return applicants.filter((applicant) => {
      return matchesSearch(applicant) && matchesFilters(applicant);
    });
  }, [applicants, filters, search]);
  const tabApplicants =
    activeTab === "reschedule"
      ? filteredApplicants.filter((applicant) =>
          ["Pending", "Rescheduled"].includes(applicant.status),
        )
      : filteredApplicants;
  const totalPages = Math.max(1, Math.ceil(tabApplicants.length / pageSize));
  const visibleApplicants = tabApplicants.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filters, activeTab]);

  const openApplicantDialog = (
    applicant: TrialApplicant,
    dialog: "details" | "assign" | "reschedule",
  ) => {
    setSelectedApplicant(applicant);
    setActiveDialog(dialog);
    setActionMenuFor(null);
    if (dialog === "reschedule") {
      setRescheduleMode(applicant.mode);
      setRescheduleDate(applicant.date);
      setRescheduleTimeSlot(`${applicant.fromTime}|${applicant.toTime}`);
      setRescheduleTeacher(
        applicant.teacher === "Not Assigned" ? "" : applicant.teacher,
      );
      setRescheduleReason("");
      setRescheduleNotes("");
      setRescheduleError("");
    }
    if (dialog === "assign") {
      setAssignmentCourse(applicant.course);
      setAssignmentTeacher("");
      setAssignmentNotes("");
      setAssignmentError("");
    }
  };

  const closeApplicantDialog = () => {
    setSelectedApplicant(null);
    setActiveDialog(null);
    setAssignmentError("");
    setRescheduleError("");
  };

  const openEnrollment = (applicant: TrialApplicant) => {
    setSelectedApplicant(applicant);
    setIsEnrollmentOpen(true);
    setActionMenuFor(null);
  };

  const handleEnrollmentSubmit = (enrollment: EnrollmentValues) => {
    if (!selectedApplicant) return;
    setApplicants((current) =>
      current.map((applicant) =>
        applicant.id === selectedApplicant.id
          ? {
              ...applicant,
              status: "Enrolled",
              enrollment,
            }
          : applicant,
      ),
    );
    setIsEnrollmentOpen(false);
    setSelectedApplicant(null);
  };

  const handleCancelApplicant = () => {
    if (!applicantToCancel) return;
    setApplicants((current) =>
      current.map((applicant) =>
        applicant.id === applicantToCancel.id
          ? { ...applicant, status: "Cancelled" }
          : applicant,
      ),
    );
    setApplicantToCancel(null);
    setActionMenuFor(null);
  };

  const handleAssignTeacher = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedApplicant) {
      setAssignmentError("Select a student before assigning a teacher.");
      return;
    }
    if (!assignmentTeacher) {
      setAssignmentError("Select a teacher to continue.");
      return;
    }

    setApplicants((current) =>
      current.map((applicant) =>
        applicant.id === selectedApplicant.id
          ? {
              ...applicant,
              course: assignmentCourse,
              teacher: assignmentTeacher,
              status: "Scheduled",
              assignmentNotes,
            }
          : applicant,
      ),
    );
    closeApplicantDialog();
  };

  const handleRescheduleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedApplicant) {
      setRescheduleError("Select a student before rescheduling.");
      return;
    }
    if (!rescheduleTimeSlot || !rescheduleTeacher || !rescheduleReason) {
      setRescheduleError("Complete the new schedule and reschedule reason.");
      return;
    }

    const [fromTime, toTime] = rescheduleTimeSlot.split("|");
    setApplicants((current) =>
      current.map((applicant) =>
        applicant.id === selectedApplicant.id
          ? {
              ...applicant,
              mode: rescheduleMode,
              date: rescheduleDate,
              fromTime,
              toTime,
              teacher: rescheduleTeacher,
              status: "Rescheduled",
              firstTrialTeacher: applicant.firstTrialTeacher ?? applicant.teacher,
              firstTrialMode: applicant.firstTrialMode ?? applicant.mode,
              firstTrialDate: applicant.firstTrialDate ?? applicant.date,
              firstTrialFromTime:
                applicant.firstTrialFromTime ?? applicant.fromTime,
              firstTrialToTime: applicant.firstTrialToTime ?? applicant.toTime,
              firstTrialReason:
                applicant.firstTrialReason ??
                applicant.rescheduleNotes ??
                applicant.rescheduleReason,
              rescheduleReason,
              rescheduleNotes,
              rescheduledBy: "Academy Coach",
            }
          : applicant,
      ),
    );
    setActiveTab("reschedule");
    closeApplicantDialog();
  };

  const handleStudentCreated = (student: TrialStudentDraft) => {
    setApplicants((current) => [
      { ...student, id: `local-${Date.now()}` },
      ...current,
    ]);
    setIsAddStudentOpen(false);
    setCurrentPage(1);
  };

  const selectedNameParts = selectedApplicant?.studentName.trim().split(/\s+/) ?? [];
  const selectedFirstName = selectedNameParts[0] || "—";
  const selectedLastName = selectedNameParts.slice(1).join(" ") || "—";
  const selectedIsScheduled = selectedApplicant?.status === "Scheduled";
  const selectedIsRescheduled = selectedApplicant?.status === "Rescheduled";
  const selectedIsNotAttended = selectedApplicant?.status === "Not Attended";
  const selectedIsCompleted = selectedApplicant?.status === "Completed";
  const selectedHasAssignmentDetails =
    selectedIsScheduled || selectedIsRescheduled || selectedIsCompleted;
  const selectedHasFullStudentInfo =
    selectedHasAssignmentDetails || selectedIsNotAttended;

  return (
    <BaseLayout1>
      <AcademicHeader
        currentSection="Trial Session"
        onAddStudent={() => setIsAddStudentOpen(true)}
      />
      <div className="mb-3 flex gap-6  px-2 dark:border-[#4a4a4a]">
        <button
          type="button"
          onClick={() => setActiveTab("applicants")}
          className={`relative py-2.5 text-[14px] font-medium ${
            activeTab === "applicants"
              ? "text-[#576cbc]"
              : "text-[#4d5568] hover:text-[#576cbc] dark:text-[#c2c6ce] dark:hover:text-white"
          }`}
        >
          Trial Class Applicants
          {activeTab === "applicants" && (
            <span className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-[#576cbc]" />
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("reschedule")}
          className={`relative py-2.5 text-[14px] font-medium ${
            activeTab === "reschedule"
              ? "text-[#576cbc]"
              : "text-[#4d5568] hover:text-[#576cbc] dark:text-[#c2c6ce] dark:hover:text-white"
          }`}
        >
          Reschedule Trial Class
          {activeTab === "reschedule" && (
            <span className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-[#576cbc]" />
          )}
        </button>
      </div>
<div className="flex flex-col gap-4 p-3 dark:border-[#4a4a4a] bg-[#F2F3FA] dark:bg-[#343434] rounded-xl">
      <section className="h-[540px] w-full overflow-hidden rounded-xl bg-[#FAFAFB] shadow-sm dark:bg-[#343434] ">
          <div className="grid grid-cols-[1.1fr_0.9fr_1fr] items-stretch  bg-[#FAFAFB] dark:border-[#5F5959] dark:bg-[#343434]">
            <label className="flex min-w-0 items-center gap-2 px-4 py-3 text-xs text-gray-500 dark:text-gray-400">
              <Search size={15} aria-hidden="true" className="shrink-0 text-gray-400" />
              <span className="sr-only">Search trial applicants</span>
              <input
                type="search"
                placeholder="Search by keyword"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="min-w-0 flex-1 bg-transparent text-xs text-[#25314a] outline-none placeholder:text-[#9aa1ae] dark:text-white"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setDraftFilters(filters);
                setIsFilterOpen(true);
              }}
              className="flex items-center justify-between gap-2 border-x border-[#DDE2EC] px-4 py-2 text-xs text-gray-500 hover:text-[#576cbc] dark:border-[#606060] dark:text-gray-400"
            >
              <span className="flex items-center gap-2">
                <MdTune className="h-4 w-4" />
                Filter
              </span>
              <ChevronDown size={13} aria-hidden="true" />
            </button>
            <span className="flex items-center px-4 py-2 text-xs text-gray-500 dark:text-gray-400">
              Showing {visibleApplicants.length} of {tabApplicants.length}
            </span>
          </div>

          <div className="h-[calc(100%-48px)] overflow-auto">
            <table className="table-auto w-full min-w-max text-left">
              <thead className="bg-[#4C6993] text-[12px] text-white dark:bg-[#6087C0]">
                <tr>
                  {[
                    "Student Name",
                    "Mode",
                    "Course",
                    "Trial Date",
                    "Trial Time",
                    "Teacher",
                    "Status",
                    "Action",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className={`whitespace-nowrap border border-[#4C6993] py-3 font-medium dark:border-[#6087C0] ${
                        heading === "Status"
                          ? "w-[132px] min-w-[132px] px-3 text-center"
                          : heading === "Action"
                            ? "w-[56px] min-w-[56px] px-1 text-center"
                            : "px-3 text-left"
                      }`}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-[12px]">
                {visibleApplicants.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-[#7b8494] dark:text-gray-300">
                      {activeTab === "reschedule"
                        ? "No trial classes to reschedule."
                        : "No trial applicants found."}
                    </td>
                  </tr>
                ) : (
                  visibleApplicants.map((applicant, index) => (
                    <tr
                      key={applicant.id || `${applicant.studentName}-${index}`}
                      className={`${
                        index % 2 === 0
                          ? "bg-white dark:bg-[#2C2C2C]"
                          : "bg-[#F8F8F8] dark:bg-[#303030]"
                      }`}
                    >
                      <td className="whitespace-nowrap px-3 py-2 font-medium text-[#2873c8] dark:text-[#78A7E8]">
                        {applicant.studentName}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-[#17243E] dark:text-[#FDFDFD]">
                        {applicant.mode}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-[#17243E] dark:text-[#FDFDFD]">
                        {applicant.course}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-[#17243E] dark:text-[#FDFDFD]">
                        {formatDate(applicant.date)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-[#17243E] dark:text-[#FDFDFD]">
                        {formatTime(applicant.fromTime, applicant.toTime)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-[#17243E] dark:text-[#FDFDFD]">
                        {applicant.teacher}
                      </td>
                      <td className="w-[132px] min-w-[132px] whitespace-nowrap px-3 py-2 text-center text-[#17243E] dark:text-[#FDFDFD]">
                        <span
                          className={`inline-flex w-[108px] justify-center rounded px-2 py-1 text-[10px] ${statusStyle(applicant.status)}`}
                        >
                          {applicant.status}
                        </span>
                      </td>
                      <td className="w-[56px] min-w-[56px] px-1 py-2 text-center text-[#17243E] dark:text-[#FDFDFD]">
                        <div className="relative">
                          <button
                            type="button"
                            aria-label={`Actions for ${applicant.studentName}`}
                            aria-expanded={actionMenuFor === applicant.id}
                            onClick={() =>
                              setActionMenuFor((current) =>
                                current === applicant.id ? null : applicant.id,
                              )
                            }
                            className="rounded p-1.5 text-[#596273] hover:bg-[#edf1f8] dark:text-white dark:hover:bg-[#3a3a3a]"
                          >
                            <MoreVertical size={15} />
                          </button>
                          {actionMenuFor === applicant.id && (
                            <div
                              role="group"
                              aria-label={`${applicant.studentName} actions`}
                              className="absolute right-0 top-full z-20 mt-1 w-40 overflow-hidden rounded-lg border border-[#d9dce4] bg-white text-center shadow-lg dark:border-[#5F5959] dark:bg-[#30343f]"
                            >
                              {applicant.status === "Pending" ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openApplicantDialog(applicant, "details")
                                    }
                                    className="flex min-h-9 w-full items-center justify-center border-b border-[#e5e7eb] px-2 py-1.5 text-[11px] font-medium text-[#17223e] transition-colors hover:bg-[#f5f7fb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#576cbc] dark:border-[#4a4f5a] dark:text-gray-200 dark:hover:bg-[#3d424d]"
                                  >
                                    View
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openApplicantDialog(applicant, "assign")
                                    }
                                    className="flex min-h-9 w-full items-center justify-center px-2 py-1.5 text-[11px] font-medium text-[#17223e] transition-colors hover:bg-[#f5f7fb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#576cbc] dark:text-gray-200 dark:hover:bg-[#3d424d]"
                                  >
                                    Assign Teacher
                                  </button>
                                </>
                              ) : applicant.status === "Scheduled" ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openApplicantDialog(applicant, "details")
                                    }
                                    className="flex min-h-9 w-full items-center justify-center border-b border-[#e5e7eb] px-2 py-1.5 text-[11px] font-medium text-[#17223e] transition-colors hover:bg-[#f5f7fb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#576cbc] dark:border-[#4a4f5a] dark:text-gray-200 dark:hover:bg-[#3d424d]"
                                  >
                                    View
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openApplicantDialog(applicant, "reschedule")
                                    }
                                    className="flex min-h-9 w-full items-center justify-center px-2 py-1.5 text-[11px] font-medium text-[#17223e] transition-colors hover:bg-[#f5f7fb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#576cbc] dark:text-gray-200 dark:hover:bg-[#3d424d]"
                                  >
                                    Reschedule
                                  </button>
                                </>
                              ) : [
                                  "Rescheduled",
                                  "Not Attended",
                                  "Enrolled",
                                  "Cancelled",
                                ].includes(
                                  applicant.status,
                                ) ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    openApplicantDialog(applicant, "details")
                                  }
                                  className="flex min-h-9 w-full items-center justify-center border-b border-[#e5e7eb] px-2 py-1.5 text-[11px] font-medium text-[#17223e] transition-colors hover:bg-[#f5f7fb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#576cbc] dark:border-[#4a4f5a] dark:text-gray-200 dark:hover:bg-[#3d424d]"
                                >
                                  View
                                </button>
                              ) : applicant.status === "Completed" ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      openApplicantDialog(applicant, "details")
                                    }
                                    className="flex min-h-9 w-full items-center justify-center border-b border-[#e5e7eb] px-2 py-1.5 text-[11px] font-medium text-[#17223e] transition-colors hover:bg-[#f5f7fb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#576cbc] dark:border-[#4a4f5a] dark:text-gray-200 dark:hover:bg-[#3d424d]"
                                  >
                                    View
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openEnrollment(applicant)}
                                    className="flex min-h-9 w-full items-center justify-center border-b border-[#2e9eff] px-2 py-1.5 text-[11px] font-semibold text-[#17223e] outline-none ring-1 ring-inset ring-[#2e9eff] transition-colors hover:bg-[#eff8ff] focus-visible:bg-[#eff8ff] dark:text-gray-200 dark:hover:bg-[#3d424d]"
                                  >
                                    Add Student
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    openApplicantDialog(applicant, "reschedule")
                                  }
                                  className="flex min-h-9 w-full items-center justify-center px-2 py-1.5 text-[11px] font-medium text-[#17223e] transition-colors hover:bg-[#f5f7fb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#576cbc] dark:text-gray-200 dark:hover:bg-[#3d424d]"
                                >
                                  Reschedule
                                </button>
                              )}
                              {applicant.status !== "Cancelled" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setApplicantToCancel(applicant);
                                    setActionMenuFor(null);
                                  }}
                                  className="flex min-h-9 w-full items-center justify-center border-t border-[#e5e7eb] px-2 py-1.5 text-[11px] font-medium text-[#D34645] transition-colors hover:bg-[#fef2f2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D34645] dark:border-[#4a4f5a] dark:text-[#ed8585] dark:hover:bg-[#3d424d]"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

      </section>
</div>

      <div className="mt-4">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
      {selectedApplicant && activeDialog === "details" && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeApplicantDialog();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="trial-student-details-title"
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-lg border-2 border-[#5B8FE5] bg-white p-3 text-[#17233c] shadow-2xl sm:p-4 dark:bg-[#252525] dark:text-white"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2
                id="trial-student-details-title"
                className="text-sm font-semibold text-[#111827] dark:text-white"
              >
                Student Details
              </h2>
              <button
                type="button"
                aria-label="Close student details"
                onClick={closeApplicantDialog}
                className="rounded-full p-1 text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-[#3a3a3a]"
              >
                <X size={15} />
              </button>
            </div>

            <div className="space-y-2">
              <section className="rounded-md border border-[#E5E7EB] p-2.5 dark:border-[#555555]">
                <h3 className="mb-2 text-xs font-medium text-[#1E293B] dark:text-white">
                  Student Information
                </h3>
                <DetailsGrid
                  fields={
                    selectedHasFullStudentInfo
                      ? [
                          ["Student Name", selectedFirstName],
                          ["Last Name", selectedLastName],
                          [
                            "Email",
                            studentEmail(selectedApplicant.studentName),
                          ],
                          ["Mobile Number", "+91 00000 00000"],
                          ["Date of Birth", "02-07-2000"],
                          ["Gender", "Male"],
                          ["City", "Chennai"],
                          ["Current Status", "Student"],
                          ["Degree", "B.Sc Computer Science"],
                        ]
                      : [
                          ["Student Name", selectedFirstName],
                          ["Last Name", selectedLastName],
                          [
                            "Email",
                            studentEmail(selectedApplicant.studentName),
                          ],
                          ["Mobile Number", "+91 00000 00000"],
                          ["Date of Birth", "02-07-2000"],
                          ["Gender", "Male"],
                          ["City", "Chennai"],
                          ["Whatsapp Number", "+91 00000 00000"],
                        ]
                  }
                />
              </section>

              {selectedIsRescheduled ? (
                <>
                  <section className="rounded-md border border-[#E5E7EB] p-2.5 dark:border-[#555555]">
                    <h3 className="mb-2 text-xs font-medium text-[#1E293B] dark:text-white">
                      First Trial Class Details
                    </h3>
                    <DetailsGrid
                      fields={[
                        [
                          "First Assign Teacher",
                          selectedApplicant.firstTrialTeacher ||
                            selectedApplicant.teacher,
                        ],
                        [
                          "First Trial Mode",
                          selectedApplicant.firstTrialMode ||
                            selectedApplicant.mode,
                        ],
                        [
                          "First Trial Date",
                          formatDate(
                            selectedApplicant.firstTrialDate ||
                              selectedApplicant.date,
                          ),
                        ],
                        [
                          "Scheduled Time",
                          formatDisplayTime(
                            selectedApplicant.firstTrialFromTime ||
                              selectedApplicant.fromTime,
                            selectedApplicant.firstTrialToTime ||
                              selectedApplicant.toTime,
                          ),
                        ],
                        [
                          "Reason",
                          selectedApplicant.firstTrialReason ||
                            selectedApplicant.rescheduleNotes ||
                            selectedApplicant.rescheduleReason ||
                            "Student was unavailable to attend.",
                        ],
                      ]}
                    />
                  </section>
                  <section className="rounded-md border border-[#E5E7EB] p-2.5 dark:border-[#555555]">
                    <h3 className="mb-2 text-xs font-medium text-[#1E293B] dark:text-white">
                      Rescheduled Trial Information
                    </h3>
                    <DetailsGrid
                      fields={[
                        ["Assigned Teacher", selectedApplicant.teacher],
                        ["Trial Mode", selectedApplicant.mode],
                        ["Trial Date", formatDate(selectedApplicant.date)],
                        [
                          "Trial Time",
                          formatDisplayTime(
                            selectedApplicant.fromTime,
                            selectedApplicant.toTime,
                          ),
                        ],
                        [
                          "Rescheduled By",
                          selectedApplicant.rescheduledBy || "Academy Coach",
                        ],
                      ]}
                    />
                  </section>
                </>
              ) : selectedIsCompleted ? (
                <>
                  <section className="rounded-md border border-[#E5E7EB] p-2.5 dark:border-[#555555]">
                    <h3 className="mb-2 text-xs font-medium text-[#1E293B] dark:text-white">
                      Completed Trial Information
                    </h3>
                    <DetailsGrid
                      fields={[
                        ["Trial Mode", selectedApplicant.mode],
                        ["Scheduled Date", formatDate(selectedApplicant.date)],
                        [
                          "Trial Time",
                          formatDisplayTime(
                            selectedApplicant.fromTime,
                            selectedApplicant.toTime,
                          ),
                        ],
                        ["Attendance Status", "Attended"],
                        ["Assigned Teacher", selectedApplicant.teacher],
                      ]}
                    />
                  </section>

                  <section className="rounded-md border border-[#E5E7EB] p-2.5 dark:border-[#555555]">
                    <h3 className="mb-2 text-xs font-medium text-[#1E293B] dark:text-white">
                      Student Feedback
                    </h3>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="text-[10px] font-medium text-[#526078] dark:text-gray-300">
                        Excellent
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          className="text-sm leading-none tracking-wide"
                          aria-label={`${selectedApplicant.feedbackRating ?? 4} out of 5 stars`}
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <span
                              key={star}
                              className={
                                star <= (selectedApplicant.feedbackRating ?? 4)
                                  ? "text-[#F5B942]"
                                  : "text-[#CBD5E1]"
                              }
                            >
                              ★
                            </span>
                          ))}
                        </span>
                        <span className="rounded-full bg-[#FFF3D8] px-2 py-1 text-[9px] font-medium text-[#D97706] dark:bg-[#534634] dark:text-[#F0AD4E]">
                          {selectedApplicant.feedbackLevel || "Interested"}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="mt-1 rounded bg-[#F3F4F6] px-2 py-1.5 text-[10px] text-[#526078] dark:bg-[#343434] dark:text-gray-300">
                        {selectedApplicant.feedbackComment ||
                          "The trial session was helpful. I would like to join the course."}
                      </div>
                    </div>
                  </section>

                  <section className="rounded-md border border-[#E5E7EB] p-2.5 dark:border-[#555555]">
                    <h3 className="mb-2 text-xs font-medium text-[#1E293B] dark:text-white">
                      Teacher Review of Student
                    </h3>
                    <DetailsGrid
                      fields={[
                        ["Participation", selectedApplicant.participation || "Good"],
                        [
                          "Understanding",
                          selectedApplicant.understanding || "Very Good",
                        ],
                        ["Level", selectedApplicant.studentLevel || "High"],
                      ]}
                    />
                    <div className="mt-2">
                      <div className="text-[10px] font-medium text-[#26334D] dark:text-[#D6D6D6]">
                        Teacher Remarks
                      </div>
                      <div className="mt-1 rounded bg-[#F3F4F6] px-2 py-1.5 text-[10px] text-[#526078] dark:bg-[#343434] dark:text-gray-300">
                        {selectedApplicant.teacherRemarks ||
                          "Student was attentive, participated in the session, and understood the introductory topics."}
                      </div>
                    </div>
                  </section>
                </>
              ) : selectedIsNotAttended ? (
                <>
                  <section className="rounded-md border border-[#E5E7EB] p-2.5 dark:border-[#555555]">
                    <h3 className="mb-2 text-xs font-medium text-[#1E293B] dark:text-white">
                      Trial &amp; Teacher Information
                    </h3>
                    <DetailsGrid
                      fields={[
                        ["Trial Mode", selectedApplicant.mode],
                        ["Assigned Teacher", selectedApplicant.teacher],
                        ["Scheduled Date", formatDate(selectedApplicant.date)],
                        [
                          "Scheduled Time",
                          formatDisplayTime(
                            selectedApplicant.fromTime,
                            selectedApplicant.toTime,
                          ),
                        ],
                      ]}
                    />
                  </section>
                  <section className="rounded-md border border-[#E5E7EB] p-2.5 dark:border-[#555555]">
                    <h3 className="mb-2 text-xs font-medium text-[#1E293B] dark:text-white">
                      Reason for Not Attending
                    </h3>
                    <DetailsGrid
                      fields={[["Attendance Status", selectedApplicant.status]]}
                    />
                    <div className="mt-2 grid grid-cols-1 gap-3 rounded bg-[#F3F4F6] p-2 dark:bg-[#343434] sm:grid-cols-3">
                      <div>
                        <div className="text-[10px] font-medium text-[#26334D] dark:text-[#D6D6D6]">
                          Reported By
                        </div>
                        <div className="mt-1 text-[10px] text-[#526078] dark:text-gray-300">
                          {selectedApplicant.reportedBy || "Teacher"}
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="text-[10px] font-medium text-[#26334D] dark:text-[#D6D6D6]">
                          Reason
                        </div>
                        <div className="mt-1 text-[10px] text-[#526078] dark:text-gray-300">
                          {selectedApplicant.attendanceReason ||
                            "Student was unavailable due to a personal commitment."}
                        </div>
                      </div>
                    </div>
                  </section>
                </>
              ) : (
                <>
                  {selectedApplicant.status === "Pending" && (
                    <section className="rounded-md border border-[#E5E7EB] p-2.5 dark:border-[#555555]">
                      <h3 className="mb-2 text-xs font-medium text-[#1E293B] dark:text-white">
                        Professional Information
                      </h3>
                      <DetailsGrid
                        fields={[
                          ["Current Status", "Student"],
                          ["Qualification", "UG"],
                          ["Degree", "B.Sc Computer Science"],
                          ["Specialization", "Computer Science"],
                          [
                            "Institution Name",
                            "ABC College of Arts & Science",
                          ],
                          ["Expected Graduation Year", "2027"],
                        ]}
                      />
                    </section>
                  )}

                  <section className="rounded-md border border-[#E5E7EB] p-2.5 dark:border-[#555555]">
                    <h3 className="mb-2 text-xs font-medium text-[#1E293B] dark:text-white">
                      {selectedIsScheduled
                        ? "Scheduled Trial Information"
                        : "Trial Information"}
                    </h3>
                    <DetailsGrid
                      fields={[
                        ["Course Name", selectedApplicant.course],
                        [
                          "Application Date",
                          formatDate(selectedApplicant.date),
                        ],
                        ["Trial Mode", selectedApplicant.mode],
                        ["Scheduled Date", formatDate(selectedApplicant.date)],
                        [
                          "Scheduled Time",
                          formatDisplayTime(
                            selectedApplicant.fromTime,
                            selectedApplicant.toTime,
                          ),
                        ],
                      ]}
                    />
                  </section>

                  {selectedIsScheduled && (
                    <section className="rounded-md border border-[#E5E7EB] p-2.5 dark:border-[#555555]">
                      <h3 className="mb-2 text-xs font-medium text-[#1E293B] dark:text-white">
                        Assigned Teacher Information
                      </h3>
                      <DetailsGrid
                        fields={[
                          ["Teacher Name", selectedApplicant.teacher],
                          [
                            "Teacher Email",
                            teacherEmail(selectedApplicant.teacher),
                          ],
                          ["Assigned By", "Academy Coach"],
                          [
                            "Assigned Date",
                            formatDate(selectedApplicant.date),
                          ],
                        ]}
                      />
                    </section>
                  )}
                </>
              )}
            </div>
            <div className="mt-3 flex justify-end border-t border-[#E5E7EB] pt-2 dark:border-[#555555]">
              <button
                type="button"
                onClick={closeApplicantDialog}
                className="rounded-md border border-[#576CBC] px-4 py-1.5 text-xs font-medium text-[#576CBC] hover:bg-[#576CBC]/5 dark:text-[#A9B6F0]"
              >
                Cancel
              </button>
            </div>
          </section>
        </div>
      )}

      {selectedApplicant && activeDialog === "assign" && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeApplicantDialog();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="assign-trial-teacher-title"
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-lg border-2 border-[#5B8FE5] bg-white p-3 text-[#17233c] shadow-2xl sm:p-4 dark:bg-[#252525] dark:text-white"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2
                id="assign-trial-teacher-title"
                className="text-sm font-semibold text-[#111827] dark:text-white"
              >
                Assign Teacher
              </h2>
              <button
                type="button"
                aria-label="Close assign teacher form"
                onClick={closeApplicantDialog}
                className="rounded-full p-1 text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-[#3a3a3a]"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleAssignTeacher} className="space-y-2">
              <section className="rounded-md bg-[#EDF0FF] p-2.5 dark:bg-[#343B59]">
                <h3 className="mb-2 text-xs font-medium text-[#1E293B] dark:text-white">
                  Student Information
                </h3>
                <dl className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-3">
                  {[
                    ["Student Name", selectedApplicant.studentName],
                    ["Email", studentEmail(selectedApplicant.studentName)],
                    ["Mobile Number", "+91 00000 00000"],
                  ].map(([label, value]) => (
                    <div key={label} className="min-w-0">
                      <dt className="text-[10px] font-medium text-[#26334D] dark:text-[#D6D6D6]">
                        {label}
                      </dt>
                      <dd className="mt-1 truncate text-[10px] text-[#526078] dark:text-gray-300">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className="rounded-md border border-[#E5E7EB] p-2.5 dark:border-[#555555]">
                <h3 className="mb-2 text-xs font-medium text-[#1E293B] dark:text-white">
                  Trial Details
                </h3>
                <dl className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-3">
                  {[
                    ["Course", selectedApplicant.course],
                    ["Trial Mode", selectedApplicant.mode],
                    ["Scheduled Date", formatDate(selectedApplicant.date)],
                    [
                      "Scheduled Time",
                      formatDisplayTime(
                        selectedApplicant.fromTime,
                        selectedApplicant.toTime,
                      ),
                    ],
                  ].map(([label, value]) => (
                    <div key={label} className="min-w-0">
                      <dt className="text-[10px] font-medium text-[#26334D] dark:text-[#D6D6D6]">
                        {label}
                      </dt>
                      <dd className="mt-1 truncate text-[10px] text-[#526078] dark:text-gray-300">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className="space-y-2 rounded-md border border-[#E5E7EB] p-2.5 dark:border-[#555555]">
                <h3 className="text-xs font-medium text-[#1E293B] dark:text-white">
                  Teacher Assignment
                </h3>
                <label className="block text-[10px] font-medium text-[#26334D] dark:text-[#D6D6D6]">
                  Course
                  <select
                    required
                    value={assignmentCourse}
                    onChange={(event) => setAssignmentCourse(event.target.value)}
                    className="mt-1 block h-8 w-full rounded border border-[#D1D5DB] bg-white px-2 text-[10px] font-normal text-[#344054] outline-none focus:border-[#576CBC] dark:border-[#5F5959] dark:bg-[#343434] dark:text-white"
                  >
                    {Array.from(new Set(applicants.map((item) => item.course))).map(
                      (course) => (
                        <option key={course} value={course}>
                          {course}
                        </option>
                      ),
                    )}
                  </select>
                </label>
                <label className="block text-[10px] font-medium text-[#26334D] dark:text-[#D6D6D6]">
                  Select Teacher
                  <select
                    required
                    value={assignmentTeacher}
                    onChange={(event) => setAssignmentTeacher(event.target.value)}
                    className="mt-1 block h-8 w-full rounded border border-[#D1D5DB] bg-white px-2 text-[10px] font-normal text-[#344054] outline-none focus:border-[#576CBC] dark:border-[#5F5959] dark:bg-[#343434] dark:text-white"
                  >
                    <option value="">Select a teacher</option>
                    {["John Matthew", "Sarah Wilson", "David Thomas"].map(
                      (teacher) => (
                        <option key={teacher} value={teacher}>
                          {teacher}
                        </option>
                      ),
                    )}
                  </select>
                </label>
                <label className="block text-[10px] font-medium text-[#26334D] dark:text-[#D6D6D6]">
                  Assignment Notes
                  <textarea
                    value={assignmentNotes}
                    onChange={(event) => setAssignmentNotes(event.target.value)}
                    rows={3}
                    className="mt-1 block w-full resize-y rounded border border-[#D1D5DB] bg-white p-2 text-[10px] font-normal text-[#344054] outline-none focus:border-[#576CBC] dark:border-[#5F5959] dark:bg-[#343434] dark:text-white"
                  />
                </label>
              </section>

              {assignmentError && (
                <p role="alert" className="text-xs text-red-600">
                  {assignmentError}
                </p>
              )}
              <div className="flex justify-end gap-2 border-t border-[#E5E7EB] pt-2 dark:border-[#555555]">
                <button
                  type="button"
                  onClick={closeApplicantDialog}
                  className="rounded-md border border-[#576CBC] px-4 py-1.5 text-xs font-medium text-[#576CBC] hover:bg-[#576CBC]/5 dark:text-[#A9B6F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#576CBC] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#4459A9]"
                >
                  Assign Teacher
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedApplicant && activeDialog === "reschedule" && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeApplicantDialog();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="reschedule-trial-title"
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-lg border-2 border-[#5B8FE5] bg-white p-3 text-[#17233c] shadow-2xl sm:p-4 dark:bg-[#252525] dark:text-white"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2
                id="reschedule-trial-title"
                className="text-sm font-semibold text-[#111827] dark:text-white"
              >
                Reschedule Trial Class
              </h2>
              <button
                type="button"
                aria-label="Close reschedule form"
                onClick={closeApplicantDialog}
                className="rounded-full p-1 text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-[#3a3a3a]"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleRescheduleSubmit} className="space-y-2">
              <section className="rounded-md bg-[#EDF0FF] p-2.5 dark:bg-[#343B59]">
                <h3 className="mb-2 text-xs font-medium text-[#1E293B] dark:text-white">
                  Student &amp; First Trial Details
                </h3>
                <dl className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-3">
                  {[
                    ["Student Name", selectedApplicant.studentName],
                    ["Email", studentEmail(selectedApplicant.studentName)],
                    ["Mobile Number", "+91 00000 00000"],
                    ["Teacher", selectedApplicant.teacher],
                    ["Trial Mode", selectedApplicant.mode],
                    ["Course", selectedApplicant.course],
                    ["Scheduled Date", formatDate(selectedApplicant.date)],
                    [
                      "Scheduled Time",
                      formatDisplayTime(
                        selectedApplicant.fromTime,
                        selectedApplicant.toTime,
                      ),
                    ],
                  ].map(([label, value]) => (
                    <div key={label} className="min-w-0">
                      <dt className="text-[10px] font-medium text-[#26334D] dark:text-[#D6D6D6]">
                        {label}
                      </dt>
                      <dd className="mt-1 truncate text-[10px] text-[#526078] dark:text-gray-300">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              <section className="space-y-2 rounded-md border border-[#E5E7EB] p-2.5 dark:border-[#555555]">
                <h3 className="text-xs font-medium text-[#1E293B] dark:text-white">
                  New Trial Schedule
                </h3>
                <div className="grid grid-cols-1 gap-x-3 gap-y-2 sm:grid-cols-2">
                  <label className="block text-[10px] font-medium text-[#26334D] dark:text-[#D6D6D6]">
                    Trial Mode
                    <select
                      required
                      value={rescheduleMode}
                      onChange={(event) => setRescheduleMode(event.target.value)}
                      className="mt-1 block h-8 w-full rounded border border-[#D1D5DB] bg-white px-2 text-[10px] font-normal text-[#344054] outline-none focus:border-[#576CBC] dark:border-[#5F5959] dark:bg-[#343434] dark:text-white"
                    >
                      <option value="Online">Online</option>
                      <option value="Offline">Offline</option>
                    </select>
                  </label>
                  <label className="block text-[10px] font-medium text-[#26334D] dark:text-[#D6D6D6]">
                    Trial Date
                    <input
                      required
                      type="date"
                      value={rescheduleDate}
                      onChange={(event) => setRescheduleDate(event.target.value)}
                      className="mt-1 block h-8 w-full rounded border border-[#D1D5DB] bg-white px-2 text-[10px] font-normal text-[#344054] outline-none focus:border-[#576CBC] dark:border-[#5F5959] dark:bg-[#343434] dark:text-white"
                    />
                  </label>
                  <label className="block text-[10px] font-medium text-[#26334D] dark:text-[#D6D6D6]">
                    Time Slot
                    <select
                      required
                      value={rescheduleTimeSlot}
                      onChange={(event) =>
                        setRescheduleTimeSlot(event.target.value)
                      }
                      className="mt-1 block h-8 w-full rounded border border-[#D1D5DB] bg-white px-2 text-[10px] font-normal text-[#344054] outline-none focus:border-[#576CBC] dark:border-[#5F5959] dark:bg-[#343434] dark:text-white"
                    >
                      <option value="">Select Available Time</option>
                      {Array.from(
                        new Set(
                          applicants.map(
                            (applicant) =>
                              `${applicant.fromTime}|${applicant.toTime}`,
                          ),
                        ),
                      )
                        .filter((slot) => slot !== "|")
                        .map((slot) => {
                          const [fromTime, toTime] = slot.split("|");
                          return (
                            <option key={slot} value={slot}>
                              {formatDisplayTime(fromTime, toTime)}
                            </option>
                          );
                        })}
                    </select>
                  </label>
                  <label className="block text-[10px] font-medium text-[#26334D] dark:text-[#D6D6D6]">
                    Select Teacher
                    <select
                      required
                      value={rescheduleTeacher}
                      onChange={(event) =>
                        setRescheduleTeacher(event.target.value)
                      }
                      className="mt-1 block h-8 w-full rounded border border-[#D1D5DB] bg-white px-2 text-[10px] font-normal text-[#344054] outline-none focus:border-[#576CBC] dark:border-[#5F5959] dark:bg-[#343434] dark:text-white"
                    >
                      <option value="">Select Teacher</option>
                      {["John Matthew", "Sarah Wilson", "David Thomas"].map(
                        (teacher) => (
                          <option key={teacher} value={teacher}>
                            {teacher}
                          </option>
                        ),
                      )}
                    </select>
                  </label>
                  <label className="block text-[10px] font-medium text-[#26334D] dark:text-[#D6D6D6] sm:col-span-2">
                    Reschedule Reason
                    <select
                      required
                      value={rescheduleReason}
                      onChange={(event) =>
                        setRescheduleReason(event.target.value)
                      }
                      className="mt-1 block h-8 w-full rounded border border-[#D1D5DB] bg-white px-2 text-[10px] font-normal text-[#344054] outline-none focus:border-[#576CBC] dark:border-[#5F5959] dark:bg-[#343434] dark:text-white"
                    >
                      <option value="">Select Reason</option>
                      {[
                        "Student Request",
                        "Teacher Unavailable",
                        "Schedule Conflict",
                        "Other",
                      ].map((reason) => (
                        <option key={reason} value={reason}>
                          {reason}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-[10px] font-medium text-[#26334D] dark:text-[#D6D6D6] sm:col-span-2">
                    Additional Notes
                    <textarea
                      value={rescheduleNotes}
                      onChange={(event) => setRescheduleNotes(event.target.value)}
                      rows={3}
                      className="mt-1 block w-full resize-y rounded border border-[#D1D5DB] bg-white p-2 text-[10px] font-normal text-[#344054] outline-none focus:border-[#576CBC] dark:border-[#5F5959] dark:bg-[#343434] dark:text-white"
                    />
                  </label>
                </div>
              </section>

              {rescheduleError && (
                <p role="alert" className="text-xs text-red-600">
                  {rescheduleError}
                </p>
              )}
              <div className="flex justify-end gap-2 border-t border-[#E5E7EB] pt-2 dark:border-[#555555]">
                <button
                  type="button"
                  onClick={closeApplicantDialog}
                  className="rounded-md border border-[#576CBC] px-4 py-1.5 text-xs font-medium text-[#576CBC] hover:bg-[#576CBC]/5 dark:text-[#A9B6F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-md bg-[#576CBC] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#4459A9]"
                >
                  Reschedule Trial
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {isEnrollmentOpen && selectedApplicant?.status === "Completed" && (
        <CompletedTrialEnrollmentModal
          studentName={selectedApplicant.studentName}
          course={selectedApplicant.course}
          mode={selectedApplicant.mode}
          date={selectedApplicant.date}
          fromTime={selectedApplicant.fromTime}
          toTime={selectedApplicant.toTime}
          teacher={selectedApplicant.teacher}
          onClose={() => {
            setIsEnrollmentOpen(false);
            setSelectedApplicant(null);
          }}
          onSubmit={handleEnrollmentSubmit}
        />
      )}

    

      {isAddStudentOpen && (
        <TrialStudentFormModal
          onClose={() => setIsAddStudentOpen(false)}
          onCreated={handleStudentCreated}
        />
      )}
      {isFilterOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/30 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsFilterOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="trial-filter-title"
            className="w-full max-w-sm rounded-lg bg-white p-5 text-[#17233c] shadow-xl dark:bg-[#252525] dark:text-white"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="trial-filter-title"
                className="text-sm font-semibold text-[#17233c] dark:text-white"
              >
                Filter by
              </h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setIsFilterOpen(false)}
                className="rounded p-1 text-[#a0a6b0] hover:bg-gray-100 dark:hover:bg-[#343434]"
              >
                <X size={15} />
              </button>
            </div>
            <div className="space-y-3">
              <label className="block text-xs font-medium text-[#344054] dark:text-[#D6D6D6]">
                Trial Date
                <input
                  type="date"
                  value={draftFilters.date}
                  onChange={(event) =>
                    setDraftFilters((current) => ({
                      ...current,
                      date: event.target.value,
                    }))
                  }
                  className="mt-1.5 h-9 w-full rounded-md border border-[#d9dce4] px-2.5 text-xs font-normal outline-none focus:border-[#576cbc] dark:border-[#5C5C5C] dark:bg-[#343434] dark:text-white"
                />
              </label>
              <label className="block text-xs font-medium text-[#344054] dark:text-[#D6D6D6]">
                Mode
                <select
                  value={draftFilters.mode}
                  onChange={(event) =>
                    setDraftFilters((current) => ({
                      ...current,
                      mode: event.target.value,
                    }))
                  }
                  className="mt-1.5 h-9 w-full rounded-md border border-[#d9dce4] bg-white px-2.5 text-xs font-normal outline-none focus:border-[#576cbc] dark:border-[#5C5C5C] dark:bg-[#343434] dark:text-white"
                >
                  <option value="All">All</option>
                  {Array.from(new Set(applicants.map((item) => item.mode))).map(
                    (mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ),
                  )}
                </select>
              </label>
              <label className="block text-xs font-medium text-[#344054] dark:text-[#D6D6D6]">
                Course
                <select
                  value={draftFilters.course}
                  onChange={(event) =>
                    setDraftFilters((current) => ({
                      ...current,
                      course: event.target.value,
                    }))
                  }
                  className="mt-1.5 h-9 w-full rounded-md border border-[#d9dce4] bg-white px-2.5 text-xs font-normal outline-none focus:border-[#576cbc] dark:border-[#5C5C5C] dark:bg-[#343434] dark:text-white"
                >
                  <option value="All">All</option>
                  {Array.from(new Set(applicants.map((item) => item.course))).map(
                    (course) => (
                      <option key={course} value={course}>
                        {course}
                      </option>
                    ),
                  )}
                </select>
              </label>
              <label className="block text-xs font-medium text-[#344054] dark:text-[#D6D6D6]">
                Status
                <select
                  value={draftFilters.status}
                  onChange={(event) =>
                    setDraftFilters((current) => ({
                      ...current,
                      status: event.target.value,
                    }))
                  }
                  className="mt-1.5 h-9 w-full rounded-md border border-[#d9dce4] bg-white px-2.5 text-xs font-normal outline-none focus:border-[#576cbc] dark:border-[#5C5C5C] dark:bg-[#343434] dark:text-white"
                >
                  <option value="All">All</option>
                  {Array.from(new Set(applicants.map((item) => item.status))).map(
                    (status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ),
                  )}
                </select>
              </label>
            </div>
            <div className="mt-4 flex justify-end gap-2 border-t border-[#edf0f5] pt-3 dark:border-[#5F5959]">
              <button
                type="button"
                onClick={() => setIsFilterOpen(false)}
                className="rounded-md border border-[#7185d5] px-4 py-2 text-xs font-medium text-[#576cbc] hover:bg-[#f6f7fc] dark:bg-[#292D3A] dark:text-[#A9B6F0] dark:hover:bg-[#343434]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilters(draftFilters);
                  setIsFilterOpen(false);
                }}
                className="rounded-md bg-[#576cbc] px-4 py-2 text-xs font-medium text-white hover:bg-[#4459a9]"
              >
                Submit
              </button>
            </div>
          </section>
        </div>
      )}
    </BaseLayout1>
  );
}