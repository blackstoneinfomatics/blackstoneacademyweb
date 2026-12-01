"use client";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { ChevronDown, MoreVertical, Pencil, Search } from "lucide-react";
import { MdTune } from "react-icons/md";
import BaseLayout3 from "@/app/(tenant)/modules/users/supervisor/components/BaseLayout3";
import SupervisorHeader from "../../components/supervisorHeader";
import Pagination from "@/components/Pagination";
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";

interface SalaryWage {
  _id?: string;
  employeeId: string;
  employeeName: string;
  designation: string;
  role?: string;
  subject?: string;
  position?: string;
  employmentType?: string;
  salaryAmount: string | number;
  deductionAmount?: string | number;
  balanceAmount?: string | number;
  attendancePercentage?: string | number;
  attendancePercent?: string | number;
  attendance?: string | number;
  netAmountPaid?: string | number;
  paymentMethod?: string;
  paymentType?: string;
  paymentDate?: string;
  paymentStatus: string;
}

interface WageResponse {
  expenses?: SalaryWage[];
}

const ITEMS_PER_PAGE = 10;

const getWageKey = (row: SalaryWage) => row._id ?? row.employeeId;

const getAmount = (value: string | number | undefined) => {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? amount : 0;
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
};

export default function SupervisorSalaryWagesPage() {
  const [salaryWages, setSalaryWages] = useState<SalaryWage[]>([]);
  const [searchText, setSearchText] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionOpenIndex, setActionOpenIndex] = useState<number | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [paymentType, setPaymentType] = useState("Salary");
  const [selectedRole, setSelectedRole] = useState("Teachers");
  const [selectedSubject, setSelectedSubject] = useState("UI / UX Designer");
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<string[]>([]);
  const [salaryAmounts, setSalaryAmounts] = useState<Record<string, string>>({});
  const [editingSalaryId, setEditingSalaryId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const fetchSalaryWages = async () => {
      const token = localStorage.getItem("SupervisorAuthToken");
      if (!token) {
        setLoadError("Your supervisor session has expired. Please sign in again.");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get<WageResponse>(
          `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.OTHEREMPLOYEE.GET_WAGES}`,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setSalaryWages(Array.isArray(response.data?.expenses) ? response.data.expenses : []);
      } catch (error) {
        console.error("Failed to fetch salary wages:", error);
        setLoadError("Unable to load salary and wages. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    void fetchSalaryWages();
  }, []);

  const filteredData = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return salaryWages.filter((row) => {
      const statusMatches = !filterStatus || row.paymentStatus === filterStatus;
      const searchMatches =
        !query ||
        [
          row.employeeId,
          row.employeeName,
          row.designation,
          String(row.salaryAmount),
          row.paymentDate ?? "",
        ].some((value) => value.toLowerCase().includes(query));
      return statusMatches && searchMatches;
    });
  }, [filterStatus, salaryWages, searchText]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / ITEMS_PER_PAGE));
  const pageRows = filteredData.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );
  const paidRows = salaryWages.filter((row) => row.paymentStatus === "Paid");
  const pendingRows = salaryWages.filter((row) => row.paymentStatus === "Pending");
  const paidEmployeeCount = new Set(paidRows.map((row) => row.employeeId)).size;
  const pendingEmployeeCount = new Set(pendingRows.map((row) => row.employeeId)).size;
  const paidTotal = paidRows.reduce(
    (total, row) => total + getAmount(row.netAmountPaid ?? row.balanceAmount ?? row.salaryAmount),
    0
  );
  const pendingTotal = pendingRows.reduce(
    (total, row) => total + getAmount(row.balanceAmount ?? row.salaryAmount),
    0
  );
  const roleOptions = useMemo(
    () =>
      Array.from(
        new Set([
          "Teachers",
          ...salaryWages
            .map((row) => row.role ?? row.designation)
            .filter((role): role is string => Boolean(role)),
        ])
      ),
    [salaryWages]
  );
  const subjectOptions = useMemo(
    () =>
      Array.from(
        new Set([
          "UI / UX Designer",
          ...salaryWages
            .map((row) => row.subject ?? row.position)
            .filter((subject): subject is string => Boolean(subject)),
        ])
      ),
    [salaryWages]
  );
  const updateRows = useMemo(() => {
    const normalize = (value: string) => value.toLowerCase().replace(/s$/, "");
    return salaryWages.filter((row) => {
      const role = row.role ?? row.designation;
      const subject = row.subject ?? row.position;
      const paymentTypeMatches =
        !row.paymentType || row.paymentType.toLowerCase() === paymentType.toLowerCase();
      const roleMatches =
        !role || normalize(role) === normalize(selectedRole);
      const subjectMatches =
        !subject || subject.toLowerCase() === selectedSubject.toLowerCase();
      return paymentTypeMatches && roleMatches && subjectMatches;
    });
  }, [paymentType, salaryWages, selectedRole, selectedSubject]);
  const allUpdateRowsSelected =
    updateRows.length > 0 &&
    updateRows.every((row) => selectedEmployeeIds.includes(getWageKey(row)));

  const openEditor = (index = 0) => {
    const row = salaryWages[index];
    const role = row?.role ?? row?.designation;
    setPaymentType(row?.paymentType ?? "Salary");
    setSelectedRole(
      role?.toLowerCase() === "teacher" || role?.toLowerCase() === "teachers"
        ? "Teachers"
        : role ?? "Teachers"
    );
    setSelectedSubject(row?.subject ?? row?.position ?? "UI / UX Designer");
    setSalaryAmounts(
      Object.fromEntries(
        salaryWages.map((salary) => [
          getWageKey(salary),
          String(salary.salaryAmount ?? ""),
        ])
      )
    );
    setSelectedEmployeeIds(row ? [getWageKey(row)] : []);
    setEditingSalaryId(null);
    setSaveError("");
    setActionOpenIndex(null);
    setIsEditorOpen(true);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const selectedRows = salaryWages.filter((row) =>
      selectedEmployeeIds.includes(getWageKey(row))
    );
    if (selectedRows.length === 0) {
      setSaveError("Select at least one employee to update.");
      return;
    }

    const invalidAmount = selectedRows.some((row) => {
      const amount = Number(salaryAmounts[getWageKey(row)]);
      return !Number.isFinite(amount) || amount < 0;
    });
    if (invalidAmount) {
      setSaveError("Each selected employee must have a valid salary amount.");
      return;
    }

    const token = localStorage.getItem("SupervisorAuthToken");
    if (!token) {
      setSaveError("Your supervisor session has expired. Please sign in again.");
      return;
    }

    setSaving(true);
    setSaveError("");
    let updatedCount = 0;
    for (const row of selectedRows) {
      const amount = Number(salaryAmounts[getWageKey(row)]);
      const deduction = getAmount(row.deductionAmount);
      try {
        const response = await axios.put(
          `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.OTHEREMPLOYEE.UPDATE_EMP_WAGES}/${row.employeeId}`,
          {
            amount,
            deduction,
            balanceAmount: amount - deduction,
            paymentStatus: row.paymentStatus,
            paymentDate: row.paymentDate,
            paymentType,
          },
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (response.data?.success === false) {
          throw new Error("The server rejected the salary update.");
        }
        setSalaryWages((rows) =>
          rows.map((salary) => {
            const isSelected = row._id
              ? salary._id === row._id
              : salary.employeeId === row.employeeId;
            return isSelected
              ? {
                  ...salary,
                  salaryAmount: amount,
                  balanceAmount: amount - deduction,
                  netAmountPaid: amount - deduction,
                  paymentType,
                }
              : salary;
          })
        );
        updatedCount += 1;
      } catch (error) {
        console.error(`Failed to update salary for ${row.employeeName}:`, error);
        setSaveError(
          updatedCount > 0
            ? `Updated ${updatedCount} employee(s), but couldn't update ${row.employeeName}.`
            : `Unable to update salary for ${row.employeeName}. Please try again.`
        );
        setSaving(false);
        return;
      }
    }
    setIsEditorOpen(false);
    setSaving(false);
  };

  return (
    <BaseLayout3>
      <SupervisorHeader
        currentSection="Salary and Wages"
      />

      <main className="space-y-3 pb-5">
        <section className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {[
            {
              title: "Total Salary Paid",
              amount: paidTotal,
              employees: paidEmployeeCount,
            },
            {
              title: "Total Salary Pending",
              amount: pendingTotal,
              employees: pendingEmployeeCount,
            },
          ].map((card) => (
            <div
              key={card.title}
              className="flex min-h-[78px] items-center justify-between rounded-lg bg-[#FAFAFB] px-4 py-3 shadow-sm dark:bg-[#343434]"
            >
              <div>
                <h2 className="text-sm font-semibold text-[#6D82C7]">
                  {card.title}
                </h2>
                <p className="mt-1 text-lg font-bold text-[#6379C1]">
                  {formatCurrency(card.amount)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-semibold text-[#6379C1]">
                  Employees: {card.employees}
                </p>
                <p className="mt-5 text-[9px] text-[#7586BB]">
                  60% increase than Last Month
                </p>
              </div>
            </div>
          ))}
        </section>

        <section className="overflow-hidden rounded-lg bg-[#FAFAFB] dark:bg-[#343434]">
          <div className="flex min-h-9 flex-wrap items-center justify-between gap-2 px-3 text-xs text-gray-500">
            <label className="flex min-w-[180px] flex-1 items-center gap-2">
              <Search className="h-4 w-4 shrink-0 text-gray-400" />
              <input
                type="search"
                placeholder="Search by keyword"
                aria-label="Search salary records"
                className="w-full bg-transparent py-2 outline-none"
                value={searchText}
                onChange={(event) => {
                  setSearchText(event.target.value);
                  setCurrentPage(1);
                }}
              />
            </label>

            <label className="flex items-center gap-2 border-x border-[#E1E3E8] px-3 py-1 text-gray-400 dark:border-[#606060]">
              <MdTune className="h-4 w-4" />
              <span>Filter</span>
              <select
                aria-label="Filter by payment status"
                className="max-w-24 appearance-none bg-transparent outline-none"
                value={filterStatus}
                onChange={(event) => {
                  setFilterStatus(event.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="">All</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
              </select>
              <ChevronDown className="h-3 w-3" />
            </label>
            <span className="min-w-[110px] text-right">
              Showing {pageRows.length} of {filteredData.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] table-fixed border-collapse text-[9px]">
              <thead className="bg-[#4C6993] text-left text-white">
                <tr>
                  {[
                    ["Employee ID", "8%"],
                    ["Employee Name", "11%"],
                    ["Designation", "10%"],
                    ["Salary Amount", "9%"],
                    ["Attendance %", "9%"],
                    ["Net Amount Paid", "11%"],
                    ["Payment Method", "11%"],
                    ["Payment Type", "9%"],
                    ["Date", "10%"],
                    ["Status", "8%"],
                    ["Action", "4%"],
                  ].map(([label, width]) => (
                    <th
                      key={label}
                      className="border border-[#4C6993] px-2 py-2 font-medium"
                      style={{ width }}
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={11} className="px-3 py-8 text-center text-gray-500">
                      Loading salary records...
                    </td>
                  </tr>
                ) : loadError ? (
                  <tr>
                    <td colSpan={11} role="alert" className="px-3 py-8 text-center text-red-600">
                      {loadError}
                    </td>
                  </tr>
                ) : pageRows.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="px-3 py-8 text-center text-gray-500">
                      No salary records found.
                    </td>
                  </tr>
                ) : (
                  pageRows.map((row, index) => {
                    const rowIndex = (currentPage - 1) * ITEMS_PER_PAGE + index;
                    const attendance =
                      row.attendancePercentage ?? row.attendancePercent ?? row.attendance;
                    const netAmount =
                      row.netAmountPaid ?? row.balanceAmount ?? row.salaryAmount;
                    return (
                      <tr
                        key={row._id ?? `${row.employeeId}-${rowIndex}`}
                        className={`text-[#252525] dark:text-white ${
                          index % 2 === 0
                            ? "bg-[#FAFAFB] dark:bg-[#2C2C2C]"
                            : "bg-[#F1F1F1] dark:bg-[#303030]"
                        }`}
                      >
                        <td className="px-2 py-2.5">{row.employeeId || "—"}</td>
                        <td className="px-2 py-2.5 text-[#4883C2]">{row.employeeName || "—"}</td>
                        <td className="px-2 py-2.5">{row.designation || "—"}</td>
                        <td className="px-2 py-2.5">{formatCurrency(getAmount(row.salaryAmount))}</td>
                        <td className="px-2 py-2.5">{attendance == null ? "—" : `${attendance}%`}</td>
                        <td className="px-2 py-2.5">{formatCurrency(getAmount(netAmount))}</td>
                        <td className="px-2 py-2.5">{row.paymentMethod || "—"}</td>
                        <td className="px-2 py-2.5">{row.paymentType || "—"}</td>
                        <td className="px-2 py-2.5">{formatDate(row.paymentDate)}</td>
                        <td className="px-2 py-2.5">
                          <span
                            className={`inline-flex min-w-[58px] justify-center rounded px-2 py-1 ${
                              row.paymentStatus === "Paid"
                                ? "bg-[#EAF9F0] text-[#3A9A66]"
                                : "bg-[#FDECEC] text-[#D96A6A]"
                            }`}
                          >
                            {row.paymentStatus || "Pending"}
                          </span>
                        </td>
                        <td className="relative px-2 py-2 text-center">
                          <button
                            type="button"
                            aria-label={`Update salary for ${row.employeeName}`}
                            aria-expanded={actionOpenIndex === rowIndex}
                            onClick={() =>
                              setActionOpenIndex((current) =>
                                current === rowIndex ? null : rowIndex
                              )
                            }
                            className="rounded p-1 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </button>
                          {actionOpenIndex === rowIndex && (
                            <div className="absolute right-2 top-8 z-20 min-w-28 rounded border border-gray-200 bg-white py-1 text-left shadow-lg dark:border-gray-600 dark:bg-[#3f3f3f]">
                              <button
                                type="button"
                                onClick={() => {
                                  const salaryIndex = salaryWages.findIndex(
                                    (salary) =>
                                      row._id
                                        ? salary._id === row._id
                                        : salary.employeeId === row.employeeId
                                  );
                                  openEditor(salaryIndex < 0 ? 0 : salaryIndex);
                                }}
                                className="w-full px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700"
                              >
                                Update salary
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </main>

      {isEditorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleSave}
            className="relative max-h-[90vh] w-full max-w-[380px] overflow-y-auto rounded-lg bg-white p-2.5 shadow-xl dark:bg-[#343434]"
          >
            <button
              type="button"
              onClick={() => setIsEditorOpen(false)}
              aria-label="Close update salary dialog"
              className="absolute right-3 top-2 text-xl leading-none text-gray-500 hover:text-gray-800"
            >
              &times;
            </button>
            <h2 className="mb-2 text-[14px] font-semibold">Update Salary</h2>

            <section className="rounded-lg border border-[#E6E8EE] p-2 dark:border-gray-600">
              <h3 className="mb-2 text-[13px] font-medium text-[#27324A] dark:text-white">
                Educational Qualification
              </h3>
              <div className="space-y-1.5">
                <label className="block text-[10px] text-[#3C465B] dark:text-gray-300">
                  Payment Type
                  <select
                    value={paymentType}
                    onChange={(event) => {
                      setPaymentType(event.target.value);
                      setSelectedEmployeeIds([]);
                    }}
                    className="mt-0.5 block h-[23px] w-full rounded border border-[#DDE1E8] bg-white px-2 text-[10px] dark:border-gray-600 dark:bg-[#252525]"
                  >
                    <option value="Salary">Salary</option>
                    <option value="Bonus">Bonus</option>
                    <option value="Reimbursement">Reimbursement</option>
                  </select>
                </label>
                <label className="block text-[10px] text-[#3C465B] dark:text-gray-300">
                  Role
                  <select
                    value={selectedRole}
                    onChange={(event) => {
                      setSelectedRole(event.target.value);
                      setSelectedEmployeeIds([]);
                    }}
                    className="mt-0.5 block h-[23px] w-full rounded border border-[#DDE1E8] bg-white px-2 text-[10px] dark:border-gray-600 dark:bg-[#252525]"
                  >
                    {roleOptions.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-[10px] text-[#3C465B] dark:text-gray-300">
                  Subject
                  <select
                    value={selectedSubject}
                    onChange={(event) => {
                      setSelectedSubject(event.target.value);
                      setSelectedEmployeeIds([]);
                    }}
                    className="mt-0.5 block h-[23px] w-full rounded border border-[#DDE1E8] bg-white px-2 text-[10px] dark:border-gray-600 dark:bg-[#252525]"
                  >
                    {subjectOptions.map((subject) => (
                      <option key={subject} value={subject}>
                        {subject}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </section>

            <section className="mt-2 rounded-lg border border-[#E6E8EE] p-2 dark:border-gray-600">
              <div className="mb-1.5 flex items-center justify-between">
                <h3 className="text-[13px] font-medium text-[#27324A] dark:text-white">
                  Teachers List
                </h3>
                <label className="flex items-center gap-1 text-[9px] text-[#3C465B] dark:text-gray-300">
                  <input
                    type="checkbox"
                    checked={allUpdateRowsSelected}
                    disabled={updateRows.length === 0}
                    onChange={(event) => {
                      if (event.target.checked) {
                        setSelectedEmployeeIds(
                          updateRows.map((row) => getWageKey(row))
                        );
                      } else {
                        setSelectedEmployeeIds([]);
                      }
                    }}
                    className="h-3 w-3 accent-[#576CBC]"
                  />
                  Select All
                </label>
              </div>
              <div className="max-h-36 space-y-1 overflow-y-auto">
                {updateRows.length === 0 ? (
                  <p className="py-3 text-center text-[10px] text-gray-500">
                    No employees match these selections.
                  </p>
                ) : (
                  updateRows.map((row) => {
                    const rowKey = getWageKey(row);
                    const checked = selectedEmployeeIds.includes(rowKey);
                    const isEditing = editingSalaryId === rowKey;
                    return (
                      <div
                        key={rowKey}
                        className="flex min-h-[25px] items-center gap-2 text-[10px]"
                      >
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          aria-label={`Select ${row.employeeName}`}
                          onClick={() =>
                            setSelectedEmployeeIds((current) =>
                              checked
                                ? current.filter((id) => id !== rowKey)
                                : [...current, rowKey]
                            )
                          }
                          className={`flex h-[11px] w-[11px] shrink-0 items-center justify-center rounded-full border ${
                            checked
                              ? "border-[#6379C1]"
                              : "border-[#9AA5B7]"
                          }`}
                        >
                          {checked && (
                            <span className="h-[5px] w-[5px] rounded-full bg-[#6379C1]" />
                          )}
                        </button>
                        <span className="min-w-0 flex-1 truncate font-medium text-[#27324A] dark:text-gray-100">
                          {row.employeeName}
                          <span className="ml-1 font-normal text-[#67A57C]">
                            {row.employmentType ?? "Full Time"}
                          </span>
                        </span>
                        <div className="flex h-[22px] w-[72px] items-center justify-end gap-1 rounded-md border border-[#A9B6D7] px-1.5 text-[9px] font-medium text-[#283451] dark:text-gray-100">
                          {isEditing ? (
                            <input
                              autoFocus
                              type="number"
                              min="0"
                              step="0.01"
                              aria-label={`Salary amount for ${row.employeeName}`}
                              value={salaryAmounts[rowKey] ?? ""}
                              onChange={(event) =>
                                setSalaryAmounts((current) => ({
                                  ...current,
                                  [rowKey]: event.target.value,
                                }))
                              }
                              onBlur={() => setEditingSalaryId(null)}
                              className="w-full bg-transparent text-right outline-none"
                            />
                          ) : (
                            <>
                              <span className="truncate">
                                {formatCurrency(
                                  getAmount(salaryAmounts[rowKey] ?? row.salaryAmount)
                                )}
                              </span>
                              <button
                                type="button"
                                aria-label={`Edit salary for ${row.employeeName}`}
                                onClick={() => setEditingSalaryId(rowKey)}
                                className="shrink-0 text-[#576CBC] hover:text-[#394F9A]"
                              >
                                <Pencil className="h-2.5 w-2.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {saveError && (
              <p role="alert" className="mt-2 text-[10px] text-red-600">
                {saveError}
              </p>
            )}
            <div className="mt-2 flex justify-end">
              <button
                type="submit"
                disabled={saving || selectedEmployeeIds.length === 0}
                className="rounded-md bg-[#576CBC] px-5 py-1.5 text-[11px] font-medium text-white hover:bg-[#4459A9] disabled:opacity-60"
              >
                {saving ? "Submitting..." : "Submit"}
              </button>
            </div>
          </form>
        </div>
      )}
    </BaseLayout3>
  );
}
