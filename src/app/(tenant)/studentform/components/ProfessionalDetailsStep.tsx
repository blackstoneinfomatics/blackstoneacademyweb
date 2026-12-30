"use client";

import React from "react";
import { ArrowRight, Check } from "lucide-react";
import type { FieldUpdater, ProfessionalDetails } from "./form-types";

const fieldClassName =
  "h-10 w-full rounded-md border border-[#dce3f4] bg-white/[0.38] px-3 text-xs shadow-[2px_3px_4px_0px_#9DAEF0] outline-none focus:border-[#667fc5]";
const selectClassName = `professional-select ${fieldClassName}`;

type Props = {
  data: ProfessionalDetails;
  onChange: FieldUpdater<ProfessionalDetails>;
  stepError: string;
  onBack: () => void;
  onNext: () => void;
};

function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  min,
  max,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  min?: string;
  max?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        min={min}
        max={max}
        className={fieldClassName}
        required
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium">{label}</label>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={selectClassName}
        required
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function ProfessionalDetailsStep({
  data,
  onChange,
  stepError,
  onBack,
  onNext,
}: Props) {
  const degreeOptions = [
    "B.Sc Computer Science",
    "BCA",
    "B.E Computer Science",
    "B.Tech Information Technology",
    "B.Sc Information Technology",
    "M.Sc Computer Science",
    "MCA",
    "Other",
  ];

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium">
            Current Status
          </label>
          <div className="grid grid-cols-3 gap-2">
            {["Student", "Fresher", "Working"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onChange("currentStatus", item)}
                className={`flex h-10 items-center justify-center gap-2 rounded-md border px-2 text-xs shadow-[2px_3px_4px_0px_#9DAEF0] transition ${
                  data.currentStatus === item
                    ? "bg-[#eaf0ff] text-[#3f5d9e]"
                    : "bg-white/[0.38] text-[#010e30] hover:border-[#91a5da]"
                }`}
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded border ${
                    data.currentStatus === item
                      ? "border-[#5873bd] bg-[#5873bd]"
                      : "border-[#8a9ac2]"
                  }`}
                >
                  {data.currentStatus === item && (
                    <Check size={12} className="text-white" />
                  )}
                </span>
                {item}
              </button>
            ))}
          </div>
          {stepError && (
            <p role="alert" className="mt-2 text-sm text-red-700">
              {stepError}
            </p>
          )}
        </div>

        <SelectField
          label="Qualification"
          value={data.qualification}
          onChange={(value) => onChange("qualification", value)}
          placeholder="Select qualification"
          options={["UG", "PG", "Diploma", "PhD", "Other"]}
        />
      </div>

      {data.currentStatus && (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <SelectField
              label="Degree"
              value={data.degree}
              onChange={(value) => onChange("degree", value)}
              placeholder="Select degree"
              options={degreeOptions}
            />

            {data.currentStatus === "Working" ? (
              <SelectField
                label="Year of Completion"
                value={data.graduationYear}
                onChange={(value) => onChange("graduationYear", value)}
                placeholder="Select year"
                options={Array.from({ length: 40 }, (_, index) =>
                  String(1990 + index),
                )}
              />
            ) : (
              <TextField
                label="Specialization"
                value={data.specialization}
                onChange={(value) => onChange("specialization", value)}
                placeholder="Enter your specialization"
              />
            )}
          </div>

          {data.currentStatus === "Working" ? (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <TextField
                  label="Company Name"
                  value={data.companyName}
                  onChange={(value) => onChange("companyName", value)}
                  placeholder="Enter your company name"
                />
                <SelectField
                  label="Designation"
                  value={data.designation}
                  onChange={(value) => onChange("designation", value)}
                  placeholder="Select designation"
                  options={[
                    "Junior UI/UX Designer",
                    "UI/UX Designer",
                    "Software Developer",
                    "Web Developer",
                    "Frontend Developer",
                    "Backend Developer",
                    "Full Stack Developer",
                    "Other",
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <SelectField
                  label="Industry"
                  value={data.industry}
                  onChange={(value) => onChange("industry", value)}
                  placeholder="Select industry"
                  options={[
                    "IT / Software",
                    "Education",
                    "Healthcare",
                    "Finance / Banking",
                    "Manufacturing",
                    "Marketing",
                    "Design / Creative",
                    "Other",
                  ]}
                />
                <SelectField
                  label="Total Experience"
                  value={data.totalExperience}
                  onChange={(value) => onChange("totalExperience", value)}
                  placeholder="Select experience"
                  options={[
                    "Fresher",
                    "Less than 1 Year",
                    "1 Year",
                    "2 Years",
                    "3 Years",
                    "4 Years",
                    "5 Years",
                    "6-10 Years",
                    "10+ Years",
                  ]}
                />
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <TextField
                label="Institution Name"
                value={data.institutionName}
                onChange={(value) => onChange("institutionName", value)}
                placeholder="Enter your institution name"
              />
              {data.currentStatus === "Fresher" ? (
                <TextField
                  label="Year of Completion"
                  value={data.graduationYear}
                  onChange={(value) => onChange("graduationYear", value)}
                  placeholder="Enter year of completion"
                  type="number"
                  min="1900"
                  max="2100"
                />
              ) : (
                <SelectField
                  label="Expected Graduation Year"
                  value={data.graduationYear}
                  onChange={(value) => onChange("graduationYear", value)}
                  placeholder="Select year"
                  options={Array.from({ length: 15 }, (_, index) =>
                    String(2025 + index),
                  )}
                />
              )}
            </div>
          )}
        </>
      )}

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
          className="flex items-center gap-2 rounded-md bg-[#5873bd] px-6 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-[#405b9f] active:scale-95"
        >
          Next
          <ArrowRight size={14} />
        </button>
      </div>
    </form>
  );
}
