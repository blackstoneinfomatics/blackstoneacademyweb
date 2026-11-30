"use client";

import { useMemo, useState } from "react";
import { ChevronDown, MoreVertical, Search, SlidersHorizontal, X } from "lucide-react";
import Pagination from "@/components/Pagination";
import BaseLayout3 from "@/app/(tenant)/modules/users/supervisor/components/BaseLayout3";
import SupervisorHeader from "../../../../components/supervisorHeader";
import { useParams, useRouter } from "next/navigation";
import { getLeaveRequest } from "../../leaveData";

type ClassStatus = "Need Substitute" | "Assigned" | "Reschedule";

type ClassRecord = {
  id: string;
  date: string;
  time: string;
  batch: string;
  courseName: string;
  subject: string;
  type: "Online" | "Offline";
  status: ClassStatus;
  substituteTeacher: string;
};

const rowTemplates: Omit<ClassRecord, "id">[] = [
  { date: "29 Oct 2026", time: "09:00 - 10:00 AM", batch: "Batch UX-A1", courseName: "Graphic Trainer", subject: "Graphic Design", type: "Offline", status: "Need Substitute", substituteTeacher: "—" },
  { date: "29 Oct 2026", time: "09:00 - 10:00 AM", batch: "Batch UX-A1", courseName: "UI/UX Trainer", subject: "UI/UX Design", type: "Online", status: "Need Substitute", substituteTeacher: "—" },
  { date: "29 Oct 2026", time: "10:00 - 11:00 AM", batch: "Batch UX-A1", courseName: "Graphic Trainer", subject: "Graphic Design", type: "Offline", status: "Need Substitute", substituteTeacher: "—" },
  { date: "30 Oct 2026", time: "09:00 - 10:00 AM", batch: "Batch UX-A1", courseName: "UI/UX Trainer", subject: "UI/UX Design", type: "Online", status: "Assigned", substituteTeacher: "Karthik Raj" },
  { date: "30 Oct 2026", time: "10:00 - 11:00 AM", batch: "Batch UX-A1", courseName: "Graphic Trainer", subject: "Graphic Design", type: "Online", status: "Assigned", substituteTeacher: "Karthik Raj" },
  { date: "30 Oct 2026", time: "11:00 AM - 12:00 PM", batch: "Batch UX-A1", courseName: "Graphic Trainer", subject: "Graphic Design", type: "Online", status: "Need Substitute", substituteTeacher: "—" },
  { date: "31 Oct 2026", time: "09:00 - 10:00 AM", batch: "Batch UX-A1", courseName: "UI/UX Trainer", subject: "UI/UX Design", type: "Offline", status: "Need Substitute", substituteTeacher: "—" },
  { date: "31 Oct 2026", time: "10:00 - 11:00 AM", batch: "Batch UX-A1", courseName: "Graphic Trainer", subject: "Graphic Design", type: "Online", status: "Reschedule", substituteTeacher: "—" },
  { date: "31 Oct 2026", time: "11:00 AM - 12:00 PM", batch: "Batch UX-A1", courseName: "Graphic Trainer", subject: "Graphic Design", type: "Online", status: "Assigned", substituteTeacher: "Karthik Raj" },
  { date: "31 Oct 2026", time: "12:00 - 01:00 PM", batch: "Batch UX-A1", courseName: "Graphic Trainer", subject: "Graphic Design", type: "Offline", status: "Need Substitute", substituteTeacher: "—" },
];

const initialClassRows: ClassRecord[] = Array.from({ length: 50 }, (_, index) => ({
  ...rowTemplates[index % rowTemplates.length],
  id: `CLASS-${index + 1}`,
}));

const substituteTeachers = [
  { name: "Arjun Kumar", subject: "UI/UX Design", employment: "Full Time" },
  { name: "Karthik Raj", subject: "Graphic Design", employment: "Full Time" },
  { name: "Meena S", subject: "UI/UX Design", employment: "Full Time" },
  { name: "Vignesh R", subject: "Graphic Design", employment: "Part Time" },
  { name: "Divya S", subject: "UI/UX Design", employment: "Full Time" },
];
const pageSize = 10;

const classStatusStyles: Record<ClassStatus, string> = {
  "Need Substitute": "bg-[#fff1dc] text-[#c77a00]",
  Assigned: "bg-[#e7f2e7] text-[#378347]",
  Reschedule: "bg-[#e9eef8] text-[#536cbc]",
};

export default function ReassignClassesPage() {
  const { requestId } = useParams<{ requestId: string }>();
  const router = useRouter();
  const request = getLeaveRequest(requestId);
  const [rows, setRows] = useState(initialClassRows);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [filterOpen, setFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [openActionId, setOpenActionId] = useState<string | null>(null);
  const [activeRow, setActiveRow] = useState<ClassRecord | null>(null);
  const [selectedSubstitute, setSelectedSubstitute] = useState("");
  const [substituteSearch, setSubstituteSearch] = useState("");
  const [assignmentAction, setAssignmentAction] = useState("Assign Substitute");

  const filteredRows = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesSearch =
        !query ||
        [row.date, row.batch, row.courseName, row.type, row.status, row.substituteTeacher]
          .some((value) => value.toLowerCase().includes(query));
      const matchesStatus = statusFilter === "All statuses" || row.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [rows, searchText, statusFilter]);
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const visibleRows = filteredRows.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const visibleSubstituteTeachers = substituteTeachers.filter((teacher) =>
    `${teacher.name} ${teacher.subject} ${teacher.employment}`
      .toLowerCase()
      .includes(substituteSearch.trim().toLowerCase()),
  );

  const openAssignment = (row: ClassRecord) => {
    setActiveRow(row);
    setSelectedSubstitute(row.substituteTeacher === "—" ? "" : row.substituteTeacher);
    setSubstituteSearch("");
    setAssignmentAction(row.status === "Assigned" ? "Change Substitute" : "Assign Substitute");
    setOpenActionId(null);
  };

  const assignSubstitute = () => {
    if (!activeRow || !selectedSubstitute) return;
    setRows((currentRows) =>
      currentRows.map((row) =>
        row.id === activeRow.id
          ? { ...row, status: "Assigned", substituteTeacher: selectedSubstitute }
          : row,
      ),
    );
    setActiveRow(null);
  };

  const markForReschedule = (rowId: string) => {
    setRows((currentRows) =>
      currentRows.map((row) =>
        row.id === rowId
          ? { ...row, status: "Reschedule", substituteTeacher: "—" }
          : row,
      ),
    );
    setOpenActionId(null);
  };

  const renderActions = (row: ClassRecord) => (
    <div className="relative flex justify-center">
      <button
        type="button"
        aria-label={`Actions for ${row.courseName}`}
        aria-expanded={openActionId === row.id}
        onClick={() =>
          setOpenActionId((current) => current === row.id ? null : row.id)
        }
        className="rounded p-1 text-[#686d76] hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/10"
      >
        <MoreVertical size={16} />
      </button>
      {openActionId === row.id && (
        <div className="absolute right-0 top-full z-20 w-40 rounded-md border border-gray-100 bg-white py-1 text-left shadow-lg dark:border-[#444] dark:bg-[#303030]">
          <button
            type="button"
            onClick={() => openAssignment(row)}
            className="w-full px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-[#3a3a3a]"
          >
            {row.status === "Assigned" ? "Change Substitute" : "Assign Substitute"}
          </button>
          <button
            type="button"
            onClick={() => markForReschedule(row.id)}
            className="w-full border-t border-gray-100 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 dark:border-[#444] dark:text-gray-200 dark:hover:bg-[#3a3a3a]"
          >
            Mark for Reschedule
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

  if (!request) {
    return (
      <BaseLayout3>
        <SupervisorHeader
          currentSection="Leave Management"
          showBackButton
          showBackPath="/modules/users/supervisor/ui/Leavemanagement"
        />
        <main className="min-h-screen bg-[#E7EAF6] p-5 dark:bg-[#252525]">
          <p className="rounded-lg bg-white p-5 text-sm text-gray-600 dark:bg-[#1d1d1d] dark:text-gray-300">
            Leave request not found.
          </p>
        </main>
      </BaseLayout3>
    );
  }

  const submitAssignments = () => {
    const relevantRows = rows.slice(0, request.classesAffected);
    const assignedCount = relevantRows.filter((row) => row.status === "Assigned").length;
    router.push(
      `/modules/users/supervisor/ui/Leavemanagement/review/${encodeURIComponent(request.requestId)}?assignedClasses=${assignedCount}`,
    );
  };

  return (
    <BaseLayout3>
      <SupervisorHeader
        currentSection="Leave Management"
        showBackButton
        showBackPath={`/modules/users/supervisor/ui/Leavemanagement/review/${encodeURIComponent(request.requestId)}`}
      />
      <main className="min-h-screen bg-[#E7EAF6] p-2 dark:bg-[#252525] sm:p-4">
        <h1 className="mb-3 text-lg font-semibold text-[#111c38] dark:text-white">
          Reassign Classes
        </h1>
        <section className="rounded-xl border-[10px] border-[#F2F3FA] bg-[#F2F3FA] p-2 dark:border-[#343434] dark:bg-[#1d1d1d] sm:p-3">
          <div className="grid overflow-hidden rounded-md border border-[#edf0f7] bg-white dark:border-[#404040] dark:bg-[#292929] sm:grid-cols-3">
            <label className="flex h-9 min-w-0 items-center gap-2 border-b border-[#edf0f7] px-3 text-[#8991a1] dark:border-[#404040] sm:border-b-0 sm:border-r">
              <Search size={15} className="shrink-0" />
              <input
                type="search"
                placeholder="Search by keyword"
                value={searchText}
                onChange={(event) => {
                  setSearchText(event.target.value);
                  setCurrentPage(1);
                }}
                className="min-w-0 flex-1 bg-transparent text-xs text-[#26324d] outline-none placeholder:text-[#8991a1] dark:text-gray-200"
              />
            </label>

            <div className="relative border-b border-[#edf0f7] dark:border-[#404040] sm:border-b-0 sm:border-r">
              <button
                type="button"
                aria-expanded={filterOpen}
                onClick={() => setFilterOpen((open) => !open)}
                className="flex h-9 w-full items-center gap-2 px-3 text-left text-xs text-[#667085] hover:bg-[#f8f9fc] dark:text-gray-200 dark:hover:bg-[#333]"
              >
                <SlidersHorizontal size={14} />
                Filter
                <ChevronDown size={13} className="ml-auto" />
              </button>
              {filterOpen && (
                <div className="absolute left-0 z-30 mt-2 w-56 rounded-lg border border-gray-100 bg-white p-3 shadow-lg dark:border-[#444] dark:bg-[#292929]">
                  <label htmlFor="class-status-filter" className="mb-1 block text-xs text-gray-600 dark:text-gray-300">
                    Class status
                  </label>
                  <select
                    id="class-status-filter"
                    value={statusFilter}
                    onChange={(event) => {
                      setStatusFilter(event.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full rounded border border-gray-200 bg-white px-2 py-2 text-xs text-gray-700 dark:border-[#4a4a4a] dark:bg-[#202020] dark:text-gray-200"
                  >
                    <option>All statuses</option>
                    <option>Need Substitute</option>
                    <option>Assigned</option>
                    <option>Reschedule</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter("All statuses");
                      setCurrentPage(1);
                      setFilterOpen(false);
                    }}
                    className="mt-3 text-xs font-medium text-[#576CBC] hover:underline"
                  >
                    Clear filter
                  </button>
                </div>
              )}
            </div>

            <p className="flex h-9 items-center px-3 text-left text-[10px] text-[#858b98]">
              Showing {visibleRows.length} of {filteredRows.length}
            </p>
          </div>

          <div className="hidden lg:block">
            <table className="mt-2 w-full table-fixed border-collapse text-left text-[9px] xl:text-[10px]">
              <colgroup>
                <col className="w-[10%]" />
                <col className="w-[15%]" />
                <col className="w-[18%]" />
                <col className="w-[9%]" />
                <col className="w-[16%]" />
                <col className="w-[22%]" />
                <col className="w-[10%]" />
              </colgroup>
              <thead>
                <tr className="h-9 bg-[#4D6992] text-white">
                  {["Date", "Batch", "Course Name", "Type", "Status", "Substitute Teacher", "Action"].map((heading) => (
                    <th key={heading} className="truncate px-2 font-medium">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row, index) => (
                  <tr
                    key={row.id}
                    className={`h-10 text-[#17213b] dark:text-gray-200 ${
                      index % 2 === 0 ? "bg-white dark:bg-[#222]" : "bg-[#f7f7f7] dark:bg-[#292929]"
                    }`}
                  >
                    <td className="whitespace-nowrap px-2">{row.date}</td>
                    <td className="truncate px-2">{row.batch}</td>
                    <td className="truncate px-2">{row.courseName}</td>
                    <td className={`truncate px-2 font-medium ${row.type === "Online" ? "text-[#536CBC]" : "text-[#00A846]"}`}>
                      {row.type}
                    </td>
                    <td className="px-2">
                      <span className={`inline-flex max-w-full truncate rounded-md px-2 py-1 text-[9px] ${classStatusStyles[row.status]}`}>
                        {row.status}
                      </span>
                    </td>
                    <td className="truncate px-2">{row.substituteTeacher}</td>
                    <td className="px-2">{renderActions(row)}</td>
                  </tr>
                ))}
                {visibleRows.length === 0 && (
                  <tr>
                    <td colSpan={7} className="bg-white px-4 py-10 text-center text-sm text-gray-500 dark:bg-[#222] dark:text-gray-400">
                      No classes match your search or filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-2 grid gap-2 lg:hidden">
            {visibleRows.map((row) => (
              <article
                key={row.id}
                className="rounded-lg border border-gray-100 bg-white p-3 text-[#17213b] shadow-sm dark:border-[#3c3c3c] dark:bg-[#222] dark:text-gray-200"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] text-slate-500 dark:text-gray-400">{row.date} · {row.batch}</p>
                    <p className="truncate text-sm font-medium">{row.courseName}</p>
                    <p className={`text-xs ${row.type === "Online" ? "text-[#536CBC]" : "text-[#00A846]"}`}>{row.type}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-md px-2 py-1 text-[10px] ${classStatusStyles[row.status]}`}>{row.status}</span>
                    {renderActions(row)}
                  </div>
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-gray-400">
                  Substitute teacher: {row.substituteTeacher}
                </p>
              </article>
            ))}
            {visibleRows.length === 0 && (
              <p className="rounded-lg bg-white px-4 py-8 text-center text-sm text-gray-500 dark:bg-[#222] dark:text-gray-400">
                No classes match your search or filter.
              </p>
            )}
          </div>

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={submitAssignments}
              className="h-9 rounded-md bg-[#576CBC] px-6 text-xs font-semibold text-white hover:bg-[#465ba9]"
            >
              Submit
            </button>
          </div>
        </section>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </main>

      {activeRow && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-5"
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveRow(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="assign-substitute-title"
            className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-[#dce2ed] bg-white p-4 shadow-2xl dark:border-[#424242] dark:bg-[#202020] dark:text-gray-100 sm:p-5"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 id="assign-substitute-title" className="text-base font-semibold text-[#111c38] dark:text-white">
                Assign Substitute Teacher
              </h2>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setActiveRow(null)}
                className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:text-gray-300 dark:hover:bg-[#333]"
              >
                <X size={17} />
              </button>
            </div>

            <section className="rounded-xl border border-[#e4e8f0] p-3 sm:p-4 dark:border-[#414141]">
              <h3 className="mb-3 text-base font-medium text-[#111c38] dark:text-white">
                Class To Cover
              </h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 sm:gap-x-6">
                <div>
                  <p className="text-sm font-medium text-[#111c38] dark:text-gray-200">Date</p>
                  <p className="mt-1 text-xs text-[#34415d] dark:text-gray-400">{activeRow.date}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-[#111c38] dark:text-gray-200">Batch</p>
                  <p className="mt-1 text-xs text-[#34415d] dark:text-gray-400">{activeRow.batch}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-[#111c38] dark:text-gray-200">Subject</p>
                  <p className="mt-1 text-xs text-[#34415d] dark:text-gray-400">{activeRow.subject}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-[#111c38] dark:text-gray-200">Time</p>
                  <p className="mt-1 text-xs text-[#34415d] dark:text-gray-400">{activeRow.time}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-[#111c38] dark:text-gray-200">Type</p>
                  <p className={`mt-1 text-xs ${activeRow.type === "Online" ? "text-[#328344]" : "text-[#536cbc]"}`}>
                    {activeRow.type}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-[#111c38] dark:text-gray-200">Absent Teacher</p>
                  <p className="mt-1 text-xs text-[#34415d] dark:text-gray-400">{request.teacherName}</p>
                </div>
              </div>
            </section>

            <section className="mt-3 rounded-xl border border-[#e4e8f0] p-3 sm:p-4 dark:border-[#414141]">
              <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-base font-medium text-[#111c38] dark:text-white">
                  Available Substitute Teachers
                </h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(150px,1fr)_170px]">
                  <label className="flex h-9 min-w-0 items-center gap-2 rounded-md border border-[#e4e8f0] px-3 text-slate-500 shadow-sm dark:border-[#454545]">
                    <Search size={14} className="shrink-0" />
                    <input
                      type="search"
                      value={substituteSearch}
                      onChange={(event) => setSubstituteSearch(event.target.value)}
                      placeholder="Search by keyword"
                      aria-label="Search substitute teachers"
                      className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-slate-400"
                    />
                  </label>
                  <select
                    value={assignmentAction}
                    onChange={(event) => setAssignmentAction(event.target.value)}
                    aria-label="Select assignment action"
                    className="h-9 rounded-md border border-[#e4e8f0] bg-white px-3 text-xs text-[#34415d] shadow-sm dark:border-[#454545] dark:bg-[#292929] dark:text-gray-200"
                  >
                    <option>Assign Substitute</option>
                    <option>Change Substitute</option>
                  </select>
                </div>
              </div>
              <div className="max-h-60 overflow-y-auto">
                {visibleSubstituteTeachers.map((teacher) => (
                  <label
                    key={teacher.name}
                    className="flex cursor-pointer items-center gap-3 rounded-md px-1 py-2 hover:bg-[#f8f9fc] dark:hover:bg-[#2c2c2c] sm:px-2"
                  >
                    <input
                      type="radio"
                      name="substitute-teacher"
                      value={teacher.name}
                      checked={selectedSubstitute === teacher.name}
                      onChange={() => setSelectedSubstitute(teacher.name)}
                      className="h-4 w-4 accent-[#576CBC]"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-medium text-[#111c38] dark:text-gray-100">
                        {teacher.name}
                      </span>
                      <span className="mt-1 flex flex-wrap gap-x-2 text-[10px] text-[#657089] dark:text-gray-400">
                        <span>{teacher.subject}</span>
                        <span className="text-[#328344]">{teacher.employment}</span>
                      </span>
                    </span>
                    <span className="rounded-md bg-[#e8f2e8] px-3 py-1 text-[10px] font-medium text-[#43834b]">
                      Available
                    </span>
                  </label>
                ))}
                {visibleSubstituteTeachers.length === 0 && (
                  <p className="py-6 text-center text-xs text-slate-500 dark:text-gray-400">
                    No available substitute teachers match your search.
                  </p>
                )}
              </div>
            </section>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                disabled={!selectedSubstitute}
                onClick={assignSubstitute}
                className="h-9 rounded-md bg-[#576CBC] px-8 text-sm font-semibold text-white hover:bg-[#465ba9] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Submit
              </button>
            </div>
          </section>
        </div>
      )}
    </BaseLayout3>
  );
}
