"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  MoreVertical,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import Pagination from "@/components/Pagination";
import BaseLayout3 from "@/app/(tenant)/modules/users/supervisor/components/BaseLayout3";
import SupervisorHeader from "../../components/supervisorHeader";
import { useRouter } from "next/navigation";
import { leaveRequests, type LeaveRequest, type LeaveStatus } from "./leaveData";

const statusStyles: Record<LeaveStatus, string> = {
  Pending: "bg-[#fff4df] text-[#c77a00] dark:bg-[#45371f] dark:text-[#f3c36c]",
  Approved: "bg-[#eaf8ed] text-[#328344] dark:bg-[#173c25] dark:text-[#89d99d]",
  Rejected: "bg-[#f9e5e5] text-[#d84a4a] dark:bg-[#462323] dark:text-[#f39a9a]",
  Cancelled: "bg-[#e8f0f3] text-[#577c8a] dark:bg-[#273b42] dark:text-[#a7c7d2]",
};

const pageSize = 10;

export default function LeaveManagementPage() {
  const router = useRouter();
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [typeFilter, setTypeFilter] = useState("All types");
  const [filterOpen, setFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [openActionId, setOpenActionId] = useState<string | null>(null);

  const filteredRequests = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return leaveRequests.filter((request) => {
      const matchesSearch =
        !query ||
        [
          request.requestId,
          request.teacherName,
          request.courseName,
          request.classType,
          request.leaveType,
          request.status,
        ].some((value) => value.toLowerCase().includes(query));
      const matchesStatus =
        statusFilter === "All statuses" || request.status === statusFilter;
      const matchesType = typeFilter === "All types" || request.classType === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [searchText, statusFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const visibleRequests = filteredRequests.slice(startIndex, startIndex + pageSize);

  const changeFilters = (status: string, type: string) => {
    setStatusFilter(status);
    setTypeFilter(type);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    changeFilters("All statuses", "All types");
    setFilterOpen(false);
  };

  const renderActions = (request: LeaveRequest) => (
    <div className="relative flex justify-center">
      <button
        type="button"
        aria-label={`Actions for request ${request.requestId}`}
        aria-expanded={openActionId === request.requestId}
        onClick={() =>
          setOpenActionId((current) =>
            current === request.requestId ? null : request.requestId,
          )
        }
        className="rounded p-1 text-[#686d76] hover:bg-black/5 dark:text-gray-300 dark:hover:bg-white/10"
      >
        <MoreVertical size={16} />
      </button>
      {openActionId === request.requestId && (
        <div className="absolute right-0 top-full z-20 w-36 rounded-md border border-gray-100 bg-white py-1 text-left shadow-lg dark:border-[#444] dark:bg-[#303030]">
          <button
            type="button"
            onClick={() => {
              router.push(
                `/modules/users/supervisor/ui/Leavemanagement/review/${encodeURIComponent(request.requestId)}`,
              );
              setOpenActionId(null);
            }}
            className="w-full px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-[#3a3a3a]"
          >
            Review Request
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
    <BaseLayout3>
      <SupervisorHeader currentSection="Leave Management" />
      <main className="min-h-screen bg-[#E7EAF6] px-2 pb-8 pt-2 dark:bg-[#252525] sm:px-4">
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
                <div className="absolute right-0 z-30 mt-2 w-56 rounded-lg border border-gray-100 bg-white p-3 shadow-lg dark:border-[#444] dark:bg-[#292929]">
                  <label htmlFor="leave-status-filter" className="mb-1 block text-xs text-gray-600 dark:text-gray-300">
                    Status
                  </label>
                  <select
                    id="leave-status-filter"
                    value={statusFilter}
                    onChange={(event) => changeFilters(event.target.value, typeFilter)}
                    className="mb-3 w-full rounded border border-gray-200 bg-white px-2 py-2 text-xs text-gray-700 dark:border-[#4a4a4a] dark:bg-[#202020] dark:text-gray-200"
                  >
                    <option>All statuses</option>
                    <option>Pending</option>
                    <option>Approved</option>
                    <option>Rejected</option>
                    <option>Cancelled</option>
                  </select>
                  <label htmlFor="leave-type-filter" className="mb-1 block text-xs text-gray-600 dark:text-gray-300">
                    Class type
                  </label>
                  <select
                    id="leave-type-filter"
                    value={typeFilter}
                    onChange={(event) => changeFilters(statusFilter, event.target.value)}
                    className="w-full rounded border border-gray-200 bg-white px-2 py-2 text-xs text-gray-700 dark:border-[#4a4a4a] dark:bg-[#202020] dark:text-gray-200"
                  >
                    <option>All types</option>
                    <option>Online</option>
                    <option>Offline</option>
                  </select>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="mt-3 text-xs font-medium text-[#576CBC] hover:underline"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </div>

            <p className="flex h-9 items-center px-3 text-left text-[10px] text-[#858b98]">
              Showing {visibleRequests.length} of {filteredRequests.length}
            </p>
          </div>

          <div className="hidden lg:block">
            <table className="w-full table-fixed border-collapse text-left text-[9px] xl:text-[10px]">
              <colgroup>
                <col className="w-[7%]" />
                <col className="w-[12%]" />
                <col className="w-[12%]" />
                <col className="w-[6%]" />
                <col className="w-[10%]" />
                <col className="w-[8%]" />
                <col className="w-[8%]" />
                <col className="w-[5%]" />
                <col className="w-[9%]" />
                <col className="w-[8%]" />
                <col className="w-[8%]" />
                <col className="w-[7%]" />
              </colgroup>
              <thead>
                <tr className="h-9 bg-[#4D6992] text-white">
                  {[
                    "Request ID",
                    "Teacher Name",
                    "Course Name",
                    "Type",
                    "Leave Type",
                    "From Date",
                    "To Date",
                    "Days",
                    "Classes Affected",
                    "Requested",
                    "Status",
                    "Action",
                  ].map((heading) => (
                    <th key={heading} className="truncate px-1.5 font-medium">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleRequests.map((request, index) => (
                  <tr
                    key={request.requestId}
                    className={`h-9 text-[#17213b] dark:text-gray-200 ${
                      index % 2 === 0
                        ? "bg-white dark:bg-[#222]"
                        : "bg-[#f7f7f7] dark:bg-[#292929]"
                    }`}
                  >
                    <td className="truncate px-1.5">{request.requestId}</td>
                    <td className="truncate px-1.5">{request.teacherName}</td>
                    <td className="truncate px-1.5">{request.courseName}</td>
                    <td className={`truncate px-1.5 font-medium ${request.classType === "Online" ? "text-[#536CBC]" : "text-[#00A846]"}`}>
                      {request.classType}
                    </td>
                    <td className="truncate px-1.5">{request.leaveType}</td>
                    <td className="whitespace-nowrap px-1.5">{request.fromDate}</td>
                    <td className="whitespace-nowrap px-1.5">{request.toDate}</td>
                    <td className="truncate px-1.5">{request.days}</td>
                    <td className={`whitespace-nowrap px-1.5 ${request.classesAffected > 5 ? "text-[#e35b55]" : "text-[#4b9959]"}`}>
                      {request.classesAffected} classes
                    </td>
                    <td className="whitespace-nowrap px-1.5">{request.requestedDate}</td>
                    <td className="px-1.5">
                      <span className={`inline-flex max-w-full justify-center truncate rounded-md px-2 py-1 text-[9px] ${statusStyles[request.status]}`}>
                        {request.status}
                      </span>
                    </td>
                    <td className="px-1.5">{renderActions(request)}</td>
                  </tr>
                ))}
                {visibleRequests.length === 0 && (
                  <tr>
                    <td colSpan={12} className="bg-white px-4 py-10 text-center text-sm text-gray-500 dark:bg-[#222] dark:text-gray-400">
                      No leave requests match your search or filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="grid gap-2 lg:hidden">
            {visibleRequests.map((request) => (
              <article
                key={request.requestId}
                className="rounded-lg border border-gray-100 bg-white p-3 text-[#17213b] shadow-sm dark:border-[#3c3c3c] dark:bg-[#222] dark:text-gray-200"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] text-slate-500 dark:text-gray-400">{request.requestId}</p>
                    <p className="truncate text-sm font-medium">{request.teacherName}</p>
                    <p className="truncate text-xs text-slate-500 dark:text-gray-400">
                      {request.courseName} · {request.leaveType}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className={`rounded-md px-2 py-1 text-[10px] ${statusStyles[request.status]}`}>
                      {request.status}
                    </span>
                    {renderActions(request)}
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs sm:grid-cols-3">
                  <LeaveField label="Type" value={request.classType} />
                  <LeaveField label="From" value={request.fromDate} />
                  <LeaveField label="To" value={request.toDate} />
                  <LeaveField label="Days" value={request.days} />
                  <LeaveField label="Classes affected" value={`${request.classesAffected} classes`} />
                  <LeaveField label="Requested" value={request.requestedDate} />
                </div>
              </article>
            ))}
            {visibleRequests.length === 0 && (
              <p className="rounded-lg bg-white px-4 py-8 text-center text-sm text-gray-500 dark:bg-[#222] dark:text-gray-400">
                No leave requests match your search or filters.
              </p>
            )}
          </div>
        </section>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </main>

    </BaseLayout3>
  );
}

function LeaveField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-[10px] text-slate-500 dark:text-gray-400">{label}</p>
      <p className="truncate text-xs font-medium">{value}</p>
    </div>
  );
}
