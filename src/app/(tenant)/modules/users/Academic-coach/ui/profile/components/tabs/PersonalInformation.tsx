"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";
import { ProfileCard, DetailRow, SkillGroup } from "../ProfileShared";

interface OtherEmployee {
  _id?: string;
  employeeId?: string;
  employeeName?: string;
  firstName?: string;
  lastName?: string;
  userName?: string;
  email?: string;
  phoneNumber?: string | number;
  contact?: string | number;
  emergencyContactNumber?: string | number;
  idType?: string;
  idProof?: string;
  passportNumber?: string;
  gender?: string;
  dateOfBirth?: string;
  bloodGroup?: string;
  maritalStatus?: string;
  address?: string;
  residentialAddress?: string;
  city?: string;
  country?: string;
  designation?: string | string[];
  role?: string | string[];
  employmentType?: string;
  salaryType?: string;
  salaryAmount?: number | string;
  currentSalary?: number | string;
  expectedSalary?: number | string;
  skills?: string[] | string;
  languagesKnown?: string[] | string;
  languages?: string[] | string;
}

function displayValue(...values: unknown[]): string {
  const value = values.find(
    (item) => item !== null && item !== undefined && item !== "",
  );

  if (Array.isArray(value)) {
    return value.join(", ") || "—";
  }

  return value === undefined ? "—" : String(value);
}

function getSkills(value?: string[] | string): string[] {
  const skills = Array.isArray(value) ? value : value?.split(",");
  return skills?.map((skill) => skill.trim()).filter(Boolean) ?? [];
}

const PersonalInformation = () => {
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
            ? "Unable to load your profile: academic coach ID is missing."
            : "Unable to load your profile: authentication token is missing.",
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
              "Content-Type": "application/json",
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
              : "Unable to load your profile. Please try again later.",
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

  const personalDetails = [
    {
      label: "First Name",
      value: displayValue(
        employee?.firstName,
        employee?.employeeName,
        employee?.userName,
      ),
    },
    { label: "Last Name", value: displayValue(employee?.lastName) },
    { label: "Email", value: displayValue(employee?.email) },
    {
      label: "Mobile Number",
      value: displayValue(employee?.phoneNumber, employee?.contact),
    },
    {
      label: "Emergency Contact",
      value: displayValue(employee?.emergencyContactNumber),
    },
    { label: "ID Type", value: displayValue(employee?.idType) },
    {
      label: "ID Proof",
      value: displayValue(employee?.idProof, employee?.passportNumber),
    },
    { label: "Gender", value: displayValue(employee?.gender) },
    { label: "Date of Birth", value: displayValue(employee?.dateOfBirth) },
    { label: "Blood Group", value: displayValue(employee?.bloodGroup) },
    { label: "Marital Status", value: displayValue(employee?.maritalStatus) },
  ];

  const professionalDetails = [
    { label: "AcademicCoach ID", value: displayValue(employee?.employeeId) },
    { label: "Role", value: displayValue(employee?.designation, employee?.role) },
    { label: "Employment Type", value: displayValue(employee?.employmentType) },
    { label: "Salary Type", value: displayValue(employee?.salaryType) },
    {
      label: "Salary Amount",
      value: displayValue(
        employee?.salaryAmount != null
          ? `₹${Number(employee.salaryAmount).toLocaleString("en-IN")}`
          : undefined,
        employee?.currentSalary != null
          ? `₹${Number(employee.currentSalary).toLocaleString("en-IN")}`
          : undefined,
        employee?.expectedSalary != null
          ? `₹${Number(employee.expectedSalary).toLocaleString("en-IN")}`
          : undefined,
      ),
    },
  ];

  const address = displayValue(
    employee?.residentialAddress,
    employee?.address,
    [employee?.city, employee?.country].filter(Boolean).join(", "),
  );

  const statusMessage = loading ? "Loading profile..." : error;
  const skills = getSkills(employee?.skills);
  const languages = getSkills(employee?.languagesKnown ?? employee?.languages);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <ProfileCard title="Personal Information">
        {statusMessage && (
          <p
            role={error ? "alert" : "status"}
            className={`mb-3 text-sm ${error ? "text-red-600 dark:text-red-400" : "text-gray-500 dark:text-gray-400"}`}
          >
            {statusMessage}
          </p>
        )}

        <div className="space-y-2">
          {personalDetails.map((detail) => (
            <DetailRow key={detail.label} label={detail.label} value={detail.value} />
          ))}
          <DetailRow label="Address" value={address} />
        </div>
      </ProfileCard>

      <div className="flex flex-col gap-4">
        <ProfileCard title="Professional Details">
          <div className="space-y-2">
            {professionalDetails.map((detail) => (
              <DetailRow key={detail.label} label={detail.label} value={detail.value} />
            ))}
          </div>
        </ProfileCard>

        <ProfileCard title="Skills & Expertise" className="flex-1">
          <div className="space-y-3">
            <SkillGroup
              title="Skills"
              skills={skills.length ? skills : ["—"]}
            />

            <SkillGroup
              title="Language Proficiency"
              skills={languages.length ? languages : ["—"]}
            />
          </div>
        </ProfileCard>
      </div>
    </div>
  );
};

export default PersonalInformation;
