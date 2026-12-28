"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";

interface ProfileCompletionProps {
  refreshKey?: number;
}

const personalInformationFields = [
  ["firstName", "employeeName", "userName"],
  ["lastName"],
  ["email"],
  ["phoneNumber", "contact"],
  ["emergencyContactNumber"],
  ["idType"],
  ["idProof", "passportNumber"],
  ["gender"],
  ["dateOfBirth"],
  ["bloodGroup"],
  ["maritalStatus"],
  ["residentialAddress", "address", "city", "country"],
];

const documentFields = [
  ["resume", "uploadResume", "resumeFile"],
  ["educationalCertificate", "educationalCertificates", "educationCertificate"],
  ["experienceCertificate", "experienceCertificates", "experienceDocuments"],
  ["governmentIdProof", "governmentIdDocument", "idProofDocument"],
  ["addressProof", "addressProofDocument"],
  ["bankDetails", "bankDetailsDocument", "bankDocument", "bankProof"],
];

const employmentFields = [
  ["employeeId"],
  ["designation", "role"],
  ["employmentType"],
  ["salaryType"],
  ["salaryAmount", "currentSalary", "expectedSalary"],
  ["department"],
  ["preferedWorkingHours"],
  ["preferedShiftFrom"],
  ["preferedShiftTo"],
  ["preferedWorkingDays"],
  ["joinDate", "joiningDate", "dateOfJoining"],
];

function hasValue(value: unknown): boolean {
  if (typeof value === "string") {
    return value.trim().length > 0 && value.trim() !== "—";
  }
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.some(hasValue);
  if (value && typeof value === "object") return Object.keys(value).length > 0;
  return value === true;
}

function isFieldGroupComplete(
  employee: Record<string, unknown>,
  fields: string[],
): boolean {
  return fields.some((field) => hasValue(employee[field]));
}

function calculateCompletion(employee: Record<string, unknown>): number {
  const fieldGroups = [
    ...personalInformationFields,
    ...documentFields,
    ...employmentFields,
  ];
  const completedFields = fieldGroups.filter((fields) =>
    isFieldGroupComplete(employee, fields),
  ).length;

  return Math.round((completedFields / fieldGroups.length) * 100);
}

const ProfileCompletion = ({ refreshKey = 0 }: ProfileCompletionProps) => {
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrent = true;

    const fetchProfileCompletion = async () => {
      setLoading(true);
      setError("");

      const employeeId =
        localStorage.getItem("AcademicCoachPortalUserId") ||
        localStorage.getItem("AcademicCoachPortalId");
      const token = localStorage.getItem("AcademicCoachAuthToken");

      if (!employeeId || !token) {
        if (isCurrent) {
          setError(
            !employeeId
              ? "AcademicCoach ID is missing."
              : "Authentication token is missing.",
          );
          setLoading(false);
        }
        return;
      }

      try {
        const response = await axios.get<Record<string, unknown>>(
          `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.OTHEREMPLOYEE.GET_OTHER_EMPLOYEE}/${encodeURIComponent(employeeId)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (isCurrent) {
          setProgress(calculateCompletion(response.data));
        }
      } catch (requestError: unknown) {
        if (isCurrent) {
          setError(
            axios.isAxiosError(requestError) && requestError.response?.status === 404
              ? "Your employee profile could not be found."
              : "Unable to calculate profile completion.",
          );
        }
      } finally {
        if (isCurrent) {
          setLoading(false);
        }
      }
    };

    void fetchProfileCompletion();
    return () => {
      isCurrent = false;
    };
  }, [refreshKey]);

  const boundedProgress = Math.min(100, Math.max(0, progress));

  return (
    <div className="space-y-2 px-2">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-[#010e30] dark:text-white">
          Profile completion
        </h2>

        <span className="text-sm font-semibold text-[#576CBC]">
          {loading ? "—" : `${boundedProgress}%`}
        </span>
      </div>

      <div
        className="h-3 w-full overflow-hidden rounded-full bg-[#d6dbee] dark:bg-[#414654]"
        role="progressbar"
        aria-label="Profile completion"
        aria-valuenow={boundedProgress}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={loading ? "Loading profile completion" : `${boundedProgress}%`}
      >
        <div
          className="h-full rounded-full bg-[#576CBC] transition-all duration-500"
          style={{ width: `${loading ? 0 : boundedProgress}%` }}
        />
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
};

export default ProfileCompletion;
