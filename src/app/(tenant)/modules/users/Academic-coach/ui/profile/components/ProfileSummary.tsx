"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import {
  LuCheck,
  LuMail,
  LuPhone,
  LuUsers,
} from "react-icons/lu";
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";

interface OtherEmployee {
  employeeId?: string;
  employeeName?: string;
  firstName?: string;
  lastName?: string;
  userName?: string;
  email?: string;
  phoneNumber?: string | number;
  contact?: string | number;
  status?: string;
  designation?: string | string[];
  role?: string | string[];
  joinDate?: string;
  joiningDate?: string;
  dateOfJoining?: string;
  createdAt?: string;
  resume?: unknown;
  educationalCertificate?: unknown;
  experienceCertificate?: unknown;
  governmentIdProof?: unknown;
  addressProof?: unknown;
  bankDetails?: unknown;
}

interface ProfileSummaryProps {
  onEdit?: () => void;
}

function getDisplayValue(...values: unknown[]): string {
  const value = values.find(
    (item) => item !== null && item !== undefined && item !== "",
  );

  if (Array.isArray(value)) {
    return value.join(", ") || "—";
  }

  return value === undefined ? "—" : String(value);
}

function formatDate(value?: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "—";
}

function isPresent(value: unknown): boolean {
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return value !== undefined && value !== null;
}

const ProfileSummary = ({ onEdit }: ProfileSummaryProps) => {
  const [employee, setEmployee] = useState<OtherEmployee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrent = true;

    const fetchEmployee = async () => {
      const employeeId =
        localStorage.getItem("AcademicCoachPortalUserId") ||
        localStorage.getItem("AcademicCoachPortalId");
      const token = localStorage.getItem("AcademicCoachAuthToken");

      if (!employeeId || !token) {
        setError(
          !employeeId
            ? "AcademicCoach ID is missing."
            : "Authentication token is missing.",
        );
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get<OtherEmployee>(
          `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.OTHEREMPLOYEE.GET_OTHER_EMPLOYEE}/${encodeURIComponent(employeeId)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (isCurrent) {
          setEmployee(response.data);
        }
      } catch (requestError: unknown) {
        if (isCurrent) {
          setError(
            axios.isAxiosError(requestError) && requestError.response?.status === 404
              ? "Your employee profile could not be found."
              : "Unable to load your profile summary.",
          );
        }
      } finally {
        if (isCurrent) {
          setLoading(false);
        }
      }
    };

    void fetchEmployee();

    return () => {
      isCurrent = false;
    };
  }, []);

  const fullName =
    [employee?.firstName, employee?.lastName].filter(Boolean).join(" ") ||
    getDisplayValue(employee?.employeeName, employee?.userName);
  const designation = getDisplayValue(employee?.designation, employee?.role, "AcademicCoach");
  const joinedDate = formatDate(
    employee?.joinDate ||
      employee?.joiningDate ||
      employee?.dateOfJoining ||
      employee?.createdAt,
  );
  const documentCount = [
    employee?.resume,
    employee?.educationalCertificate,
    employee?.experienceCertificate,
    employee?.governmentIdProof,
    employee?.addressProof,
    employee?.bankDetails,
  ].filter(isPresent).length;
  const hasPersonalInfo = Boolean(
    employee?.firstName &&
      employee?.lastName &&
      employee?.email &&
      (employee?.phoneNumber || employee?.contact),
  );
  const hasEmploymentInfo = Boolean(
    employee?.employeeId && (employee?.designation || employee?.role),
  );
  const status = employee?.status?.trim();
  const statusIsActive =
    status?.toLowerCase().includes("active") ||
    status?.toLowerCase().includes("present");

  return (
    <div className="flex flex-col gap-4 rounded-lg bg-[#f1f2f8] p-5 dark:bg-[#30343f] lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <div
          aria-label={`${fullName} initials`}
          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-lg font-semibold text-[#2455ba]"
        >
          {getInitials(fullName)}
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold text-[#101828] dark:text-white">
              {loading ? "Loading profile..." : fullName}
            </h2>

            {status && (
              <span
                className={`rounded-full px-3 py-1 text-xs ${
                  statusIsActive
                    ? "bg-[#cdebd7] text-[#287747]"
                    : "bg-[#e2e7ed] text-[#45505c]"
                }`}
              >
                {status}
              </span>
            )}

            <span className="flex items-center gap-1 rounded-full bg-[#e2e7ed] px-3 py-1 text-xs text-[#45505c]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#45505c]" />
              {designation}
            </span>

            {joinedDate && (
              <span className="text-xs text-[#6b7280] dark:text-gray-400">
                Joined {joinedDate}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#667085] dark:text-gray-300">
            <span className="flex items-center gap-1.5">
              <LuUsers size={14} />
              {getDisplayValue(employee?.employeeId)}
            </span>
            <span className="flex items-center gap-1.5">
              <LuMail size={14} />
              {getDisplayValue(employee?.email)}
            </span>
            <span className="flex items-center gap-1.5">
              <LuPhone size={14} />
              {getDisplayValue(employee?.phoneNumber, employee?.contact)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${
                hasPersonalInfo
                  ? "bg-[#dcfce7] text-[#15803d]"
                  : "bg-[#fef3c7] text-[#b45309]"
              }`}
            >
              {hasPersonalInfo && <LuCheck size={12} />}
              Personal info{hasPersonalInfo ? "" : " incomplete"}
            </span>

            <span
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${
                hasEmploymentInfo
                  ? "bg-[#dcfce7] text-[#15803d]"
                  : "bg-[#fef3c7] text-[#b45309]"
              }`}
            >
              {hasEmploymentInfo && <LuCheck size={12} />}
              Employment info{hasEmploymentInfo ? "" : " incomplete"}
            </span>

            <span className="rounded-full bg-[#fef3c7] px-2.5 py-1 text-xs text-[#b45309]">
              Documents: {documentCount}/6 uploaded
            </span>
          </div>

          {error && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onEdit}
        className="shrink-0 self-start rounded-lg bg-[#576CBC] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#485ba5] lg:self-auto"
      >
        Edit Profile
      </button>
    </div>
  );
};

export default ProfileSummary;
