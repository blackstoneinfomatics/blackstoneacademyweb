"use client";

import { useState, type ReactNode } from "react";
import { X } from "lucide-react";

interface CompletedTrialEnrollmentModalProps {
  studentName: string;
  course: string;
  mode: string;
  date: string;
  fromTime: string;
  toTime: string;
  teacher: string;
  onClose: () => void;
  onSubmit: (values: EnrollmentValues) => void;
}

export interface EnrollmentValues {
  course: string;
  courseDuration: string;
  classMode: string;
  classType: string;
  classStartDate: string;
  classEndDate: string;
  slotType: string;
  classTimeSlot: string;
  teacher: string;
  weeklyClassDays: string;
  paymentPlan: string;
  paymentMethod: string;
  totalCourseFee: string;
  installmentType: string;
  installmentCount: string;
  initialAmount: string;
}

const fieldClass =
  "mt-1 h-9 w-full rounded-md border border-[#d1d5db] bg-white px-2.5 text-xs text-[#344054] outline-none focus:border-[#576cbc] dark:border-[#5F5959] dark:bg-[#343434] dark:text-white";

function addDays(date: string, days: number): string {
  if (!date) return "";
  const [year, month, day] = date.split("-").map(Number);
  const result = new Date(Date.UTC(year, month - 1, day + days));
  return result.toISOString().slice(0, 10);
}

function formatDate(value: string): string {
  if (!value) return "—";
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB");
}

function timeLabel(value: string): string {
  if (!value) return "";
  const [hours, minutes] = value.split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-lg border border-[#e5e7eb] p-3 dark:border-[#555555]">
      <h3 className="mb-3 text-sm font-medium text-[#17233c] dark:text-white">
        {title}
      </h3>
      {children}
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block min-w-0 text-xs font-medium text-[#17233c] dark:text-[#D6D6D6]">
      {label}
      {children}
    </label>
  );
}

export default function CompletedTrialEnrollmentModal({
  studentName,
  course,
  mode,
  date,
  fromTime,
  toTime,
  teacher,
  onClose,
  onSubmit,
}: CompletedTrialEnrollmentModalProps) {
  const [step, setStep] = useState(1);
  const [values, setValues] = useState<EnrollmentValues>(() => ({
    course,
    courseDuration: "60 Days",
    classMode: mode,
    classType: "Group Class",
    classStartDate: date,
    classEndDate: addDays(date, 60),
    slotType: "Hour",
    classTimeSlot: `${timeLabel(fromTime)} – ${timeLabel(toTime)}`,
    teacher: teacher === "Not Assigned" ? "" : teacher,
    weeklyClassDays: "Monday - Friday",
    paymentPlan: "Installments",
    paymentMethod: "Cash",
    totalCourseFee: "30000",
    installmentType: "Monthly",
    installmentCount: "6",
    initialAmount: "5000",
  }));
  const balanceAmount = Math.max(
    0,
    Number(values.totalCourseFee || 0) - Number(values.initialAmount || 0),
  );
  const setValue = (key: keyof EnrollmentValues, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
  };
  const input = (key: keyof EnrollmentValues, label: string) => (
    <Field label={label}>
      <input
        className={fieldClass}
        value={values[key]}
        onChange={(event) => setValue(key, event.target.value)}
      />
    </Field>
  );
  const select = (
    key: keyof EnrollmentValues,
    label: string,
    options: string[],
  ) => (
    <Field label={label}>
      <select
        className={fieldClass}
        value={values[key]}
        onChange={(event) => {
          setValue(key, event.target.value);
          if (key === "courseDuration") {
            setValue(
              "classEndDate",
              addDays(
                values.classStartDate,
                Number.parseInt(event.target.value, 10),
              ),
            );
          }
        }}
      >
        {Array.from(new Set(options)).map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </Field>
  );

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="completed-trial-enrollment-title"
        className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-[#576cbc] bg-white p-4 text-[#17233c] shadow-2xl sm:p-5 dark:bg-[#252525] dark:text-white"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="completed-trial-enrollment-title"
            className="text-sm font-semibold"
          >
            Add Student
          </h2>
          <button
            type="button"
            aria-label="Close Add Student form"
            onClick={onClose}
            className="rounded-full p-1 text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-[#3a3a3a]"
          >
            <X size={16} />
          </button>
        </div>

        <ol
          aria-label="Enrollment steps"
          className="mb-4 grid grid-cols-4 gap-1"
        >
          {["Student & Course", "Teacher & Class", "Payment", "Summary"].map(
            (label, index) => (
              <li key={label} className="min-w-0 text-center">
                <span
                  className={`mx-auto flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                    step >= index + 1
                      ? "bg-[#576cbc] text-white"
                      : "bg-[#d6d6d6] text-[#555]"
                  }`}
                >
                  {index + 1}
                </span>
                <span className="mt-1 hidden truncate text-[10px] sm:block">
                  {label}
                </span>
                <span
                  className={`mt-1 block h-1 rounded ${
                    step > index ? "bg-[#576cbc]" : "bg-[#d6d6d6]"
                  }`}
                />
              </li>
            ),
          )}
        </ol>

        <div className="space-y-3">
          {step === 1 && (
            <>
              <Section title="Student Information">
                <dl className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
                  {[
                    ["Student Name", studentName],
                    ["Last Name", studentName.trim().split(/\s+/).slice(1).join(" ") || "—"],
                    ["Email", `${studentName.toLowerCase().replace(/[^a-z0-9]+/g, ".")}@gmail.com`],
                    ["Mobile Number", "+91 00000 00000"],
                    ["Date of Birth", "02-07-2000"],
                    ["Gender", "Male"],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="font-medium">{label}</dt>
                      <dd className="mt-1 text-[#526078] dark:text-gray-300">
                        {value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 text-[10px] text-[#526078] dark:text-gray-300">
                  Existing student and trial details are already available in
                  the system.
                </p>
              </Section>
              <Section title="Course Details">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {select("course", "Selected Course", [
                    values.course || course,
                    "UI/UX Design",
                    "Arabic",
                    "Quran",
                  ])}
                  {select("courseDuration", "Course Duration", [
                    "30 Days",
                    "60 Days",
                    "90 Days",
                    "120 Days",
                  ])}
                  {select("classMode", "Class Mode", ["Online", "Offline"])}
                  {select("classType", "Class Type", [
                    "Group Class",
                    "Individual Class",
                  ])}
                </div>
              </Section>
            </>
          )}

          {step === 2 && (
            <Section title="Assign Teacher & Class">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Class Start Date">
                  <input
                    type="date"
                    className={fieldClass}
                    value={values.classStartDate}
                    onChange={(event) => {
                      setValue("classStartDate", event.target.value);
                      setValue(
                        "classEndDate",
                        addDays(
                          event.target.value,
                          Number.parseInt(values.courseDuration, 10),
                        ),
                      );
                    }}
                  />
                </Field>
                <Field label="Class End Date">
                  <input
                    type="date"
                    className={`${fieldClass} bg-[#f3f4f6]`}
                    value={values.classEndDate}
                    readOnly
                  />
                </Field>
                {select("slotType", "Slot Type", ["Hour", "Half Hour"])}
                {select("classTimeSlot", "Class Time Slot", [
                  `${timeLabel(fromTime)} – ${timeLabel(toTime)}`,
                  "9:00 AM – 10:00 AM",
                  "10:00 AM – 11:00 AM",
                  "11:00 AM – 12:00 PM",
                  "1:00 PM – 2:00 PM",
                ])}
                <div className="sm:col-span-2">
                  {select("teacher", "Select Teacher", [
                    values.teacher || teacher,
                    "John Matthew",
                    "Not Assigned",
                  ])}
                </div>
              </div>
              <div className="mt-3 rounded-md bg-[#f5f5f5] p-3 text-[10px] dark:bg-[#343434]">
                <p className="font-medium text-[#344054] dark:text-white">
                  Recommended Slot
                </p>
                <p className="mt-1 text-[#526078] dark:text-gray-300">
                  {timeLabel(fromTime)} – {timeLabel(toTime)}
                  <span className="ml-3 font-semibold text-green-600">
                    Available · {values.teacher || teacher}
                  </span>
                </p>
              </div>
              <div className="mt-3">
                {select("weeklyClassDays", "Weekly Class Days", [
                  "Monday - Friday",
                  "Monday - Saturday",
                  "Saturday - Sunday",
                ])}
              </div>
            </Section>
          )}

          {step === 3 && (
            <Section title="Course Payment Details">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {select("paymentPlan", "Payment Method", [
                  "Installments",
                  "Full Payment",
                ])}
                {input("totalCourseFee", "Total Course Fee")}
                {select("installmentType", "Installment Type", [
                  "Monthly",
                  "Weekly",
                ])}
                {select("installmentCount", "Number of Installments", [
                  "2",
                  "3",
                  "4",
                  "6",
                  "12",
                ])}
                <div className="sm:col-span-2">
                  {select("paymentMethod", "Payment Method", [
                    "Cash",
                    "Bank Transfer",
                    "Credit Card",
                    "Online",
                  ])}
                </div>
                {input("initialAmount", "Initial Amount")}
                <Field label="Balance Amount">
                  <input
                    className={`${fieldClass} bg-[#f3f4f6]`}
                    value={balanceAmount}
                    readOnly
                  />
                </Field>
              </div>
            </Section>
          )}

          {step === 4 && (
            <Section title="Enrollment Summary">
              <div className="space-y-3">
                <div className="rounded-md bg-[#edf1ff] p-3 dark:bg-[#343a52]">
                  <h4 className="mb-2 text-xs font-semibold">Student Information</h4>
                  <p className="text-xs">{studentName}</p>
                </div>
                <SummarySection
                  title="Assign Teacher & Class"
                  items={[
                    ["Teacher Name", values.teacher],
                    ["Class Start Date", formatDate(values.classStartDate)],
                    ["Class End Date", formatDate(values.classEndDate)],
                    ["Slot Type", values.slotType],
                    [
                      "Class Time Slot",
                      values.classTimeSlot,
                    ],
                    ["Weekly Class Days", values.weeklyClassDays],
                  ]}
                />
                <SummarySection
                  title="Course Payment Details"
                  items={[
                    ["Payment Method", values.paymentPlan],
                    ["Total Course Fee", values.totalCourseFee],
                    ["Installment Type", values.installmentType],
                    ["Number of Installments", values.installmentCount],
                    ["Amount Paid", values.initialAmount],
                    ["Balance Amount", String(balanceAmount)],
                  ]}
                />
              </div>
            </Section>
          )}
        </div>

        <div className="mt-4 flex justify-end gap-2 border-t border-[#e5e7eb] pt-3 dark:border-[#555555]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-[#576cbc] px-4 py-2 text-xs font-medium text-[#576cbc] hover:bg-[#576cbc]/5 dark:text-[#A9B6F0]"
          >
            Cancel
          </button>
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((current) => current - 1)}
              className="rounded-md border border-[#576cbc] px-4 py-2 text-xs font-medium text-[#576cbc] dark:text-[#A9B6F0]"
            >
              Back
            </button>
          )}
          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((current) => current + 1)}
              className="rounded-md bg-[#576cbc] px-5 py-2 text-xs font-medium text-white hover:bg-[#4459a9]"
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSubmit(values)}
              className="rounded-md bg-[#576cbc] px-5 py-2 text-xs font-medium text-white hover:bg-[#4459a9]"
            >
              Add Student
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

function SummarySection({
  title,
  items,
}: {
  title: string;
  items: [string, string][];
}) {
  return (
    <section className="rounded-md border border-[#e5e7eb] p-3 dark:border-[#555555]">
      <h4 className="mb-2 text-xs font-semibold">{title}</h4>
      <dl className="grid grid-cols-2 gap-2 text-[10px] sm:grid-cols-3">
        {items.map(([label, value]) => (
          <div key={label}>
            <dt className="font-medium">{label}</dt>
            <dd className="mt-1 text-[#526078] dark:text-gray-300">
              {value || "—"}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
