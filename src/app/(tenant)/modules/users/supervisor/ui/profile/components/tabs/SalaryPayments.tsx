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

type PaymentStatus = "Paid" | "Pending";
type Payment = {
  id: string;
  month: string;
  date: string;
  dateValue: string;
  baseSalary: string;
  incentives: string;
  deductions: string;
  netAmount: string;
  paidLeave: string;
  unpaidLeaveDeduction: string;
  finalPayableSalary: string;
  method: string;
  status: PaymentStatus;
};

const payments: Payment[] = Array.from({ length: 50 }, (_, index) => ({
  id: `PAY-${1001 + index}`,
  month: "Sep 2026",
  date: "05 Oct 2026",
  dateValue: "2026-10-05",
  baseSalary: "₹25,000",
  incentives: "₹2,000",
  deductions: "₹500",
  netAmount: "₹26,500",
  paidLeave: "₹0",
  unpaidLeaveDeduction: "-₹1,000",
  finalPayableSalary: "₹23,500",
  method: "Bank Transfer",
  status: "Paid",
}));

const pageSize = 10;

type PaymentFilters = {
  fromDate: string;
  toDate: string;
  status: string;
};

const createEmptyPaymentFilters = (): PaymentFilters => ({
  fromDate: "",
  toDate: "",
  status: "All",
});

const SalaryPayments = () => {
  const [search, setSearch] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState<PaymentFilters>(
    createEmptyPaymentFilters,
  );
  const [draftFilters, setDraftFilters] = useState<PaymentFilters>(
    createEmptyPaymentFilters,
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [openActionId, setOpenActionId] = useState("");
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const actionMenuRef = useRef<HTMLDivElement | null>(null);

  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();
    return payments.filter((payment) => {
      const matchesSearch =
        !query ||
        [
          payment.id,
          payment.month,
          payment.date,
          payment.method,
          payment.status,
        ].some((value) => value.toLowerCase().includes(query));
      const matchesDateRange =
        (!appliedFilters.fromDate && !appliedFilters.toDate) ||
        Boolean(
          payment.dateValue &&
            (!appliedFilters.fromDate ||
              payment.dateValue >= appliedFilters.fromDate) &&
            (!appliedFilters.toDate ||
              payment.dateValue <= appliedFilters.toDate),
        );
      const matchesStatus =
        appliedFilters.status === "All" ||
        payment.status === appliedFilters.status;
      return matchesSearch && matchesDateRange && matchesStatus;
    });
  }, [search, appliedFilters]);

  const totalPages = Math.max(1, Math.ceil(filteredPayments.length / pageSize));
  const pagePayments = filteredPayments.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  const lastItem = Math.min(currentPage * pageSize, filteredPayments.length);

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
    const emptyFilters = createEmptyPaymentFilters();
    setDraftFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
  };

  const isDraftDateRangeInvalid = Boolean(
    draftFilters.fromDate &&
      draftFilters.toDate &&
      draftFilters.fromDate > draftFilters.toDate,
  );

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

  useEffect(() => {
    if (!selectedPayment) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedPayment(null);
      }
    };

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [selectedPayment]);

  const setPage = (page: number) => {
    setCurrentPage(Math.min(Math.max(1, page), totalPages));
  };

  return (
    <section className="rounded-lg bg-white dark:bg-[#30343f]">
      <div className="flex min-w-0 items-center rounded-md bg-white dark:border-[#4a4f5a] dark:bg-[#30343f]">
        <label className="flex h-9 min-w-0 flex-1 items-center gap-2 px-3">
          <Search
            aria-hidden="true"
            className="shrink-0 text-[#9ca3af]"
            size={16}
          />
          <span className="sr-only">Search payments</span>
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
          aria-label="Open payment filters"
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
          Showing {lastItem} Of {filteredPayments.length}
        </div>
      </div>

      <div className="mt-1 overflow-x-auto">
        <table className="w-full min-w-[1000px] border-collapse text-left">
          <thead>
            <tr className="bg-[#49658d] text-white">
              {[
                "Payment ID",
                "Salary Month",
                "Payment Date",
                "Base Salary",
                "Incentives",
                "Deductions",
                "Net Amount Paid",
                "Payment Method",
                "Payment Status",
                "Action",
              ].map((heading) => (
                <th
                  key={heading}
                  className="whitespace-nowrap px-2.5 py-3 text-[10px] font-medium"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pagePayments.length ? (
              pagePayments.map((payment, index) => (
                <tr
                  key={payment.id}
                  className={
                    index % 2 === 0
                      ? "bg-white dark:bg-[#30343f]"
                      : "bg-[#f6f6f6] dark:bg-[#292d37]"
                  }
                >
                  <td className="whitespace-nowrap px-2.5 py-3 text-[10px] text-[#17223e] dark:text-gray-300">
                    {payment.id}
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-3 text-[10px] text-[#17223e] dark:text-gray-300">
                    {payment.month}
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-3 text-[10px] text-[#17223e] dark:text-gray-300">
                    {payment.date}
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-3 text-[10px] text-[#17223e] dark:text-gray-300">
                    {payment.baseSalary}
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-3 text-[10px] text-[#17223e] dark:text-gray-300">
                    {payment.incentives}
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-3 text-[10px] text-[#17223e] dark:text-gray-300">
                    {payment.deductions}
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-3 text-[10px] text-[#17223e] dark:text-gray-300">
                    {payment.netAmount}
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-3 text-[10px] text-[#17223e] dark:text-gray-300">
                    {payment.method}
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-3">
                    <span className="inline-flex min-w-[62px] justify-center rounded-md bg-[#e8fbf1] px-2 py-1 text-[9px] font-semibold text-[#218838] dark:bg-green-500/10 dark:text-green-400">
                      {payment.status}
                    </span>
                  </td>
                  <td className="px-2.5 py-2 text-center">
                    <div className="relative inline-block">
                      <button
                        type="button"
                        aria-label={`Actions for payment ${payment.id}`}
                        aria-expanded={openActionId === payment.id}
                        onClick={() =>
                          setOpenActionId((current) =>
                            current === payment.id ? "" : payment.id,
                          )
                        }
                        className="inline-flex h-7 w-7 items-center justify-center rounded text-[#626870] hover:bg-[#e6e9ef] dark:text-gray-300 dark:hover:bg-[#454a57]"
                      >
                        <MoreVertical aria-hidden="true" size={15} />
                      </button>
                      {openActionId === payment.id && (
                        <div
                          ref={actionMenuRef}
                          className="absolute right-0 z-20 mt-1 min-w-[120px] rounded-md border border-[#e1e5ee] bg-white py-1 text-left shadow-lg dark:border-[#4a4f5a] dark:bg-[#30343f]"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPayment(payment);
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
                  colSpan={10}
                  className="p-8 text-center text-[12px] text-gray-500 dark:text-gray-400"
                >
                  No payment records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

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
            aria-labelledby="payment-filter-title"
            className="relative w-full max-w-[526px] rounded-lg bg-white p-6 shadow-xl dark:bg-[#252525]"
          >
            <button
              type="button"
              aria-label="Close payment filters"
              onClick={() => setIsFilterOpen(false)}
              className="absolute right-4 top-3 text-[#98a2b3] hover:text-[#475467] dark:hover:text-white"
            >
              <X aria-hidden="true" size={20} />
            </button>
            <h2
              id="payment-filter-title"
              className="mb-5 text-lg font-semibold text-[#101828] dark:text-white"
            >
              Filter by
            </h2>
            <form onSubmit={handleFilterSubmit}>
              <div className="mb-4">
                <label className="mb-1 block text-sm font-medium text-[#101828] dark:text-gray-200">
                  Payment Date Range
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    aria-label="Filter payments from date"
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
                    aria-label="Filter payments to date"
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
                htmlFor="payment-filter-status"
                className="mb-1 block text-sm font-medium text-[#101828] dark:text-gray-200"
              >
                Payment Status
              </label>
              <select
                id="payment-filter-status"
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
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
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

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Payment table pagination" className="flex items-center gap-1.5">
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
      </div>

      {selectedPayment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedPayment(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="salary-details-title"
            className="w-full max-w-[390px] rounded-lg bg-white p-3.5 shadow-xl dark:bg-[#30343f]"
          >
            <h2
              id="salary-details-title"
              className="text-[12px] font-semibold text-[#010e30] dark:text-white"
            >
              Salary Details
            </h2>
            <dl className="mt-3 text-[10px] text-[#26334d] dark:text-gray-200">
              <div className="mb-2 grid grid-cols-[1fr_auto] gap-4 text-[11px] font-medium">
                <dt>Attendance Details</dt>
                <dd>Amount</dd>
              </div>
              <div className="space-y-2">
                <div className="grid grid-cols-[1fr_auto] gap-4">
                  <dt>Basic Salary</dt>
                  <dd>{selectedPayment.baseSalary}</dd>
                </div>
                <div className="grid grid-cols-[1fr_auto] gap-4">
                  <dt>Paid Leave</dt>
                  <dd>{selectedPayment.paidLeave}</dd>
                </div>
                <div className="grid grid-cols-[1fr_auto] gap-4">
                  <dt>Unpaid Leave Deduction</dt>
                  <dd>{selectedPayment.unpaidLeaveDeduction}</dd>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-[1fr_auto] gap-4 border-t border-[#eef0f3] pt-2 text-[12px] font-semibold dark:border-[#4a4f5a]">
                <dt>Final Payable Salary</dt>
                <dd className="text-[#218838] dark:text-green-400">
                  {selectedPayment.finalPayableSalary}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      )}
    </section>
  );
};

export default SalaryPayments;
