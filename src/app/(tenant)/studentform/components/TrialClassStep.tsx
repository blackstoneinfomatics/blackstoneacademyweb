"use client";

import React, { useState } from "react";
import { ArrowRight, CalendarDays, Check, ChevronDown } from "lucide-react";
import FormDropdown from "./FormDropdown";
import type { FieldUpdater, TrialClassDetails } from "./form-types";

const courseOptions = [
  "Full Stack Web Development",
  "Frontend Development",
  "Backend Development",
  "Python Programming",
  "Java Programming",
  "Data Science",
  "Artificial Intelligence and Machine Learning",
  "Cybersecurity",
  "Cloud Computing",
  "DevOps and Cloud Engineering",
  "Mobile App Development",
  "UI/UX Design",
  "Database Management",
];

const timeSlots = [
  "10.00 - 10.30 AM",
  "11.00 - 11.30 AM",
  "11.30 - 12.30 PM",
];

type Props = {
  data: TrialClassDetails;
  onChange: FieldUpdater<TrialClassDetails>;
  onBack: () => void;
  onNext: () => void;
};

export default function TrialClassStep({
  data,
  onChange,
  onBack,
  onNext,
}: Props) {
  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const calendarYear = calendarMonth.getFullYear();
  const calendarMonthIndex = calendarMonth.getMonth();
  const startingDay = (new Date(calendarYear, calendarMonthIndex, 1).getDay() + 6) % 7;
  const totalDays = new Date(
    calendarYear,
    calendarMonthIndex + 1,
    0,
  ).getDate();
  const calendarDays = [
    ...Array(startingDay).fill(null),
    ...Array.from({ length: totalDays }, (_, index) => index + 1),
  ];

  const isPastDate = (day: number) => {
    const date = new Date(calendarYear, calendarMonthIndex, day);
    const today = new Date();
    const todayDate = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
    );
    return date < todayDate;
  };

  const isSelectedDate = (day: number) =>
    data.selectedTrialDate?.getDate() === day &&
    data.selectedTrialDate?.getMonth() === calendarMonthIndex &&
    data.selectedTrialDate?.getFullYear() === calendarYear;

  const handleDateSelect = (day: number) => {
    if (isPastDate(day)) return;
    onChange(
      "selectedTrialDate",
      new Date(calendarYear, calendarMonthIndex, day),
    );
    onChange("selectedTimeSlot", "");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!data.course || !data.selectedTrialDate || !data.selectedTimeSlot) {
      return;
    }
    onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="student-course"
            className="mb-2 block text-sm font-medium"
          >
            Course
          </label>
          <FormDropdown
            id="student-course"
            value={data.course}
            placeholder="Select your course"
            options={courseOptions.map((course) => ({
              value: course,
              label: course,
            }))}
            onChange={(value) => onChange("course", value)}
          />
        </div>

        <div>
          <label
            htmlFor="trial-class-mode"
            className="mb-2 block text-sm font-medium"
          >
            Trial Class Mode
          </label>
          <select
            id="trial-class-mode"
            value={data.trialClassMode}
            onChange={(event) => onChange("trialClassMode", event.target.value)}
            className="professional-select h-10 w-full rounded-md border border-[#dce3f4] bg-white/[0.38] px-3 text-xs text-[#263653] shadow-[2px_3px_4px_0px_#9DAEF0] outline-none focus:border-[#667fc5]"
            required
          >
            <option value="" disabled>
              Select a mode
            </option>
            <option value="Online">Online</option>
            <option value="Offline">Offline</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium">
            Trial Class Schedule
          </label>
          <div className="rounded-xl border border-[#dce3f4] bg-white/[0.35] p-3 shadow-[2px_3px_4px_0px_#9DAEF0]">
            <div className="mb-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    (previous) =>
                      new Date(
                        previous.getFullYear(),
                        previous.getMonth() - 1,
                        1,
                      ),
                  )
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#aebbea] text-[#263b73] transition hover:bg-[#91a5da]"
              >
                <ChevronDown size={18} className="rotate-90" />
              </button>

              <h3 className="text-base font-bold uppercase text-[#263653]">
                {calendarMonth.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </h3>

              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    (previous) =>
                      new Date(
                        previous.getFullYear(),
                        previous.getMonth() + 1,
                        1,
                      ),
                  )
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#aebbea] text-[#263b73] transition hover:bg-[#91a5da]"
              >
                <ChevronDown size={18} className="-rotate-90" />
              </button>
            </div>

            <div className="mb-2 grid grid-cols-7 text-center">
              {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
                <div
                  key={`${day}-${index}`}
                  className="py-2 text-xs font-semibold text-[#263653]"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-1">
              {calendarDays.map((day, index) => {
                if (day === null) {
                  return <div key={`empty-${index}`} className="h-9" />;
                }

                const disabled = isPastDate(day);
                const selected = isSelectedDate(day);
                return (
                  <button
                    key={day}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleDateSelect(day)}
                    className={`mx-auto flex h-9 w-9 items-center justify-center rounded-md text-xs transition-all ${
                      selected
                        ? "bg-[#5873bd] font-semibold text-white shadow-md"
                        : disabled
                          ? "cursor-not-allowed text-[#263653]/30"
                          : "text-[#263653] hover:bg-[#c3cef3] hover:text-[#263b73]"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">
            Available Time Slots
          </label>
          <div className="min-h-[126px] rounded-md border border-[#dce3f4] bg-white/[0.35] p-3 shadow-[2px_3px_4px_0px_#9DAEF0]">
            <div className="flex flex-wrap gap-2">
              {timeSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => onChange("selectedTimeSlot", slot)}
                  className={`rounded-md border px-3 py-1.5 text-[11px] font-medium transition-all ${
                    data.selectedTimeSlot === slot
                      ? "border-[#5873bd] bg-[#576CBC] text-white shadow-md"
                      : "border-[#8898d3] bg-[#d2daf4] text-[#536a9e] hover:border-[#5873bd] hover:bg-[#c9d4f5]"
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
            {!data.selectedTrialDate && (
              <p className="mt-4 text-xs text-[#536a9e]">
                Select a date from the calendar to book your trial class.
              </p>
            )}
          </div>
        </div>
      </div>

      {data.selectedTrialDate && data.selectedTimeSlot && (
        <div className="mt-3 flex items-center justify-between rounded-lg border border-[#dce3f4] bg-[#f8faff] px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#e9efff]">
              <CalendarDays size={17} className="text-[#5873bd]" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-[#8995b1]">
                Selected Trial Class
              </p>
              <p className="mt-1 text-xs font-semibold text-[#263b73]">
                {data.selectedTrialDate.toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
                <span className="mx-2 text-[#aab5ce]">•</span>
                {data.selectedTimeSlot}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 rounded-md bg-[#576bbc1c] px-2.5 py-1">
            <Check size={12} className="text-[#576cbc]" />
            <span className="text-[10px] font-semibold text-[#576cbc]">
              Selected
            </span>
          </div>
        </div>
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
          disabled={
            !data.course || !data.selectedTrialDate || !data.selectedTimeSlot
          }
          className="flex items-center gap-2 rounded-md bg-[#5873bd] px-6 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-[#405b9f] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next
          <ArrowRight size={14} />
        </button>
      </div>
    </form>
  );
}
