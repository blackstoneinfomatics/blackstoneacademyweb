"use client";

import React from "react";
import { Check } from "lucide-react";
import type {
  BasicInformation,
  ProfessionalDetails,
  TrialClassDetails,
} from "./form-types";

type Props = {
  basic: BasicInformation;
  professional: ProfessionalDetails;
  trial: TrialClassDetails;
  isConfirmed: boolean;
  isSubmitting: boolean;
  onConfirmationChange: (confirmed: boolean) => void;
  onBack: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
};

function DetailsCard({
  title,
  details,
}: {
  title: string;
  details: [string, string][];
}) {
  return (
    <div className="rounded-xl border border-[#dce3f4] bg-white/[0.38] p-3 shadow-[2px_3px_4px_0px_#9DAEF0]">
      <h3 className="mb-2 px-1.5 text-sm font-medium text-[#010e30]">
        {title}
      </h3>
      <div className="space-y-4 p-1.5">
        {details.map(([label, value]) => (
          <div
            key={label}
            className="grid grid-cols-[45%_55%] gap-2 text-xs"
          >
            <span className="text-[#010e30]">{label}</span>
            <span className="break-words text-[#010e30]">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ReviewConfirmStep({
  basic,
  professional,
  trial,
  isConfirmed,
  isSubmitting,
  onConfirmationChange,
  onBack,
  onSubmit,
}: Props) {
  const professionalDetails: [string, string][] =
    professional.currentStatus === "Working"
      ? [
          ["Current Status", professional.currentStatus],
          ["Qualification", professional.qualification],
          ["Degree", professional.degree],
          ["Year of Completion", professional.graduationYear],
          ["Company Name", professional.companyName],
          ["Designation", professional.designation],
          ["Industry", professional.industry],
          ["Total Experience", professional.totalExperience],
        ]
      : [
          ["Current Status", professional.currentStatus],
          ["Qualification", professional.qualification],
          ["Degree", professional.degree],
          ["Specialization", professional.specialization],
          ["Institution Name", professional.institutionName],
          [
            professional.currentStatus === "Fresher"
              ? "Year of Completion"
              : "Expected Graduation",
            professional.graduationYear,
          ],
        ];

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <DetailsCard
              title="Basic Information"
              details={[
                ["Name", `${basic.firstName} ${basic.lastName}`],
                ["Email", basic.email],
                [
                  "Mobile Number",
                  basic.mobileNumber
                    ? `+${basic.mobileNumber}`
                    : "Not provided",
                ],
                [
                  "Date of Birth",
                  basic.dateOfBirth
                    ? basic.dateOfBirth.toLocaleDateString("en-GB")
                    : "Not selected",
                ],
                ["Gender", basic.gender],
                ["Country", basic.country],
                [
                  "State",
                  basic.state === "N/A" ? "Not available" : basic.state,
                ],
                ["City", basic.city],
                [
                  "WhatsApp Number",
                  basic.whatsappNumber
                    ? `+${basic.whatsappNumber}`
                    : "Not provided",
                ],
              ]}
            />
            <DetailsCard title="Professional Details" details={professionalDetails} />
          </div>

          <div className="rounded-xl border border-[#dce3f4] bg-white/[0.38] p-3 shadow-[2px_3px_4px_0px_#9DAEF0]">
            <h3 className="mb-2 text-sm font-medium text-[#010e30]">
              Trial Class Selection
            </h3>
            <div className="mb-2 grid grid-cols-1 gap-4 p-1.5 sm:grid-cols-4">
              <div>
                <p className="mb-1 text-xs text-[#010e30]">Trial Mode</p>
                <p className="text-[11px] font-medium text-[#010e30]">
                  {trial.trialClassMode}
                </p>
              </div>
              <div>
                <p className="mb-1 text-xs text-[#010e30]">Course</p>
                <p className="break-words text-[11px] font-medium text-[#010e30]">
                  {trial.course}
                </p>
              </div>
              <div>
                <p className="mb-1 text-xs text-[#010e30]">Trial Date</p>
                <p className="text-[11px] font-medium text-[#010e30]">
                  {trial.selectedTrialDate
                    ? trial.selectedTrialDate.toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })
                    : "Not selected"}
                </p>
              </div>
              <div>
                <p className="mb-1 text-xs text-[#010e30]">
                  Selected Time Slot
                </p>
                <p className="text-[11px] font-medium text-[#010e30]">
                  {trial.selectedTimeSlot || "Not selected"}
                </p>
              </div>
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2 px-2">
            <input
              type="checkbox"
              checked={isConfirmed}
              onChange={(event) => onConfirmationChange(event.target.checked)}
              required
              className="peer sr-only"
            />
            <span
              className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border transition-colors ${
                isConfirmed
                  ? "border-[#5873bd] bg-[#5873bd]"
                  : "border-[#8a9ac2] bg-transparent"
              }`}
            >
              {isConfirmed && <Check size={12} className="text-white" />}
            </span>
            <span className="text-xs font-medium">
              I confirm that the above information is correct and I would like
              to book this trial class.
            </span>
          </label>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onBack}
              className="rounded-md border border-[#5873bd] px-5 py-2 text-xs font-medium text-[#5873bd] transition hover:bg-[#edf1ff]"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={!isConfirmed || isSubmitting}
              className="flex items-center gap-2 rounded-md bg-[#5873bd] px-6 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-[#405b9f] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </button>
          </div>
    </form>
  );
}
