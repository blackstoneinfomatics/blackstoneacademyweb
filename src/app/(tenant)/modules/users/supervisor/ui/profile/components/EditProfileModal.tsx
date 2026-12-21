"use client";

import { FormEvent, ReactNode, useEffect, useState } from "react";
import axios from "axios";
import { AppApiEndpoints } from "@/app/_components/contents/api-endpoints";

interface EmployeeProfile {
  [key: string]: unknown;
  _id?: string;
  employeeId?: string;
  employeeName?: string;
  userName?: string;
  tenantId?: string;
  nationality?: string;
  country?: string;
  city?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  dateOfBirth?: string;
  bloodGroup?: string;
  phoneNumber?: string | number;
  contact?: string | number;
  emergencyContactNumber?: string | number;
  gender?: string;
  idType?: string;
  idProof?: string;
  maritalStatus?: string;
  address?: string;
  residentialAddress?: string;
  higherQualification?: string;
  highestQualification?: string;
  designation?: string | string[];
  role?: string | string[];
  department?: string;
  preferedWorkingHours?: string | number;
  preferedShiftFrom?: string;
  preferedShiftTo?: string;
  comments?: string;
  applicationDate?: string;
  expectedSalary?: string | number;
  applicationStatus?: string;
  status?: string;
  technicalSkills?: string[] | string;
  teachingSkills?: string[] | string;
  skills?: string[] | string;
  languages?: string[] | string;
  languagesKnown?: string[] | string;
}

interface ProfileFormData {
  firstName: string;
  lastName: string;
  employeeId: string;
  email: string;
  dateOfBirth: string;
  bloodGroup: string;
  phoneNumber: string;
  emergencyContactNumber: string;
  gender: string;
  idType: string;
  idProof: string;
  maritalStatus: string;
  address: string;
  technicalSkills: string;
  teachingSkills: string;
  languages: string;
}

interface EditProfileModalProps {
  onClose: () => void;
  onSaved: () => void;
}

const emptyForm: ProfileFormData = {
  firstName: "",
  lastName: "",
  employeeId: "",
  email: "",
  dateOfBirth: "",
  bloodGroup: "",
  phoneNumber: "",
  emergencyContactNumber: "",
  gender: "",
  idType: "",
  idProof: "",
  maritalStatus: "",
  address: "",
  technicalSkills: "",
  teachingSkills: "",
  languages: "",
};

const inputClassName =
  "mt-1.5 w-full rounded-md border border-[#dedede] bg-white px-2.5 py-2.5 text-xs text-[#263149] outline-none focus:border-[#576cbc] focus:ring-1 focus:ring-[#576cbc]";

function toText(value?: string | number | string[]): string {
  if (Array.isArray(value)) return value.join(", ");
  return value == null ? "" : String(value);
}

function toSkillText(value?: string[] | string): string {
  if (Array.isArray(value)) return value.join(", ");
  if (!value) return "";

  try {
    const parsed: unknown = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.join(", ");
  } catch {
    return value;
  }

  return value;
}

function toDateInput(value?: string): string {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

function getRequestErrorMessage(requestError: unknown): string {
  if (!axios.isAxiosError(requestError)) {
    return requestError instanceof Error
      ? requestError.message
      : "Unable to save your profile.";
  }

  const responseData: unknown = requestError.response?.data;
  if (typeof responseData === "string" && responseData.trim()) {
    return responseData;
  }

  if (responseData && typeof responseData === "object") {
    const body = responseData as Record<string, unknown>;
    if (Array.isArray(body.details)) {
      const details = body.details.flatMap((issue) => {
        if (!issue || typeof issue !== "object") return [];
        const detail = issue as Record<string, unknown>;
        if (
          typeof detail.field !== "string" ||
          typeof detail.message !== "string"
        ) {
          return [];
        }
        return [`${detail.field}: ${detail.message}`];
      });
      if (details.length) return details.join("; ");
    }

    const message = [body.message, body.error, body.details].find(
      (value): value is string =>
        typeof value === "string" && value.trim().length > 0,
    );
    if (message) return message;
  }

  if (requestError.response) {
    return `Profile update failed (HTTP ${requestError.response.status}).`;
  }

  return `Unable to reach the profile service: ${requestError.message}`;
}

function Field({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm text-[#101828]">
      {label}
      {required && <span className="text-red-500">*</span>}
      {children}
    </label>
  );
}

const EditProfileModal = ({ onClose, onSaved }: EditProfileModalProps) => {
  const [form, setForm] = useState<ProfileFormData>(emptyForm);
  const [originalProfile, setOriginalProfile] =
    useState<EmployeeProfile | null>(null);
  const [employeeMongoId, setEmployeeMongoId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrent = true;

    const loadProfile = async () => {
      const portalId =
        localStorage.getItem("SupervisorPortalUserId") ||
        localStorage.getItem("SupervisorPortalId");
      const token = localStorage.getItem("SupervisorAuthToken");

      if (!portalId || !token) {
        setError(
          !portalId
            ? "Supervisor ID is missing."
            : "Authentication token is missing.",
        );
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get<EmployeeProfile>(
          `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.OTHEREMPLOYEE.GET_OTHER_EMPLOYEE}/${encodeURIComponent(portalId)}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (!isCurrent) return;

        const employee = response.data;
        const fallbackName = employee.employeeName || employee.userName || "";
        const fallbackNameParts = fallbackName.trim().split(/\s+/);
        setOriginalProfile(employee);
        setEmployeeMongoId(employee._id || "");
        setForm({
          firstName: employee.firstName || fallbackNameParts[0] || "",
          lastName:
            employee.lastName || fallbackNameParts.slice(1).join(" "),
          employeeId: employee.employeeId || "",
          email: employee.email || "",
          dateOfBirth: toDateInput(employee.dateOfBirth),
          bloodGroup: employee.bloodGroup || "",
          phoneNumber: toText(employee.phoneNumber ?? employee.contact),
          emergencyContactNumber: toText(employee.emergencyContactNumber),
          gender: employee.gender || "",
          idType: employee.idType || "",
          idProof: employee.idProof || "",
          maritalStatus: employee.maritalStatus || "",
          address: employee.residentialAddress || employee.address || "",
          technicalSkills: toSkillText(
            employee.technicalSkills || employee.skills,
          ),
          teachingSkills: toSkillText(employee.teachingSkills),
          languages: toSkillText(employee.languages || employee.languagesKnown),
        });
      } catch (requestError: unknown) {
        if (isCurrent) {
          setError(
            axios.isAxiosError(requestError) && requestError.response?.status === 404
              ? "Your employee profile could not be found."
              : "Unable to load your profile. Please try again.",
          );
        }
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    void loadProfile();
    return () => {
      isCurrent = false;
    };
  }, []);

  const updateField = (field: keyof ProfileFormData, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const token = localStorage.getItem("SupervisorAuthToken");
    if (!token) {
      setError("Authentication token is missing.");
      return;
    }
    if (!employeeMongoId) {
      setError("Unable to save: employee profile ID is missing.");
      return;
    }
    if (!originalProfile) {
      setError("Unable to save: profile details have not loaded.");
      return;
    }

    setSaving(true);
    try {
      const profilePayload: Record<string, unknown> = {
        ...originalProfile,
      };
      [
        "resume",
        "educationalCertificate",
        "experienceCertificate",
        "governmentIdProof",
        "addressProof",
        "bankDetails",
      ].forEach((field) => {
        delete profilePayload[field];
      });

      const tenantId =
        originalProfile.tenantId || localStorage.getItem("tenantId") || "";
      await axios.put(
        `${AppApiEndpoints.API_END_POINT}${AppApiEndpoints.OTHEREMPLOYEE.UPDATE}/${encodeURIComponent(employeeMongoId)}`,
        {
          ...profilePayload,
          tenantId,
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          skills: [form.technicalSkills, form.teachingSkills]
            .map((skillGroup) => skillGroup.trim())
            .filter(Boolean)
            .join(", "),
          email: form.email.trim(),
          dateOfBirth: form.dateOfBirth,
          phoneNumber: form.phoneNumber,
          languagesKnown: form.languages.trim(),
          emergencyContact: form.emergencyContactNumber.trim(),
          gender: form.gender,
          idType: form.idType,
          idProof: form.idProof,
          maritalStatus: form.maritalStatus,
          bloodGroup: form.bloodGroup,
          address: form.address,
          country: originalProfile.country || "",
          city: originalProfile.city || "",
          nationality: originalProfile.nationality || "",
          higherQualification:
            originalProfile.higherQualification ||
            originalProfile.highestQualification ||
            "",
          designation:
            toText(originalProfile.designation) ||
            toText(originalProfile.role),
          department: originalProfile.department || "",
          preferedWorkingHours: originalProfile.preferedWorkingHours ?? 8,
          preferedShiftFrom: originalProfile.preferedShiftFrom || "09:00",
          preferedShiftTo: originalProfile.preferedShiftTo || "17:00",
          comments: originalProfile.comments || "",
          applicationDate:
            originalProfile.applicationDate || new Date().toISOString(),
          expectedSalary: originalProfile.expectedSalary ?? 0,
          applicationStatus: originalProfile.applicationStatus || "Pending",
          status: originalProfile.status || "Active",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );
      onSaved();
    } catch (requestError: unknown) {
      setError(getRequestErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/40 p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <section
        aria-labelledby="edit-profile-title"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-[700px] overflow-y-auto rounded-xl bg-white p-4 shadow-xl sm:p-5"
        role="dialog"
      >
        <form onSubmit={handleSubmit}>
          <h2
            className="mb-4 text-base font-medium text-[#101828]"
            id="edit-profile-title"
          >
            Personal Information
          </h2>

          {loading ? (
            <p className="py-12 text-center text-xs text-gray-500" role="status">
              Loading profile...
            </p>
          ) : (
            <>
              <div className="rounded-xl border border-[#eceef2] p-3 sm:p-4">
                <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-3 mb-2">
                  <Field label="Full Name" required>
                    <input
                      className={inputClassName}
                      required
                      value={form.firstName}
                      onChange={(event) =>
                        updateField("firstName", event.target.value)
                      }
                    />
                  </Field>
                  <Field label="Last Name" required>
                    <input
                      className={inputClassName}
                      required
                      value={form.lastName}
                      onChange={(event) =>
                        updateField("lastName", event.target.value)
                      }
                    />
                  </Field>
                  <Field label="Teacher ID" required>
                    <input
                      className={`${inputClassName} bg-gray-50`}
                      readOnly
                      value={form.employeeId}
                    />
                  </Field>
                  <Field label="Email Address" required>
                    <input
                      className={inputClassName}
                      required
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                    />
                  </Field>
                  <Field label="Date Of Birth" required>
                    <input
                      className={inputClassName}
                      required
                      type="date"
                      value={form.dateOfBirth}
                      onChange={(event) =>
                        updateField("dateOfBirth", event.target.value)
                      }
                    />
                  </Field>
                  <Field label="Blood Group" required>
                    <select
                      className={inputClassName}
                      required
                      value={form.bloodGroup}
                      onChange={(event) =>
                        updateField("bloodGroup", event.target.value)
                      }
                    >
                      <option value="">Select blood group</option>
                      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                        (group) => (
                          <option key={group} value={group}>
                            {group}
                          </option>
                        ),
                      )}
                    </select>
                  </Field>
                  <Field label="Mobile Number" required>
                    <input
                      className={inputClassName}
                      required
                      type="tel"
                      value={form.phoneNumber}
                      onChange={(event) =>
                        updateField("phoneNumber", event.target.value)
                      }
                    />
                  </Field>
                  <Field label="Emergency Number" required>
                    <input
                      className={inputClassName}
                      required
                      type="tel"
                      value={form.emergencyContactNumber}
                      onChange={(event) =>
                        updateField("emergencyContactNumber", event.target.value)
                      }
                    />
                  </Field>
                  <Field label="Gender" required>
                    <select
                      className={inputClassName}
                      required
                      value={form.gender}
                      onChange={(event) =>
                        updateField("gender", event.target.value)
                      }
                    >
                      <option value="">Select gender</option>
                      {["Female", "Male", "Other"].map((gender) => (
                        <option key={gender} value={gender}>
                          {gender}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="ID Type">
                    <select
                      className={inputClassName}
                      value={form.idType}
                      onChange={(event) =>
                        updateField("idType", event.target.value)
                      }
                    >
                      <option value="">Select ID type</option>
                      {["Aadhaar", "PAN", "Passport", "Driving License"].map(
                        (type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ),
                      )}
                    </select>
                  </Field>
                  <Field label="ID Proof">
                    <input
                      className={inputClassName}
                      value={form.idProof}
                      onChange={(event) =>
                        updateField("idProof", event.target.value)
                      }
                    />
                  </Field>
                  <Field label="Marital Status">
                    <select
                      className={inputClassName}
                      value={form.maritalStatus}
                      onChange={(event) =>
                        updateField("maritalStatus", event.target.value)
                      }
                    >
                      <option value="">Select marital status</option>
                      {["Single", "Married", "Divorced", "Widowed"].map(
                        (status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ),
                      )}
                    </select>
                  </Field>
                </div>
                  <Field label="Address">
                    <textarea
                      className={`${inputClassName} min-h-20 resize-y`}
                      value={form.address}
                      onChange={(event) =>
                        updateField("address", event.target.value)
                      }
                    />
                  </Field>
              </div>

              <h2 className="mb-4 mt-4 text-base font-medium text-[#101828]">
                Skills &amp; Expertise
              </h2>
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#eceef2] p-3 sm:p-4 md:grid-cols-3">
                {(
                  [
                    ["technicalSkills", "Technical Skills"],
                    ["teachingSkills", "Teaching Skills"],
                    ["languages", "Language Proficiency"],
                  ] as const
                ).map(([field, label]) => (
                  <Field key={field} label={label}>
                    <input
                      className={inputClassName}
                      placeholder="Separate entries with commas"
                      value={form[field]}
                      onChange={(event) => updateField(field, event.target.value)}
                    />
                  </Field>
                ))}
              </div>
            </>
          )}

          {error && (
            <p className="mt-3 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          <div className="mt-4 flex justify-end gap-3">
            <button
              className="rounded-lg border border-[#576cbc] px-3 py-1 text-sm font-medium text-[#576cbc] transition hover:bg-[#f5f7ff]"
              disabled={saving}
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button
              className="rounded-lg bg-[#576cbc] px-3 py-2 text-sm font-medium text-white transition hover:bg-[#485ba5] disabled:cursor-not-allowed disabled:opacity-60"
              disabled={loading || saving || Boolean(error && !employeeMongoId)}
              type="submit"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default EditProfileModal;
