"use client";

import {
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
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
  Plus,
  Search,
  SlidersHorizontal,
  Upload,
  X,
} from "lucide-react";
import axios from "axios";
import { toast } from "react-toastify";
import { createPortal } from "react-dom";
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";

type LeaveStatus = "Pending" | "Approved" | "Rejected" | "Cancelled";
type LeaveImpactItem = Record<string, unknown>;
type LeaveSummaryImpactResponse = {
  _id: string;
  employeeId?: string;
  fromDate?: string;
  toDate?: string;
  leaveStatus?: string;
  leaveType?: string;
  reason?: string;
  status?: string;
  impact: {
    leaveDaysCount: number;
    meetings: {
      count: number;
      items: LeaveImpactItem[];
    };
    classSchedules: {
      count: number;
      items: LeaveImpactItem[];
    };
  };
  [key: string]: unknown;
};
type CancelLeaveRequestResponse = {
  message: string;
  data: {
    _id: string;
    leaveStatus?: string;
    status?: string;
    employeeId?: string;
    fromDate?: string;
    toDate?: string;
    leaveType?: string;
    reason?: string;
    [key: string]: unknown;
  };
};
type LeaveRequest = {
  id: string;
  updateId?: string;
  type: string;
  typeValue: string;
  fromDate: string;
  toDate: string;
  from: string;
  to: string;
  days: number;
  duration: string;
  reason: string;
  status: LeaveStatus;
  submittedTo: string;
  approvedBy: string;
  approvedDate: string;
  rejectedBy: string;
  rejectedDate: string;
  affectedMeetings?: number;
  affectedInterviews?: number;
};
type LeaveFilters = {
  fromDate: string;
  toDate: string;
  leaveType: string;
  status: string;
};
type LeaveApiErrorResponse = {
  message?: string;
  error?: string | {
    formErrors?: string[];
    fieldErrors?: Record<string, string[]>;
  };
};
type LeaveSummaryItem = {
  _id?: string;
  summaryId?: string;
  requestId?: string;
  employeeId?: string;
  fromDate?: string;
  toDate?: string;
  leaveStatus?: string;
  leaveType?: string;
  status?: string;
  reason?: string;
  approvedName?: string;
  approvedBy?: string;
  approvedDate?: string;
  rejectedName?: string;
  rejectedBy?: string;
  rejectedDate?: string;
  submittedTo?: string;
  updatedDate?: string;
  leaveDuration?: string;
  duration?: string;
  approvedDays?: number | string;
  affectedMeetings?: number;
  affectedInterviews?: number;
};
type LeaveSummaryListResponse = {
  totalCount?: number;
  leavesummary?: LeaveSummaryItem[];
};
type LeaveCardSummary = {
  totalApplication?: number | string;
  pending?: number | string;
  approved?: number | string;
  rejected?: number | string;
};
type LeaveCardResponse = LeaveCardSummary & {
  data?: LeaveCardSummary;
};

function formatLeaveImpactItem(
  item: LeaveImpactItem,
  fallback: string,
): string {
  for (const field of [
    "title",
    "name",
    "subject",
    "meetingTitle",
    "scheduleTitle",
    "className",
    "courseName",
    "description",
  ]) {
    const value = item[field];
    if (typeof value === "string" && value.trim()) return value;
  }

  const values = Object.entries(item)
    .filter(
      ([key, value]) =>
        !["_id", "id", "__v"].includes(key) &&
        (typeof value === "string" || typeof value === "number"),
    )
    .map(([key, value]) => `${key}: ${String(value)}`);
  return values.length ? values.join(" · ") : fallback;
}

const pageSize = 10;

const leaveTypes = [
  { value: "CASUAL", label: "Casual Leave" },
  { value: "SICK", label: "Medical Leave" },
  { value: "PAID", label: "Paid Leave" },
] as const;

const createEmptyLeaveFilters = (): LeaveFilters => ({
  fromDate: "",
  toDate: "",
  leaveType: "All",
  status: "All",
});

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

function formatRequestDate(value: string): string {
  const dateOnly = value.slice(0, 10);
  const date = new Date(`${dateOnly}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

function getLeaveTypeLabel(value?: string): string {
  const normalizedValue = value?.toUpperCase();
  return (
    leaveTypes.find((leaveType) => leaveType.value === normalizedValue)?.label ||
    value ||
    "Leave"
  );
}

function getLeaveStatusLabel(value?: string): LeaveStatus {
  switch (value?.toUpperCase()) {
    case "APPROVED":
      return "Approved";
    case "REJECTED":
    case "REJECT":
      return "Rejected";
    case "CANCELLED":
    case "CANCELED":
      return "Cancelled";
    default:
      return "Pending";
  }
}

function mapLeaveSummary(item: LeaveSummaryItem): LeaveRequest {
  const from = item.fromDate || "";
  const to = item.toDate || "";
  const days = from && to ? getLeaveDays(from.slice(0, 10), to.slice(0, 10)) : 0;
  const status = getLeaveStatusLabel(item.leaveStatus || item.status);

  return {
    id: item.requestId || item.summaryId || item._id || "—",
    updateId: item._id,
    type: getLeaveTypeLabel(item.leaveType),
    typeValue: item.leaveType?.toUpperCase() || "",
    fromDate: from.slice(0, 10),
    toDate: to.slice(0, 10),
    from: from ? formatRequestDate(from) : "—",
    to: to ? formatRequestDate(to) : "—",
    days,
    duration:
      item.duration ||
      item.leaveDuration ||
      (days === 0 ? "—" : days === 1 ? "Full Day" : `${days} Days`),
    reason: item.reason || "—",
    status,
    submittedTo: item.submittedTo || "Admin",
    approvedBy: item.approvedName || item.approvedBy || "",
    approvedDate: item.approvedDate || item.updatedDate || "",
    rejectedBy:
      item.rejectedName ||
      item.rejectedBy ||
      item.approvedName ||
      item.approvedBy ||
      "",
    rejectedDate: item.rejectedDate || item.updatedDate || "",
    affectedMeetings: item.affectedMeetings,
    affectedInterviews: item.affectedInterviews,
  };
}

function getLeaveApiErrorMessage(
  error: unknown,
  action: "summary" | "cancel",
): string {
  if (axios.isAxiosError<LeaveApiErrorResponse>(error)) {
    const status = error.response?.status;
    const responseData = error.response?.data;
    const apiError = responseData?.error;
    const apiMessage =
      responseData?.message ||
      (typeof apiError === "string"
        ? apiError
        : apiError
          ? [
              ...(apiError.formErrors || []),
              ...Object.values(apiError.fieldErrors || {}).flat(),
            ].join(" ")
          : undefined);

    if (status === 401) return "Your session has expired. Please sign in again.";
    if (status === 404) {
      return (
        apiMessage ||
        (action === "summary"
          ? "Leave summary not found."
          : "Leave request not found.")
      );
    }
    if (status === 409) {
      return (
        apiMessage ||
        (action === "cancel"
          ? "This leave request has changed and can no longer be cancelled."
          : "Unable to load leave impact details due to a conflict.")
      );
    }
    if (apiMessage) return apiMessage;
  }

  return error instanceof Error
    ? error.message
    : action === "summary"
      ? "Unable to load leave impact details."
      : "Unable to cancel this leave request.";
}

const LeaveManagement = () => {
  const [search, setSearch] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState<LeaveFilters>(
    createEmptyLeaveFilters,
  );
  const [draftFilters, setDraftFilters] = useState<LeaveFilters>(
    createEmptyLeaveFilters,
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [openActionId, setOpenActionId] = useState("");
  const [actionMenuPosition, setActionMenuPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [leaveImpact, setLeaveImpact] =
    useState<LeaveSummaryImpactResponse["impact"] | null>(null);
  const [isLoadingImpact, setIsLoadingImpact] = useState(false);
  const [impactError, setImpactError] = useState("");
  const [requestToCancel, setRequestToCancel] = useState<LeaveRequest | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [isApplyOpen, setIsApplyOpen] = useState(false);
  const [applyError, setApplyError] = useState("");
  const [applyMessage, setApplyMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [leaveCard, setLeaveCard] = useState({
    totalApplication: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });
  const [leaveCardError, setLeaveCardError] = useState("");
  const [isLoadingRequests, setIsLoadingRequests] = useState(true);
  const [requestListError, setRequestListError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [impactReloadKey, setImpactReloadKey] = useState(0);
  const [selectedLeaveType, setSelectedLeaveType] = useState<string>("SICK");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const actionMenuRef = useRef<HTMLDivElement | null>(null);
  const hasSelectedRequest = Boolean(selectedRequest);
  const selectedSummaryId = selectedRequest?.updateId;
  const leaveCards = [
    {
      label: "Total Leave Requests",
      value: leaveCard.totalApplication,
      color: "text-[#d97706]",
    },
    {
      label: "Pending",
      value: leaveCard.pending,
      color: "text-[#f59e0b]",
    },
    {
      label: "Approved",
      value: leaveCard.approved,
      color: "text-[#218838]",
    },
    {
      label: "Rejected",
      value: leaveCard.rejected,
      color: "text-[#ef4444]",
    },
  ];

  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase();
    return leaveRequests.filter((request) => {
      const matchesSearch =
        !query ||
        [request.id, request.type, request.from, request.to, request.status].some(
          (value) => value.toLowerCase().includes(query),
        );
      const matchesDateRange =
        (!appliedFilters.fromDate && !appliedFilters.toDate) ||
        Boolean(
          request.fromDate &&
            request.toDate &&
            (!appliedFilters.fromDate ||
              request.toDate >= appliedFilters.fromDate) &&
            (!appliedFilters.toDate ||
              request.fromDate <= appliedFilters.toDate),
        );
      const matchesLeaveType =
        appliedFilters.leaveType === "All" ||
        request.typeValue === appliedFilters.leaveType;
      const matchesStatus =
        appliedFilters.status === "All" ||
        request.status === appliedFilters.status;
      return (
        matchesSearch && matchesDateRange && matchesLeaveType && matchesStatus
      );
    });
  }, [leaveRequests, search, appliedFilters]);

  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / pageSize));
  const pageRequests = filteredRequests.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const lastItem = Math.min(currentPage * pageSize, filteredRequests.length);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, appliedFilters]);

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
    const emptyFilters = createEmptyLeaveFilters();
    setDraftFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
  };

  const isDraftDateRangeInvalid = Boolean(
    draftFilters.fromDate &&
      draftFilters.toDate &&
      draftFilters.fromDate > draftFilters.toDate,
  );

  useEffect(() => {
    let isCurrent = true;
    const controller = new AbortController();

    const loadLeaveSummary = async () => {
      setIsLoadingRequests(true);
      setRequestListError("");

      const token = localStorage.getItem("AcademicCoachAuthToken");
      const employeeId =
        localStorage.getItem("AcademicCoachPortalId") ||
        localStorage.getItem("AcademicCoachPortalUserId");

      if (!token || !employeeId) {
        setRequestListError(
          !token
            ? "Your session has expired. Please sign in again."
            : "AcademicCoach ID is missing.",
        );
        setIsLoadingRequests(false);
        return;
      }

      try {
        const baseUrl = AppApiEndpoints.API_END_POINT.replace(/\/$/, "");
        const response = await axios.get<LeaveSummaryListResponse>(
          `${baseUrl}${AppApiEndpoints.LEAVE.LEAVE_SUMMARY_LIST}`,
          {
            params: { employeeId },
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          },
        );

        if (!Array.isArray(response.data.leavesummary)) {
          throw new Error("The leave summary response was invalid.");
        }

        const supervisorRequests = response.data.leavesummary
          .filter((item) => item.employeeId === employeeId)
          .sort(
            (left, right) =>
              new Date(right.fromDate || 0).getTime() -
              new Date(left.fromDate || 0).getTime(),
          )
          .map(mapLeaveSummary);

        if (isCurrent) setLeaveRequests(supervisorRequests);
      } catch (requestError: unknown) {
        if (!isCurrent || axios.isCancel(requestError)) return;

        const responseData = axios.isAxiosError<LeaveApiErrorResponse>(
          requestError,
        )
          ? requestError.response?.data
          : undefined;
        const apiError = responseData?.error;
        const responseMessage =
          responseData?.message ||
          (typeof apiError === "string" ? apiError : undefined);

        setRequestListError(
          responseMessage ||
            (requestError instanceof Error
              ? requestError.message
              : "Unable to load your leave requests."),
        );
      } finally {
        if (isCurrent) setIsLoadingRequests(false);
      }
    };

    void loadLeaveSummary();
    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [reloadKey]);

  useEffect(() => {
    if (!hasSelectedRequest) {
      setLeaveImpact(null);
      setImpactError("");
      setIsLoadingImpact(false);
      return;
    }

    let isCurrent = true;
    const controller = new AbortController();
    const loadLeaveImpact = async () => {
      setLeaveImpact(null);
      setImpactError("");
      setIsLoadingImpact(false);
      if (!selectedSummaryId) {
        setImpactError("Leave summary ID is missing.");
        return;
      }

      const token = localStorage.getItem("AcademicCoachAuthToken");
      if (!token) {
        setImpactError("Your session has expired. Please sign in again.");
        return;
      }

      setIsLoadingImpact(true);
      try {
        const baseUrl = AppApiEndpoints.API_END_POINT.replace(/\/$/, "");
        const response = await axios.get<LeaveSummaryImpactResponse>(
          `${baseUrl}${AppApiEndpoints.LEAVE.LEAVE_SUMMARY_BY_ID(selectedSummaryId)}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          },
        );
        if (isCurrent) setLeaveImpact(response.data.impact);
      } catch (requestError: unknown) {
        if (!isCurrent || axios.isCancel(requestError)) return;
        setImpactError(getLeaveApiErrorMessage(requestError, "summary"));
      } finally {
        if (isCurrent) setIsLoadingImpact(false);
      }
    };

    void loadLeaveImpact();
    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [hasSelectedRequest, selectedSummaryId, reloadKey, impactReloadKey]);

  useEffect(() => {
    let isCurrent = true;
    const controller = new AbortController();

    const loadLeaveCards = async () => {
      setLeaveCardError("");
      const token = localStorage.getItem("AcademicCoachAuthToken");
      const employeeId =
        localStorage.getItem("AcademicCoachPortalId") ||
        localStorage.getItem("AcademicCoachPortalUserId");

      if (!token || !employeeId) {
        setLeaveCardError(
          !token
            ? "Your session has expired. Please sign in again."
            : "AcademicCoach ID is missing.",
        );
        return;
      }

      try {
        const baseUrl = AppApiEndpoints.API_END_POINT.replace(/\/$/, "");
        const response = await axios.get<LeaveCardResponse>(
          `${baseUrl}${AppApiEndpoints.LEAVE.LEAVE_CARD}`,
          {
            params: { employeeId },
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          },
        );
        const summary = response.data.data || response.data;
        if (isCurrent) {
          setLeaveCard({
            totalApplication: Number(summary.totalApplication) || 0,
            pending: Number(summary.pending) || 0,
            approved: Number(summary.approved) || 0,
            rejected: Number(summary.rejected) || 0,
          });
        }
      } catch (requestError: unknown) {
        if (!isCurrent || axios.isCancel(requestError)) return;

        const responseData = axios.isAxiosError<LeaveApiErrorResponse>(
          requestError,
        )
          ? requestError.response?.data
          : undefined;
        const apiError = responseData?.error;
        setLeaveCardError(
          responseData?.message ||
            (typeof apiError === "string" ? apiError : undefined) ||
            (requestError instanceof Error
              ? requestError.message
              : "Unable to load leave summary cards."),
        );
      }
    };

    void loadLeaveCards();
    return () => {
      isCurrent = false;
      controller.abort();
    };
  }, [reloadKey]);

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
        setActionMenuPosition(null);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenActionId("");
        setActionMenuPosition(null);
      }
    };
    const closeOnScroll = () => {
      setOpenActionId("");
      setActionMenuPosition(null);
    };

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("scroll", closeOnScroll, true);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("scroll", closeOnScroll, true);
    };
  }, [openActionId]);

  const toggleActionMenu = (
    event: ReactMouseEvent<HTMLButtonElement>,
    request: LeaveRequest,
  ) => {
    if (openActionId === request.id) {
      setOpenActionId("");
      setActionMenuPosition(null);
      return;
    }

    const triggerRect = event.currentTarget.getBoundingClientRect();
    const tableRect = event.currentTarget
      .closest(".overflow-x-auto")
      ?.getBoundingClientRect();
    const menuWidth = 144;
    const menuHeight = request.status !== "Cancelled" ? 80 : 44;
    const viewportBottom = Math.min(
      tableRect?.bottom ?? window.innerHeight,
      window.innerHeight,
    );
    const openAbove =
      triggerRect.bottom + menuHeight + 8 > viewportBottom &&
      triggerRect.top > menuHeight + 8;
    const top = openAbove
      ? triggerRect.top - menuHeight - 4
      : Math.min(
          triggerRect.bottom + 4,
          window.innerHeight - menuHeight - 8,
        );
    const left = Math.max(
      8,
      Math.min(
        triggerRect.right - menuWidth,
        window.innerWidth - menuWidth - 8,
      ),
    );

    setActionMenuPosition({ top, left });
    setOpenActionId(request.id);
  };

  const setPage = (page: number) => {
    setCurrentPage(Math.min(Math.max(1, page), totalPages));
  };

  const handleCancelRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!requestToCancel) return;
    setCancelError("");

    if (requestToCancel.status === "Cancelled") {
      setCancelError("This leave request is already cancelled.");
      return;
    }
    if (!requestToCancel.updateId) {
      setCancelError("This leave request cannot be cancelled because its ID is missing.");
      return;
    }

    const token = localStorage.getItem("AcademicCoachAuthToken");
    if (!token) {
      setCancelError("Your session has expired. Please sign in again.");
      return;
    }

    setIsCancelling(true);
    try {
      const baseUrl = AppApiEndpoints.API_END_POINT.replace(/\/$/, "");
      const response = await axios.put<CancelLeaveRequestResponse>(
        `${baseUrl}${AppApiEndpoints.LEAVE.CANCEL_REQUEST(requestToCancel.updateId)}`,
        undefined,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setRequestToCancel(null);
      if (selectedRequest?.updateId === requestToCancel.updateId) {
        setSelectedRequest({ ...selectedRequest, status: "Cancelled" });
      }
      toast.success(response.data.message || "Leave request cancelled successfully.");
      setReloadKey((key) => key + 1);
    } catch (requestError: unknown) {
      setCancelError(getLeaveApiErrorMessage(requestError, "cancel"));
    } finally {
      setIsCancelling(false);
    }
  };

  const handleApplySubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setApplyError("");
    setApplyMessage("");

    const token = localStorage.getItem("AcademicCoachAuthToken");
    if (!token) {
      setApplyError("Your session has expired. Please sign in again.");
      return;
    }

    const employeeId = localStorage.getItem("AcademicCoachPortalId");
    const payload: Record<string, string> = {
      leaveType: selectedLeaveType,
      fromDate: `${startDate}T00:00:00.000Z`,
      toDate: `${endDate}T00:00:00.000Z`,
      reason: reason.trim(),
      status: "Active",
    };
    if (employeeId) payload.employeeId = employeeId;

    setIsSubmitting(true);
    try {
      const requestBody = new FormData();
      Object.entries(payload).forEach(([key, value]) => {
        requestBody.append(key, value);
      });
      if (attachment) {
        requestBody.append("attachments", attachment, attachment.name);
      }

      const response = await axios.post<{
        message?: string;
        error?: string | { fieldErrors?: Record<string, string[]> };
      }>(
        `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.LEAVE.CREATE}`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.data?.error) {
        const errorMessage =
          typeof response.data.error === "string"
            ? response.data.error
            : Object.values(response.data.error.fieldErrors || {})
                .flat()
                .join(" ");
        throw new Error(errorMessage || "Unable to submit leave request.");
      }

      setCurrentPage(1);
      setApplyMessage(
        response.data.message || "Leave request submitted successfully.",
      );
      setIsApplyOpen(false);
      setReloadKey((key) => key + 1);
      setStartDate("");
      setEndDate("");
      setReason("");
      setAttachment(null);
    } catch (requestError: unknown) {
      let responseMessage: string | undefined;
      if (axios.isAxiosError<LeaveApiErrorResponse>(requestError)) {
        const responseData = requestError.response?.data;
        const apiError = responseData?.error;
        responseMessage =
          responseData?.message ||
          (typeof apiError === "string"
            ? apiError
            : apiError
              ? [
                  ...(apiError.formErrors || []),
                  ...Object.values(apiError.fieldErrors || {}).flat(),
                ].join(" ")
              : undefined);
      }
      setApplyError(
        responseMessage ||
          (requestError instanceof Error
            ? requestError.message
            : "Unable to submit leave request. Please try again."),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      {applyMessage && (
        <p
          role="status"
          className="rounded-md bg-[#e8fbf1] px-3 py-2 text-[12px] text-[#218838]"
        >
          {applyMessage}
        </p>
      )}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[16px] font-semibold text-[#101828] dark:text-white">
          Leave Management
        </h2>
        <button
          type="button"
          onClick={() => {
            setApplyError("");
            setApplyMessage("");
            setIsApplyOpen(true);
          }}
          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#576cbc] px-3 text-[11px] font-medium text-white hover:bg-[#465ba8]"
        >
          <Plus aria-hidden="true" size={14} />
          Apply for Leave
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {leaveCards.map((card) => (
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
              {leaveCardError ? "—" : card.value}
            </p>
          </section>
        ))}
      </div>
      {leaveCardError && (
        <p role="alert" className="text-[11px] text-red-600 dark:text-red-400">
          {leaveCardError}
        </p>
      )}

      <section className="rounded-lg bg-white dark:bg-[#30343f]">
        <div className="flex min-w-0 items-center rounded-md bg-white dark:border-[#4a4f5a] dark:bg-[#30343f]">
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
          <button
            type="button"
            aria-label="Open leave request filters"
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
              {isLoadingRequests ? (
                <tr>
                  <td
                    colSpan={7}
                    className="p-8 text-center text-[12px] text-gray-500 dark:text-gray-400"
                    role="status"
                  >
                    Loading your leave summary...
                  </td>
                </tr>
              ) : requestListError ? (
                <tr>
                  <td
                    colSpan={7}
                    className="p-8 text-center text-[12px] text-red-600 dark:text-red-400"
                    role="alert"
                  >
                    {requestListError}
                  </td>
                </tr>
              ) : pageRequests.length ? (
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
                                : request.status === "Rejected"
                                  ? "bg-[#fce9e9] text-[#ef2929] dark:bg-red-500/10 dark:text-red-400"
                                  : "bg-[#e8f0f3] text-[#577c8a] dark:bg-[#273b42] dark:text-[#a7c7d2]"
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
                          onClick={(event) => toggleActionMenu(event, request)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded text-[#626870] hover:bg-[#e6e9ef] dark:text-gray-300 dark:hover:bg-[#454a57]"
                        >
                          <MoreVertical aria-hidden="true" size={15} />
                        </button>
                        {openActionId === request.id &&
                          actionMenuPosition &&
                          createPortal(
                            <div
                              ref={actionMenuRef}
                              style={{
                                top: actionMenuPosition.top,
                                left: actionMenuPosition.left,
                              }}
                              className="fixed z-[110] min-w-[144px] rounded-md border border-[#e1e5ee] bg-white py-1 text-left shadow-lg dark:border-[#4a4f5a] dark:bg-[#30343f]"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedRequest(request);
                                  setOpenActionId("");
                                  setActionMenuPosition(null);
                                }}
                                className="w-full px-3 py-2 text-left text-[11px] text-[#17223e] hover:bg-[#f0f3f8] dark:text-gray-200 dark:hover:bg-[#3d424d]"
                              >
                                View Details
                              </button>
                              {request.status !== "Cancelled" && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRequestToCancel(request);
                                    setCancelError("");
                                    setOpenActionId("");
                                    setActionMenuPosition(null);
                                  }}
                                  className="w-full border-t border-[#e1e5ee] px-3 py-2 text-left text-[11px] text-red-600 hover:bg-[#fef2f2] dark:border-[#4a4f5a] dark:text-red-400 dark:hover:bg-[#493438]"
                                >
                                  Cancel Request
                                </button>
                              )}
                            </div>,
                            document.body,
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
            aria-labelledby="leave-filter-title"
            className="relative w-full max-w-[526px] rounded-lg bg-white p-6 shadow-xl dark:bg-[#252525]"
          >
            <button
              type="button"
              aria-label="Close leave filters"
              onClick={() => setIsFilterOpen(false)}
              className="absolute right-4 top-3 text-[#98a2b3] hover:text-[#475467] dark:hover:text-white"
            >
              <X aria-hidden="true" size={20} />
            </button>
            <h2
              id="leave-filter-title"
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
                    aria-label="Filter from date"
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
                    aria-label="Filter to date"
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
                htmlFor="leave-filter-type"
                className="mb-1 block text-sm font-medium text-[#101828] dark:text-gray-200"
              >
                Leave Type
              </label>
              <select
                id="leave-filter-type"
                value={draftFilters.leaveType}
                onChange={(event) =>
                  setDraftFilters((current) => ({
                    ...current,
                    leaveType: event.target.value,
                  }))
                }
                className="mb-4 w-full rounded-md border border-[#e5e7eb] bg-white px-3 py-2 text-xs text-[#344054] dark:border-[#565656] dark:bg-[#343434] dark:text-white"
              >
                <option value="All">All</option>
                {leaveTypes.map((leaveType) => (
                  <option key={leaveType.value} value={leaveType.value}>
                    {leaveType.label}
                  </option>
                ))}
              </select>
              <label
                htmlFor="leave-filter-status"
                className="mb-1 block text-sm font-medium text-[#101828] dark:text-gray-200"
              >
                Application Status
              </label>
              <select
                id="leave-filter-status"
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
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Cancelled">Cancelled</option>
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
            <form className="mt-4" onSubmit={handleApplySubmit}>
              <div className="rounded-xl border border-[#e5e7eb] p-3 dark:border-[#4a4f5a]">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {leaveTypes.map((leaveType) => (
                    <button
                      key={leaveType.value}
                      type="button"
                      aria-pressed={selectedLeaveType === leaveType.value}
                      onClick={() => setSelectedLeaveType(leaveType.value)}
                      className={`h-9 rounded-full border text-[12px] font-medium transition-colors ${
                        selectedLeaveType === leaveType.value
                          ? "border-[#596fc0] bg-[#596fc0] text-white"
                          : "border-[#e1e5ee] bg-white text-[#475467] hover:bg-[#f8f9fc] dark:border-[#5b606b] dark:bg-[#30343f] dark:text-gray-300"
                      }`}
                    >
                      {leaveType.label}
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
                  disabled={isSubmitting}
                  className="rounded-md bg-[#596fc0] px-6 py-2 text-[12px] font-semibold text-white hover:bg-[#465ba8] disabled:cursor-wait disabled:opacity-60"
                >
                  {isSubmitting ? "Submitting..." : "Submit"}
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
            className="w-full max-w-[560px] rounded-lg bg-white p-3 shadow-xl dark:bg-[#30343f] sm:p-4"
          >
            <header className="flex items-center justify-between gap-3">
              <h2
                id="leave-details-title"
                className="text-sm font-semibold text-[#101828] dark:text-white"
              >
                Leave Request Details
              </h2>
              <button
                type="button"
                aria-label="Close leave request details"
                onClick={() => setSelectedRequest(null)}
                className="rounded-full text-[#98a2b3] hover:text-[#475467] dark:hover:text-white"
              >
                <X aria-hidden="true" size={18} />
              </button>
            </header>

            <div className="mt-3 space-y-3 text-[11px]">
              <section className="rounded-md border border-[#eceef2] p-2.5 dark:border-[#4a4f5a]">
                <h3 className="mb-2 font-semibold text-[#101828] dark:text-white">
                  Leave Information
                </h3>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
                  <div>
                    <dt className="text-[#667085] dark:text-gray-400">Leave Type</dt>
                    <dd className="mt-0.5 text-[#17223e] dark:text-gray-200">
                      {selectedRequest.type}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#667085] dark:text-gray-400">Leave Duration</dt>
                    <dd className="mt-0.5 text-[#17223e] dark:text-gray-200">
                      {selectedRequest.duration}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#667085] dark:text-gray-400">From Date</dt>
                    <dd className="mt-0.5 text-[#17223e] dark:text-gray-200">
                      {selectedRequest.from}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#667085] dark:text-gray-400">To Date</dt>
                    <dd className="mt-0.5 text-[#17223e] dark:text-gray-200">
                      {selectedRequest.to}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-[#667085] dark:text-gray-400">
                      Reason for Leave
                    </dt>
                    <dd className="mt-0.5 break-words text-[#17223e] dark:text-gray-200">
                      {selectedRequest.reason}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-md border border-[#eceef2] p-2.5 dark:border-[#4a4f5a]">
                <h3 className="mb-2 font-semibold text-[#101828] dark:text-white">
                  Affected Activities
                </h3>
                  <dl className="space-y-1.5">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#17223e] dark:text-gray-200">
                        Leave Days
                      </dt>
                      <dd className="text-right text-[#17223e] dark:text-gray-200">
                        {isLoadingImpact
                          ? "Loading..."
                          : impactError
                            ? "—"
                            : leaveImpact?.leaveDaysCount ?? "—"}
                      </dd>
                    </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#17223e] dark:text-gray-200">
                      Affected Meetings
                    </dt>
                    <dd className="text-right text-[#17223e] dark:text-gray-200">
                        {isLoadingImpact
                          ? "Loading..."
                          : leaveImpact
                            ? `${leaveImpact.meetings.count} ${
                                leaveImpact.meetings.count === 1
                                  ? "Meeting"
                                  : "Meetings"
                              }`
                            : selectedRequest.affectedMeetings === undefined
                        ? "—"
                        : `${selectedRequest.affectedMeetings} ${
                            selectedRequest.affectedMeetings === 1
                              ? "Meeting"
                              : "Meetings"
                          }`}
                    </dd>
                  </div>
                  {leaveImpact?.meetings.items.map((item, index) => (
                    <div key={`meeting-${index}`} className="pl-3 text-[#667085] dark:text-gray-400">
                      {formatLeaveImpactItem(item, `Meeting ${index + 1}`)}
                    </div>
                  ))}
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#17223e] dark:text-gray-200">
                      Affected Class Schedules
                    </dt>
                    <dd className="text-right text-[#17223e] dark:text-gray-200">
                      {isLoadingImpact
                        ? "Loading..."
                        : leaveImpact
                          ? `${leaveImpact.classSchedules.count} ${
                              leaveImpact.classSchedules.count === 1
                                ? "Class Schedule"
                                : "Class Schedules"
                            }`
                          : "—"}
                    </dd>
                  </div>
                  {leaveImpact?.classSchedules.items.map((item, index) => (
                    <div key={`class-schedule-${index}`} className="pl-3 text-[#667085] dark:text-gray-400">
                      {formatLeaveImpactItem(item, `Class schedule ${index + 1}`)}
                    </div>
                  ))}
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#17223e] dark:text-gray-200">
                      Teacher Interviews
                    </dt>
                    <dd className="text-right text-[#17223e] dark:text-gray-200">
                      {selectedRequest.affectedInterviews === undefined
                        ? "—"
                        : `${selectedRequest.affectedInterviews} ${
                            selectedRequest.affectedInterviews === 1
                              ? "Interview"
                              : "Interviews"
                          }`}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="rounded-md border border-[#eceef2] p-2.5 dark:border-[#4a4f5a]">
                <h3 className="mb-2 font-semibold text-[#101828] dark:text-white">
                  Approval Information
                </h3>
                <dl className="space-y-1.5">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#17223e] dark:text-gray-200">
                      Request Status
                    </dt>
                    <dd
                      className={`text-right font-medium ${
                        selectedRequest.status === "Approved"
                          ? "text-[#218838]"
                          : selectedRequest.status === "Pending"
                            ? "text-[#d97706]"
                            : selectedRequest.status === "Rejected"
                              ? "text-[#ef2929]"
                              : "text-[#577c8a]"
                      }`}
                    >
                      {selectedRequest.status}
                    </dd>
                  </div>
                  {selectedRequest.status === "Pending" && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#17223e] dark:text-gray-200">
                        Submitted To
                      </dt>
                      <dd className="text-right text-[#17223e] dark:text-gray-200">
                        {selectedRequest.submittedTo}
                      </dd>
                    </div>
                  )}
                  {selectedRequest.status === "Approved" && (
                    <>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#17223e] dark:text-gray-200">
                          Approved By
                        </dt>
                        <dd className="text-right text-[#17223e] dark:text-gray-200">
                          {selectedRequest.approvedBy || "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#17223e] dark:text-gray-200">
                          Approved Date
                        </dt>
                        <dd className="text-right text-[#17223e] dark:text-gray-200">
                          {selectedRequest.approvedDate
                            ? formatRequestDate(selectedRequest.approvedDate)
                            : "—"}
                        </dd>
                      </div>
                    </>
                  )}
                  {selectedRequest.status === "Rejected" && (
                    <>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#17223e] dark:text-gray-200">
                          Rejected By
                        </dt>
                        <dd className="text-right text-[#17223e] dark:text-gray-200">
                          {selectedRequest.rejectedBy || "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-[#17223e] dark:text-gray-200">
                          Rejected Date
                        </dt>
                        <dd className="text-right text-[#17223e] dark:text-gray-200">
                          {selectedRequest.rejectedDate
                            ? formatRequestDate(selectedRequest.rejectedDate)
                            : "—"}
                        </dd>
                      </div>
                    </>
                  )}
                </dl>
              </section>
              {impactError && (
                <p className="text-[11px] text-red-600 dark:text-red-400" role="alert">
                  {impactError}
                  {selectedRequest.updateId && (
                    <button
                      type="button"
                      onClick={() => setImpactReloadKey((key) => key + 1)}
                      className="ml-2 font-semibold underline"
                    >
                      Retry
                    </button>
                  )}
                </p>
              )}
            </div>
          </section>
        </div>
      )}

      {requestToCancel && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isCancelling) {
              setRequestToCancel(null);
              setCancelError("");
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-leave-title"
            className="w-full max-w-[560px] rounded-lg bg-white p-3 shadow-xl dark:bg-[#30343f] sm:p-4"
          >
            <header className="flex items-center justify-between gap-3">
              <h2
                id="cancel-leave-title"
                className="text-sm font-semibold text-[#101828] dark:text-white"
              >
                Cancel Leave Request
              </h2>
              <button
                type="button"
                aria-label="Close cancel leave request form"
                disabled={isCancelling}
                onClick={() => {
                  setRequestToCancel(null);
                  setCancelError("");
                }}
                className="rounded-full text-[#98a2b3] hover:text-[#475467] disabled:opacity-50 dark:hover:text-white"
              >
                <X aria-hidden="true" size={18} />
              </button>
            </header>
            <form className="mt-3" onSubmit={handleCancelRequest}>
              <section className="rounded-md border border-[#eceef2] p-2.5 dark:border-[#4a4f5a]">
                <p className="text-[11px] leading-5 text-[#17223e] dark:text-gray-200">
                  Are you sure you want to cancel this leave request? This
                  action cannot be undone.
                </p>
                <dl className="mt-2 space-y-1.5 text-[10px]">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#475467] dark:text-gray-400">
                      Leave Type
                    </dt>
                    <dd className="text-right text-[#17223e] dark:text-gray-200">
                      {requestToCancel.type}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#475467] dark:text-gray-400">
                      Leave Date
                    </dt>
                    <dd className="text-right text-[#17223e] dark:text-gray-200">
                      {requestToCancel.from === requestToCancel.to
                        ? requestToCancel.from
                        : `${requestToCancel.from} - ${requestToCancel.to}`}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#475467] dark:text-gray-400">
                      Leave Duration
                    </dt>
                    <dd className="text-right text-[#17223e] dark:text-gray-200">
                      {requestToCancel.duration}
                    </dd>
                  </div>
                </dl>
              </section>

              {cancelError && (
                <p
                  className="mt-2 text-xs text-red-600 dark:text-red-400"
                  role="alert"
                >
                  {cancelError}
                </p>
              )}
              <div className="mt-3 flex justify-end gap-2 border-t border-[#eceef2] pt-2 dark:border-[#4a4f5a]">
                <button
                  type="button"
                  disabled={isCancelling}
                  onClick={() => {
                    setRequestToCancel(null);
                    setCancelError("");
                  }}
                  className="rounded-md border border-[#576cbc] px-4 py-1.5 text-xs font-medium text-[#576cbc] hover:bg-[#f5f7ff] disabled:opacity-50 dark:hover:bg-[#343434]"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isCancelling}
                  className="rounded-md bg-[#576cbc] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#465ba8] disabled:cursor-wait disabled:opacity-50"
                >
                  {isCancelling ? "Cancelling..." : "Cancel Leave"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
};

export default LeaveManagement;
