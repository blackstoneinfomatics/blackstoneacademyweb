"use client";

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { ChevronDown, MoreVertical, Pencil, Search, X } from "lucide-react";
import { MdTune } from "react-icons/md";
import BaseLayout3 from "@/app/(tenant)/modules/users/supervisor/components/BaseLayout3";
import SupervisorHeader from "../../components/supervisorHeader";
import Pagination from "@/components/Pagination";
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";
import { IoCloseOutline } from "react-icons/io5";

interface SalaryWage {
  _id?: string;
  employeeId: string;
  employeeName: string;
  designation: string;
  role?: string;
  subject?: string;
  position?: string;
  classType?: string;
  employmentType?: string;
  salaryAmount: string | number;
  deductionAmount?: string | number;
  paidLeaveAmount?: string | number;
  unpaidLeaveDeduction?: string | number;
  totalWorkingDays?: number;
  presentDays?: number;
  absentDays?: number;
  leaveTaken?: number;
  paidLeave?: number;
  unpaidLeave?: number;
  assignedClasses?: number;
  completedClasses?: number;
  cancelledClasses?: number;
  balanceAmount?: string | number;
  attendancePercentage?: string | number;
  attendancePercent?: string | number;
  attendance?: string | number;
  netAmountPaid?: string | number;
  paymentMethod?: string;
  paymentType?: string;
  paymentDate?: string;
  paymentStatus: string;
  isDemo?: boolean;
}

interface WageResponse {
  expenses?: SalaryWage[];
}

const ITEMS_PER_PAGE = 10;

const DEMO_SALARY_WAGES: SalaryWage[] = [
  {
    employeeId: "DEMO-001",
    employeeName: "Asha Menon",
    designation: "Teacher",
    role: "Teachers",
    subject: "English",
    employmentType: "Full Time",
    salaryAmount: 42000,
    deductionAmount: 500,
    balanceAmount: 41500,
    attendancePercentage: 96,
    netAmountPaid: 41500,
    paymentMethod: "Bank Transfer",
    paymentType: "Salary",
    paymentDate: "2026-11-30",
    paymentStatus: "Paid",
    isDemo: true,
  },
  {
    employeeId: "DEMO-002",
    employeeName: "Rohan Iyer",
    designation: "Teacher",
    role: "Teachers",
    subject: "Mathematics",
    employmentType: "Full Time",
    salaryAmount: 46000,
    deductionAmount: 0,
    balanceAmount: 46000,
    attendancePercentage: 98,
    netAmountPaid: 46000,
    paymentMethod: "Bank Transfer",
    paymentType: "Salary",
    paymentDate: "2026-11-30",
    paymentStatus: "Paid",
    isDemo: true,
  },
  {
    employeeId: "DEMO-003",
    employeeName: "Nisha Rao",
    designation: "Teacher",
    role: "Teachers",
    subject: "Science",
    employmentType: "Part Time",
    salaryAmount: 32000,
    deductionAmount: 0,
    balanceAmount: 32000,
    attendancePercentage: 93,
    netAmountPaid: 32000,
    paymentMethod: "UPI",
    paymentType: "Salary",
    paymentDate: "2026-11-30",
    paymentStatus: "Paid",
    isDemo: true,
  },
  {
    employeeId: "DEMO-004",
    employeeName: "Kabir Shah",
    designation: "Teacher",
    role: "Teachers",
    subject: "Computer Science",
    employmentType: "Full Time",
    salaryAmount: 51000,
    deductionAmount: 0,
    balanceAmount: 51000,
    attendancePercentage: 99,
    netAmountPaid: 51000,
    paymentMethod: "Bank Transfer",
    paymentType: "Salary",
    paymentDate: "2026-11-30",
    paymentStatus: "Paid",
    isDemo: true,
  },
  {
    employeeId: "DEMO-005",
    employeeName: "Meera Nair",
    designation: "Teacher",
    role: "Teachers",
    subject: "English",
    employmentType: "Full Time",
    salaryAmount: 44000,
    deductionAmount: 0,
    balanceAmount: 44000,
    attendancePercentage: 95,
    netAmountPaid: 44000,
    paymentMethod: "Bank Transfer",
    paymentType: "Salary",
    paymentDate: "2026-11-30",
    paymentStatus: "Pending",
    isDemo: true,
  },
  {
    employeeId: "DEMO-006",
    employeeName: "Arjun Das",
    designation: "Teacher",
    role: "Teachers",
    subject: "Mathematics",
    employmentType: "Part Time",
    salaryAmount: 28000,
    deductionAmount: 0,
    balanceAmount: 28000,
    attendancePercentage: 91,
    netAmountPaid: 28000,
    paymentMethod: "UPI",
    paymentType: "Salary",
    paymentDate: "2026-11-30",
    paymentStatus: "Pending",
    isDemo: true,
  },
  {
    employeeId: "DEMO-007",
    employeeName: "Tara Bose",
    designation: "Teacher",
    role: "Teachers",
    subject: "Science",
    employmentType: "Full Time",
    salaryAmount: 47000,
    deductionAmount: 0,
    balanceAmount: 47000,
    attendancePercentage: 97,
    netAmountPaid: 47000,
    paymentMethod: "Bank Transfer",
    paymentType: "Salary",
    paymentDate: "2026-11-30",
    paymentStatus: "Pending",
    isDemo: true,
  },
  {
    employeeId: "DEMO-008",
    employeeName: "Vikram Joshi",
    designation: "Teacher",
    role: "Teachers",
    subject: "Computer Science",
    employmentType: "Full Time",
    salaryAmount: 53000,
    deductionAmount: 0,
    balanceAmount: 53000,
    attendancePercentage: 94,
    netAmountPaid: 53000,
    paymentMethod: "Bank Transfer",
    paymentType: "Salary",
    paymentDate: "2026-11-30",
    paymentStatus: "Pending",
    isDemo: true,
  },
  {
    employeeId: "DEMO-009",
    employeeName: "Isha Kapoor",
    designation: "Teacher",
    role: "Teachers",
    subject: "English",
    employmentType: "Part Time",
    salaryAmount: 30000,
    deductionAmount: 0,
    balanceAmount: 30000,
    attendancePercentage: 89,
    netAmountPaid: 30000,
    paymentMethod: "UPI",
    paymentType: "Salary",
    paymentDate: "2026-11-30",
    paymentStatus: "Pending",
    isDemo: true,
  },
  {
    employeeId: "DEMO-010",
    employeeName: "Dev Patel",
    designation: "Teacher",
    role: "Teachers",
    subject: "Mathematics",
    employmentType: "Full Time",
    salaryAmount: 49000,
    deductionAmount: 0,
    balanceAmount: 49000,
    attendancePercentage: 96,
    netAmountPaid: 49000,
    paymentMethod: "Bank Transfer",
    paymentType: "Salary",
    paymentDate: "2026-11-30",
    paymentStatus: "Pending",
    isDemo: true,
  },
];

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
        month: "short",
        day: "numeric",
        year: "numeric",
      });
};

const getDateFilterValue = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

const formatDetailValue = (value?: string | number) =>
  value == null || value === "" ? "—" : String(value);

const formatDetailCurrency = (value?: string | number) =>
  value == null || value === "" ? "—" : formatCurrency(getAmount(value));

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export default function SupervisorSalaryWagesPage() {
  const [salaryWages, setSalaryWages] = useState<SalaryWage[]>([]);
  const [searchText, setSearchText] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterDesignation, setFilterDesignation] = useState("");
  const [filterPaymentMethod, setFilterPaymentMethod] = useState("");
  const [filterPaymentType, setFilterPaymentType] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [, setLoadError] = useState("");
  const [isDemoData, setIsDemoData] = useState(false);
  const [actionOpenIndex, setActionOpenIndex] = useState<number | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [selectedDetails, setSelectedDetails] = useState<SalaryWage | null>(null);
  const [paymentType, setPaymentType] = useState("Salary");
  const [selectedRole, setSelectedRole] = useState("Teachers");
  const [selectedSubject, setSelectedSubject] = useState("UI / UX Designer");
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<string[]>([]);
  const [salaryAmounts, setSalaryAmounts] = useState<Record<string, string>>({});
  const [editingSalaryId, setEditingSalaryId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const fetchSalaryWages = async () => {
      const token = localStorage.getItem("SupervisorAuthToken");
      if (!token) {
        setSalaryWages(DEMO_SALARY_WAGES);
        setIsDemoData(true);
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
        const expenses = Array.isArray(response.data?.expenses)
          ? response.data.expenses
          : [];
        if (expenses.length > 0) {
          setSalaryWages(expenses);
        } else {
          setSalaryWages(DEMO_SALARY_WAGES);
          setIsDemoData(true);
        }
      } catch (error) {
        console.error("Failed to fetch salary wages:", error);
        setSalaryWages(DEMO_SALARY_WAGES);
        setIsDemoData(true);
        setLoadError(
          "Unable to load  salary data"
        );
      } finally {
        setLoading(false);
      }
    };

    void fetchSalaryWages();
  }, []);

  const designationOptions = useMemo(
    () =>
      Array.from(
        new Set(
          salaryWages
            .map((row) => row.designation)
            .filter((value): value is string => Boolean(value))
        )
      ),
    [salaryWages]
  );
  const paymentMethodOptions = useMemo(
    () =>
      Array.from(
        new Set(
          salaryWages
            .map((row) => row.paymentMethod)
            .filter((value): value is string => Boolean(value))
        )
      ),
    [salaryWages]
  );
  const paymentTypeOptions = useMemo(
    () =>
      Array.from(
        new Set(
          salaryWages
            .map((row) => row.paymentType)
            .filter((value): value is string => Boolean(value))
        )
      ),
    [salaryWages]
  );
  const paymentStatusOptions = useMemo(
    () =>
      Array.from(
        new Set(
          salaryWages
            .map((row) => row.paymentStatus)
            .filter((value): value is string => Boolean(value))
        )
      ),
    [salaryWages]
  );

  const filteredData = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return salaryWages.filter((row) => {
      const statusMatches =
        !filterStatus ||
        row.paymentStatus?.toLowerCase() === filterStatus.toLowerCase();
      const designationMatches =
        !filterDesignation || row.designation === filterDesignation;
      const paymentMethodMatches =
        !filterPaymentMethod || row.paymentMethod === filterPaymentMethod;
      const paymentTypeMatches =
        !filterPaymentType || row.paymentType === filterPaymentType;
      const paymentDate = getDateFilterValue(row.paymentDate);
      const hasDateFilter = Boolean(fromDate || toDate);
      const dateMatches =
        !hasDateFilter ||
        (Boolean(paymentDate) &&
          (!fromDate || paymentDate >= fromDate) &&
          (!toDate || paymentDate <= toDate));
      const searchMatches =
        !query ||
        [
          row.employeeId,
          row.employeeName,
          row.designation,
          row.salaryAmount,
          row.attendancePercentage ?? row.attendancePercent ?? row.attendance,
          row.netAmountPaid ?? row.balanceAmount,
          row.paymentMethod,
          row.paymentType,
          row.paymentDate,
          row.paymentStatus,
        ].some((value) => String(value ?? "").toLowerCase().includes(query));
      return (
        statusMatches &&
        designationMatches &&
        paymentMethodMatches &&
        paymentTypeMatches &&
        dateMatches &&
        searchMatches
      );
    });
  }, [
    filterDesignation,
    filterPaymentMethod,
    filterPaymentType,
    filterStatus,
    fromDate,
    salaryWages,
    searchText,
    toDate,
  ]);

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
    if (selectedRows.some((row) => row.isDemo)) {
      setSaveError("Demo records are display-only and cannot be submitted.");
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
        onUpdateSalary={openEditor}
      />

      <main className="space-y-3 pb-5">
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
            <article
              key={card.title}
              className="rounded-xl bg-[#F3F4FB] p-2.5 dark:bg-[#252525]"
            >
              <div className="min-h-[96px] rounded-lg bg-[#fdfdfe] px-3 py-3 shadow-[0_1px_4px_0_rgba(0,0,0,0.06)] dark:border-gray-700 dark:bg-[#343434] sm:px-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-base font-semibold leading-5 text-[#5D73C6]">
                    {card.title}
                  </h2>
                  <p className="shrink-0 text-right text-xs font-semibold text-[#5D73C6]">
                    Employees: {card.employees}
                  </p>
                </div>
                <div className="mt-3 flex items-end justify-between gap-3">
                  <p className="text-xl font-bold leading-6 text-[#5D73C6]">
                    {formatCurrency(card.amount)}
                  </p>
                  <p className="text-right text-[11px] leading-4 text-[#7184C7]">
                    60% increase than Last Month
                  </p>
                </div>
              </div>
            </article>
          ))}
        </section>

        <section className="overflow-hidden rounded-lg bg-[#FAFAFB] dark:bg-[#343434]">
          <div className="flex justify-between items-center px-4 py-0 rounded-md dark:bg-[#343434]">
                              <div className="flex items-center gap-2 text-sm text-gray-500">
                                <Search className="w-4 h-4 text-gray-400 dark:text-gray-400" />
                                <input
                                  type="text"
                                  name="searchText"
                                  aria-label="Search salary records"
                                  placeholder="Search"
                                  className="bg-transparent outline-none text-[15px] w-52 py-3"
                                  value={searchText}
                                  onChange={(e) => {
                                    setSearchText(e.target.value);
                                    setCurrentPage(1);
                                  }}
                                />
                              </div>
          
                              <div
                                className="flex items-center gap-2 text-sm text-gray-400 dark:border-[#606060] py-2 border-r-2 border-l-2 px-48 -ml-60 cursor-pointer"
                                onClick={() => setShowModal(true)}
                              >
                                {/* <BsFilterLeft /> */}
                                <MdTune className="w-4 h-4" />
                                <span>Filter</span>
                              </div>
                              {/* Modal */}
                              {showModal && (
                                <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center">
                                  <div className="bg-white p-6 rounded-lg w-[500px] relative dark:bg-[#252525]">
                                    {/* X Icon for close */}
                                    <button
                                      className="absolute top-2 right-3 text-gray-400 text-2xl font-bold hover:text-gray-600"
                                      onClick={() => setShowModal(false)}
                                      aria-label="Close filter modal"
                                    >
                                      <IoCloseOutline />
                                    </button>
                                    <h2 className="text-lg font-semibold mb-4">
                                      Filter by
                                    </h2>
                                    {/* Payment date range */}
                                    <div className="mb-4">
                                      <label className="text-sm font-medium mb-1 dark:text-[#D6D6D6]">
                                        Payment Date Range
                                      </label>
                                      <div className="flex gap-2 mb-2">
                                        <input
                                          type="date"
                                          className="w-1/2 px-3 py-2 border rounded text-xs text-[#343434] dark:text-white dark:bg-[#343434] dark:border-[#5C5C5C]"
                                          value={fromDate}
                                          onChange={(e) => setFromDate(e.target.value)}
                                        />
                                        <input
                                          type="date"
                                          className="w-1/2 px-3 py-2 border rounded text-xs text-[#343434] dark:text-white dark:bg-[#343434] dark:border-[#5C5C5C]"
                                          value={toDate}
                                          onChange={(e) => setToDate(e.target.value)}
                                        />
                                      </div>
                                    </div>
                                    {/* Designation */}
                                    <div className="mb-4">
                                      <label
                                        htmlFor="salary-designation-filter"
                                        className="block text-sm font-medium mb-1"
                                      >
                                        Designation
                                      </label>
                                      <select
                                        id="salary-designation-filter"
                                        className="w-full border rounded-md p-2 text-[12px] dark:bg-[#343434] dark:text-[#D6D6D6] dark:border-[#565656]"
                                        value={filterDesignation}
                                        onChange={(event) => {
                                          setFilterDesignation(event.target.value);
                                          setCurrentPage(1);
                                        }}
                                      >
                                        <option value="">All designations</option>
                                        {designationOptions.map((option) => (
                                          <option key={option} value={option}>
                                            {option}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                    {/* Payment method */}
                                    <div className="mb-4">
                                      <label
                                        htmlFor="salary-payment-method-filter"
                                        className="block text-sm font-medium mb-1"
                                      >
                                        Payment Method
                                      </label>
                                      <select
                                        id="salary-payment-method-filter"
                                        className="w-full border rounded-md p-2 text-[12px] dark:bg-[#343434] dark:text-[#D6D6D6] dark:border-[#565656]"
                                        value={filterPaymentMethod}
                                        onChange={(event) => {
                                          setFilterPaymentMethod(event.target.value);
                                          setCurrentPage(1);
                                        }}
                                      >
                                        <option value="">All payment methods</option>
                                        {paymentMethodOptions.map((option) => (
                                          <option key={option} value={option}>
                                            {option}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                    {/* Payment type */}
                                    <div className="mb-4">
                                      <label
                                        htmlFor="salary-payment-type-filter"
                                        className="block text-sm font-medium mb-1"
                                      >
                                        Payment Type
                                      </label>
                                      <select
                                        id="salary-payment-type-filter"
                                        className="w-full border rounded-md p-2 text-[12px] dark:bg-[#343434] dark:text-[#D6D6D6] dark:border-[#565656]"
                                        value={filterPaymentType}
                                        onChange={(event) => {
                                          setFilterPaymentType(event.target.value);
                                          setCurrentPage(1);
                                        }}
                                      >
                                        <option value="">All payment types</option>
                                        {paymentTypeOptions.map((option) => (
                                          <option key={option} value={option}>
                                            {option}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                    {/* Payment status */}
                                    <div className="mb-6">
                                      <label
                                        htmlFor="salary-payment-status-filter"
                                        className="block text-sm font-medium mb-1"
                                      >
                                        Payment Status
                                      </label>
                                      <select
                                        id="salary-payment-status-filter"
                                        className="w-full border rounded-md p-2 text-[12px] dark:bg-[#343434] dark:text-[#D6D6D6] dark:border-[#565656]"
                                        value={filterStatus}
                                        onChange={(event) => {
                                          setFilterStatus(event.target.value);
                                          setCurrentPage(1);
                                        }}
                                      >
                                        <option value="">All payment statuses</option>
                                        {paymentStatusOptions.map((option) => (
                                          <option key={option} value={option}>
                                            {option}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                    {/* Buttons */}
                                    <div className="flex justify-end gap-3">
                                      <button
                                        onClick={() => {
                                          setSearchText("");
                                          setFromDate("");
                                          setToDate("");
                                          setFilterDesignation("");
                                          setFilterPaymentMethod("");
                                          setFilterPaymentType("");
                                          setFilterStatus("");
                                          setCurrentPage(1);
                                        }}
                                        className="px-4 py-1 rounded-md border border-[#576CBC] text-[#576CBC] font-medium"
                                        type="button"
                                      >
                                        Reset
                                      </button>
                                      <button
                                        className="px-4 py-1 rounded-md bg-[#576CBC] text-white font-medium"
                                        onClick={() => {
                                          setCurrentPage(1);
                                          setShowModal(false);
                                        }}
                                        type="button"
                                      >
                                        Submit
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}
                              <div className="flex items-center gap-2 text-[14px] text-gray-400 dark:text-gray-400">
                                <span className="text-left -ml-60 ">
                                  Showing {pageRows.length} of {filteredData.length}
                                </span>
                              </div>
                            </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] table-fixed border-collapse text-[13px]">
              <thead className="bg-[#4C6993] text-left text-white">
                <tr>
                  {[
                    ["Employee ID", "8%"],
                    ["Employee Name", "11%"],
                    ["Designation", "10%"],
                    ["Salary Amount", "9%"],
                    ["Attendance %", "9%"],
                    ["Net Amount Paid", "11%"],
                    ["Payment Method", "10%"],
                    ["Payment Type", "9%"],
                    ["Date", "10%"],
                    ["Status", "7%"],
                    ["Action", "6%"],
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
                    <td colSpan={11} className="px-3 text-[11px] py-8 text-center text-gray-500">
                      Loading salary records...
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
                            aria-label={`Actions for ${row.employeeName}`}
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
                            <div className="absolute right-2 top-8 z-20 min-w-36 rounded border border-gray-200 bg-white py-1 text-left shadow-lg dark:border-gray-600 dark:bg-[#3f3f3f]">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedDetails(row);
                                  setActionOpenIndex(null);
                                }}
                                className="w-full px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700"
                              >
                                View details
                              </button>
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

      {selectedDetails && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-5"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedDetails(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="salary-details-title"
            className="my-auto w-full max-w-[680px] rounded-lg bg-[#f7f7f6] p-3 text-[#101b36] shadow-2xl dark:bg-[#202020] dark:text-gray-100 sm:p-4"
          >
            <div className="mb-2 flex items-center justify-between">
              <div>
                <p className="text-[9px] text-slate-500 dark:text-gray-400">
                  Attendance Manage Daily
                </p>
                <h2 id="salary-details-title" className="text-sm font-semibold">
                  Teacher Attendance Details
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close salary details"
                onClick={() => setSelectedDetails(null)}
                className="rounded-full p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-700 dark:hover:bg-[#383838] dark:hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <section className="rounded-lg border border-gray-200 bg-white p-3 dark:border-[#3c3c3c] dark:bg-[#242424]">
              <h3 className="mb-2 text-xs font-medium">Employee Information</h3>
              <div className="flex flex-wrap items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-600">
                  {getInitials(selectedDetails.employeeName)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-base font-semibold">
                    {selectedDetails.employeeName}
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-500 dark:text-gray-400">
                    {[
                      selectedDetails.employeeId,
                      selectedDetails.employmentType,
                      selectedDetails.classType,
                      selectedDetails.subject ?? selectedDetails.position,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "—"}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${
                    selectedDetails.paymentStatus === "Paid"
                      ? "bg-[#d9f3df] text-[#318345]"
                      : "bg-[#fff1d8] text-[#b87900]"
                  }`}
                >
                  {selectedDetails.paymentStatus || "Pending"}
                </span>
              </div>
            </section>

            <section className="mt-2 rounded-lg border border-gray-200 bg-white p-3 dark:border-[#3c3c3c] dark:bg-[#242424]">
              <h3 className="mb-2 text-xs font-medium">Class Performance</h3>
              <div className="grid grid-cols-1 gap-3 text-[10px] sm:grid-cols-3">
                {[
                  ["Assigned Classes", selectedDetails.assignedClasses],
                  ["Completed Classes", selectedDetails.completedClasses],
                  ["Cancelled Classes", selectedDetails.cancelledClasses],
                ].map(([label, value]) => (
                  <div key={label} className="space-y-1">
                    <p className="text-slate-500 dark:text-gray-400">{label}</p>
                    <p className="font-medium">{formatDetailValue(value)}</p>
                  </div>
                ))}
              </div>
            </section>

            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-[0.8fr_1.2fr]">
              <section className="rounded-lg border border-gray-200 bg-white p-3 dark:border-[#3c3c3c] dark:bg-[#242424]">
                <h3 className="mb-2 text-xs font-medium">
                  Attendance &amp; Leave Details
                </h3>
                <div className="space-y-2">
                  {[
                    {
                      label: "Attendance",
                      value:
                        selectedDetails.attendancePercentage ??
                        selectedDetails.attendancePercent ??
                        selectedDetails.attendance,
                      isPercentage: true,
                    },
                    {
                      label: "Total Working Days",
                      value: selectedDetails.totalWorkingDays,
                    },
                    { label: "Present Days", value: selectedDetails.presentDays },
                    { label: "Absent Days", value: selectedDetails.absentDays },
                    { label: "Leave Taken", value: selectedDetails.leaveTaken },
                    { label: "Paid Leave", value: selectedDetails.paidLeave },
                    { label: "Unpaid Leave", value: selectedDetails.unpaidLeave },
                  ].map(({ label, value, isPercentage }) => (
                    <div
                      key={label}
                      className="flex justify-between gap-2 text-[10px]"
                    >
                      <span className="text-slate-600 dark:text-gray-300">
                        {label}
                      </span>
                      <span className="text-right font-medium">
                        {value == null
                          ? "—"
                          : `${formatDetailValue(value)}${isPercentage ? "%" : ""}`}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-lg border border-gray-200 bg-white p-3 dark:border-[#3c3c3c] dark:bg-[#242424]">
                <h3 className="mb-2 text-xs font-medium">Salary Details</h3>
                <div className="mb-1 flex justify-between text-[10px] text-slate-500 dark:text-gray-400">
                  <span>Attendance Details</span>
                  <span>Amount</span>
                </div>
                <div className="space-y-2">
                  {[
                    ["Basic Salary", formatDetailCurrency(selectedDetails.salaryAmount)],
                    ["Paid Leave", formatDetailCurrency(selectedDetails.paidLeaveAmount)],
                    [
                      "Unpaid Leave Deduction",
                      formatDetailCurrency(selectedDetails.unpaidLeaveDeduction),
                    ],
                    [
                      "Other Deductions",
                      formatDetailCurrency(selectedDetails.deductionAmount),
                    ],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex justify-between gap-2 text-[10px]"
                    >
                      <span className="text-slate-600 dark:text-gray-300">
                        {label}
                      </span>
                      <span className="text-right font-medium">{value}</span>
                    </div>
                  ))}
                  <div className="flex justify-between gap-2 border-t border-gray-100 pt-2 text-xs font-semibold dark:border-[#3c3c3c]">
                    <span>Final Payable Salary</span>
                    <span className="text-green-700 dark:text-green-400">
                      {formatCurrency(
                        getAmount(
                          selectedDetails.balanceAmount ??
                            selectedDetails.netAmountPaid ??
                            getAmount(selectedDetails.salaryAmount) -
                              getAmount(selectedDetails.deductionAmount)
                        )
                      )}
                    </span>
                  </div>
                </div>
              </section>
            </div>
          </section>
        </div>
      )}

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
            <h2 className="mb-2 text-[16px] font-semibold">Update Salary</h2>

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
                              disabled={isDemoData}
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
                                disabled={isDemoData}
                                aria-label={`Edit salary for ${row.employeeName}`}
                                onClick={() => setEditingSalaryId(rowKey)}
                                className="shrink-0 text-[#576CBC] hover:text-[#394F9A] disabled:cursor-not-allowed disabled:opacity-50"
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
                disabled={
                  saving ||
                  isDemoData ||
                  selectedEmployeeIds.length === 0 ||
                  salaryWages.some(
                    (row) =>
                      row.isDemo && selectedEmployeeIds.includes(getWageKey(row))
                  )
                }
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
