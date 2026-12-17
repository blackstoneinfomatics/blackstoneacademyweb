"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  MoreVertical,
  Plus,
  Search,
  Upload,
} from "lucide-react";

type LeaveStatus = "Pending" | "Approved" | "Rejected";
type LeaveRequest = {
  id: string;
  type: string;
  from: string;
  to: string;
  days: number;
  status: LeaveStatus;
};

const initialRequests: LeaveRequest[] = [
  { id: "LV-0239", type: "Casual Leave", from: "12 Nov 2026", to: "12 Nov 2026", days: 1, status: "Pending" },
  { id: "LV-0238", type: "Personal Reasons", from: "20 Nov 2026", to: "20 Nov 2026", days: 1, status: "Approved" },
  { id: "LV-0237", type: "Medical Leave", from: "14 Oct 2026", to: "15 Oct 2026", days: 2, status: "Approved" },
  { id: "LV-0236", type: "Family Emergency", from: "03 Aug 2026", to: "03 Aug 2026", days: 1, status: "Approved" },
  { id: "LV-0235", type: "Casual Leave", from: "20 Jul 2026", to: "20 Jul 2026", days: 1, status: "Approved" },
  { id: "LV-0234", type: "Casual Leave", from: "11 Jun 2026", to: "11 Jun 2026", days: 1, status: "Rejected" },
  { id: "LV-0233", type: "Casual Leave", from: "04 May 2026", to: "04 May 2026", days: 1, status: "Approved" },
  { id: "LV-0232", type: "Casual Leave", from: "09 Apr 2026", to: "09 Apr 2026", days: 1, status: "Approved" },
  { id: "LV-0231", type: "Annual Leave", from: "10 Mar 2026", to: "12 Mar 2026", days: 3, status: "Approved" },
  { id: "LV-0230", type: "Casual Leave", from: "18 Feb 2026", to: "18 Feb 2026", days: 1, status: "Approved" },
];

const leaveRequests: LeaveRequest[] = Array.from({ length: 50 }, (_, index) => {
  const sample = initialRequests[index % initialRequests.length];
  return {
    ...sample,
    id: `LV-${String(239 - index).padStart(4, "0")}`,
  };
});

const pageSize = 10;

const leaveCards = [
  { label: "Total Leave", value: "2", color: "text-[#d97706]" },
  { label: "Leave Taken", value: "1", color: "text-[#ef4444]" },
  { label: "Remaining Leave Balance", value: "1", color: "text-[#173bba]" },
];

const leaveTypes = ["Personal Reasons", "Medical Leave", "Other"] as const;

function getLeaveDays(startDate: string, endDate: string): number {
  if (!startDate || !endDate) {
    return 0;
  }

  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  const difference = end.getTime() - start.getTime();
  return difference < 0 ? 0 : Math.floor(difference / 86400000) + 1;
}

function formatFileSize(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const LeaveManagement = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [openActionId, setOpenActionId] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [applyError, setApplyError] = useState("");
  const [selectedLeaveType, setSelectedLeaveType] =
    useState<(typeof leaveTypes)[number]>("Medical Leave");
  const [startDate, setStartDate] = useState("2026-10-29");
  const [endDate, setEndDate] = useState("2026-10-31");
  const [reason, setReason] = useState(
    "Minor surgery scheduled at Apollo Hospital, Chennai. Doctor has advised three days of rest. Discharge summary attached.",
  );
  const [attachment, setAttachment] = useState<File | null>(null);
  const actionMenuRef = useRef<HTMLDivElement | null>(null);

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase();
    return leaveRequests.filter((request) => {
      const matchesSearch =
        !query ||
        [request.id, request.type, request.from, request.to, request.status].some(
          (value) => value.toLowerCase().includes(query),
        );
      const matchesStatus =
        statusFilter === "All" || request.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / pageSize));
  const pageRequests = filteredRequests.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const lastItem = Math.min(currentPage * pageSize, filteredRequests.length);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  useEffect(() => {
    if (!openActionId) {
      return;
    }

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !actionMenuRef.current?.contains(event.target)
      ) {
        setOpenActionId("");
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenActionId("");
      }
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openActionId]);

  const setPage = (page: number) => {
    setCurrentPage(Math.min(Math.max(1, page), totalPages));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[16px] font-semibold text-[#101828] dark:text-white">
          Leave Management
        </h2>
        <button
          type="button"
          onClick={() => {
            setApplyError("");
            setIsApplyOpen(true);
          }}
          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#576cbc] px-3 text-[11px] font-medium text-white hover:bg-[#465ba8]"
        >
          <Plus aria-hidden="true" size={14} />
          Apply for Leave
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {leaveCards.map((card) => (
          <section
            key={card.label}
            className="rounded-lg bg-white px-3 py-2.5 dark:bg-[#30343f]"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] text-[#475467] dark:text-gray-300">
                {card.label}
              </p>
              <p className="text-[10px] text-[#667085] dark:text-gray-400">
                This Month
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
            <span className="sr-only">Search leave requests</span>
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
              aria-label="Filter leave status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
            >
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </label>
          <div className="hidden h-9 flex-1 items-center border-l border-[#e5e7eb] px-4 text-[12px] text-[#8b8b8b] dark:border-[#4a4f5a] sm:flex">
            Showing {lastItem} Of {filteredRequests.length}
          </div>
        </div>

        <div className="mt-1 overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="bg-[#49658d] text-white">
                {["Request ID", "Leave Type", "From", "To", "Days", "Status", "Action"].map(
                  (heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-3 py-3 text-[10px] font-medium"
                    >
                      {heading}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {pageRequests.length ? (
                pageRequests.map((request, index) => (
                  <tr
                    key={request.id}
                    className={
                      index % 2 === 0
                        ? "bg-white dark:bg-[#30343f]"
                        : "bg-[#f6f6f6] dark:bg-[#292d37]"
                    }
                  >
                    <td className="whitespace-nowrap px-3 py-3 text-[10px] text-[#17223e] dark:text-gray-300">
                      {request.id}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-[10px] text-[#17223e] dark:text-gray-300">
                      {request.type}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-[10px] text-[#17223e] dark:text-gray-300">
                      {request.from}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-[10px] text-[#17223e] dark:text-gray-300">
                      {request.to}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-[10px] text-[#17223e] dark:text-gray-300">
                      {request.days}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <span
                        className={`inline-flex min-w-[62px] justify-center rounded-md px-2 py-1 text-[9px] font-semibold ${
                          request.status === "Approved"
                            ? "bg-[#e8fbf1] text-[#218838] dark:bg-green-500/10 dark:text-green-400"
                            : request.status === "Pending"
                              ? "bg-[#fff4e5] text-[#d97706] dark:bg-amber-500/10 dark:text-amber-400"
                              : "bg-[#fce9e9] text-[#ef2929] dark:bg-red-500/10 dark:text-red-400"
                        }`}
                      >
                        {request.status}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-center">
                      <div className="relative inline-block">
                        <button
                          type="button"
                          aria-label={`Actions for leave request ${request.id}`}
                          aria-expanded={openActionId === request.id}
                          onClick={() =>
                            setOpenActionId((current) =>
                              current === request.id ? "" : request.id,
                            )
                          }
                          className="inline-flex h-7 w-7 items-center justify-center rounded text-[#626870] hover:bg-[#e6e9ef] dark:text-gray-300 dark:hover:bg-[#454a57]"
                        >
                          <MoreVertical aria-hidden="true" size={15} />
                        </button>
                        {openActionId === request.id && (
                          <div
                            ref={actionMenuRef}
                            className="absolute right-0 z-20 mt-1 min-w-[120px] rounded-md border border-[#e1e5ee] bg-white py-1 text-left shadow-lg dark:border-[#4a4f5a] dark:bg-[#30343f]"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedRequest(request);
                                setOpenActionId("");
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
                    colSpan={7}
                    className="p-8 text-center text-[12px] text-gray-500 dark:text-gray-400"
                  >
                    No leave requests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <nav
        aria-label="Leave requests pagination"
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

      {isApplyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsApplyOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="apply-leave-title"
            className="w-full max-w-3xl rounded-lg bg-white p-4 shadow-xl dark:bg-[#30343f] sm:p-5"
          >
            <h2
              id="apply-leave-title"
              className="text-[16px] font-semibold text-[#101828] dark:text-white"
            >
              Apply for Leave
            </h2>
            <form
              className="mt-4"
              onSubmit={(event) => {
                event.preventDefault();
                setApplyError("Leave request submission is not connected yet.");
              }}
            >
              <div className="rounded-xl border border-[#e5e7eb] p-3 dark:border-[#4a4f5a]">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {leaveTypes.map((leaveType) => (
                    <button
                      key={leaveType}
                      type="button"
                      aria-pressed={selectedLeaveType === leaveType}
                      onClick={() => setSelectedLeaveType(leaveType)}
                      className={`h-9 rounded-full border text-[12px] font-medium transition-colors ${
                        selectedLeaveType === leaveType
                          ? "border-[#596fc0] bg-[#596fc0] text-white"
                          : "border-[#e1e5ee] bg-white text-[#475467] hover:bg-[#f8f9fc] dark:border-[#5b606b] dark:bg-[#30343f] dark:text-gray-300"
                      }`}
                    >
                      {leaveType}
                    </button>
                  ))}
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block text-[12px] font-medium text-[#344054] dark:text-gray-300">
                    Start Date
                    <input
                      type="date"
                      required
                      value={startDate}
                      onChange={(event) => setStartDate(event.target.value)}
                      className="mt-1 w-full rounded-md border border-[#d0d5dd] bg-white px-2 py-2 text-[11px] font-normal text-[#344054] dark:border-[#5b606b] dark:bg-[#292d37] dark:text-white"
                    />
                  </label>
                  <label className="block text-[12px] font-medium text-[#344054] dark:text-gray-300">
                    End Date
                    <input
                      type="date"
                      required
                      min={startDate || undefined}
                      value={endDate}
                      onChange={(event) => setEndDate(event.target.value)}
                      className="mt-1 w-full rounded-md border border-[#d0d5dd] bg-white px-2 py-2 text-[11px] font-normal text-[#344054] dark:border-[#5b606b] dark:bg-[#292d37] dark:text-white"
                    />
                  </label>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block text-[12px] font-medium text-[#344054] dark:text-gray-300">
                    Total Leave Days
                    <input
                      type="number"
                      readOnly
                      value={getLeaveDays(startDate, endDate)}
                      className="mt-1 w-full rounded-md border border-[#d0d5dd] bg-white px-2 py-2 text-[11px] font-normal text-[#344054] dark:border-[#5b606b] dark:bg-[#292d37] dark:text-white"
                    />
                  </label>
                  <label className="block text-[12px] font-medium text-[#344054] dark:text-gray-300">
                    Leave Balance
                    <input
                      type="text"
                      readOnly
                      value="Casual 4 · Medical 7"
                      className="mt-1 w-full rounded-md border border-transparent bg-[#f2f2f2] px-2 py-2 text-[11px] font-normal text-[#475467] dark:bg-[#292d37] dark:text-gray-300"
                    />
                  </label>
                </div>

                <label className="mt-3 block text-[12px] font-medium text-[#344054] dark:text-gray-300">
                  Reason for leave
                  <textarea
                    required
                    rows={3}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    className="mt-1 w-full resize-none rounded-md border border-[#d0d5dd] bg-white px-2 py-2 text-[12px] font-normal leading-5 text-[#344054] dark:border-[#5b606b] dark:bg-[#292d37] dark:text-white"
                  />
                </label>

                <div className="mt-3">
                  <p className="text-[12px] font-medium text-[#344054] dark:text-gray-300">
                    Attachment
                  </p>
                  <label className="mt-1 flex min-h-[70px] cursor-pointer items-center gap-3 rounded-xl bg-[#f2f2f2] px-4 py-3 dark:bg-[#292d37]">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#596fc0] text-white">
                      <Upload aria-hidden="true" size={19} />
                    </span>
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="text-[12px] font-medium text-[#101828] dark:text-white">
                          Upload Files
                        </span>
                        <span className="text-[9px] text-[#475467] dark:text-gray-400">
                          PDF, DOC, PPT, JPG, PNG
                        </span>
                      </span>
                      <span className="mt-1 block truncate text-[11px] text-[#596fc0] underline">
                        {attachment
                          ? `${attachment.name} · ${formatFileSize(attachment.size)}`
                          : "Choose a file"}
                      </span>
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={(event) =>
                        setAttachment(event.target.files?.[0] ?? null)
                      }
                    />
                  </label>
                </div>
              </div>

              {applyError && (
                <p
                  role="alert"
                  className="mt-2 text-[11px] text-red-600 dark:text-red-400"
                >
                  {applyError}
                </p>
              )}
              <div className="mt-4 flex justify-end">
                <button
                  type="submit"
                  className="rounded-md bg-[#596fc0] px-6 py-2 text-[12px] font-semibold text-white hover:bg-[#465ba8]"
                >
                  Submit
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedRequest(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="leave-details-title"
            className="w-full max-w-sm rounded-lg bg-white p-5 shadow-xl dark:bg-[#30343f]"
          >
            <h2
              id="leave-details-title"
              className="text-sm font-semibold text-[#010e30] dark:text-white"
            >
              Leave Request Details
            </h2>
            <dl className="mt-4 space-y-3 text-[12px]">
              {[
                ["Request ID", selectedRequest.id],
                ["Leave Type", selectedRequest.type],
                ["From", selectedRequest.from],
                ["To", selectedRequest.to],
                ["Days", String(selectedRequest.days)],
                ["Status", selectedRequest.status],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-gray-500 dark:text-gray-400">{label}</dt>
                  <dd className="text-right text-[#17223e] dark:text-gray-200">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            <button
              type="button"
              onClick={() => setSelectedRequest(null)}
              className="mt-5 w-full rounded-md bg-[#49658d] px-3 py-2 text-[12px] font-medium text-white hover:bg-[#3c577d]"
            >
              Close
            </button>
          </section>
        </div>
      )}
    </div>
  );
};

export default LeaveManagement;
