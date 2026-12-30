"use client";

import { Check } from "lucide-react";

const steps = [
  "Basic Information",
  "Professional Details",
  "Trial Class Selection",
  "Review & Confirm",
];

export default function StudentProgress({ activeStep }: { activeStep: number }) {
  return (
    <section className="rounded-xl bg-gradient-to-r from-[#eef1fe] to-[#e1e7fe] px-5 py-5 shadow-[0_8px_30px_rgba(77,101,171,0.08)] backdrop-blur-xl sm:px-8">
      <div className="grid grid-cols-2 gap-y-5 sm:grid-cols-4">
        {steps.map((step, index) => {
          const number = index + 1;
          const completed = number < activeStep;
          const active = number === activeStep;

          return (
            <div
              key={step}
              className="flex flex-col items-center gap-2 text-center"
            >
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold transition-all ${
                  completed || active
                    ? "border-[#5873bd] bg-[#576cbc] text-white"
                    : "border-2 border-[#576cbc] bg-white/30 text-[#576cbc]"
                }`}
              >
                {completed ? <Check size={14} /> : number}
              </div>
              <p
                className={`text-xs font-medium sm:text-sm ${
                  active ? "text-[#172344]" : "text-[#172344]/80"
                }`}
              >
                {step}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-white shadow-inner">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#c0ccf8] to-[#576cbc] transition-all duration-500"
            style={{ width: `${(activeStep / steps.length) * 100}%` }}
          />
        </div>
        <span className="min-w-[32px] text-xs font-medium text-[#172344]">
          {Math.round((activeStep / steps.length) * 100)}%
        </span>
      </div>
    </section>
  );
}
