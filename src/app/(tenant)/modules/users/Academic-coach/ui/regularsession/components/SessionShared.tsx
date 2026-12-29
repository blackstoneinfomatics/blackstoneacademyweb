"use client";

import Image from "next/image";
import { Star } from "lucide-react";
import type { SessionRow } from "./types";

export function formatDate(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

export function academyEmail(name: string): string {
  const username = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.+|\.+$/g, "");
  return `${username || "user"}@academia.com`;
}

export function SessionModeLabel({
  mode,
}: {
  mode: SessionRow["classMode"];
}) {
  return (
    <span className={mode === "Online" ? "text-[#438B44]" : "text-[#5B78D1]"}>
      {mode}
    </span>
  );
}

export function SessionStatusPill({
  status,
  kind,
}: {
  status: string;
  kind: "completion" | "cancellation";
}) {
  const statusClass =
    kind === "cancellation"
      ? "bg-[#FDEBEC] text-[#D34645]"
      : status === "Regular"
        ? "bg-[#E3F4E8] text-[#319448]"
        : status === "Reassigned"
          ? "bg-[#EEE7FF] text-[#7651D6]"
          : "bg-[#E5EAF4] text-[#35517F]";

  return (
    <span
      className={`inline-flex min-w-[70px] justify-center rounded-md px-2 py-1 text-[9px] font-medium ${statusClass}`}
    >
      {status}
    </span>
  );
}

export function StudentStack({ students }: { students: string[] }) {
  return (
    <div className="flex min-w-[92px] items-center pl-1">
      {students.slice(0, 4).map((student, index) => (
        <Image
          key={`${student}-${index}`}
          src="/assets/images/Avatar.png"
          alt=""
          width={24}
          height={24}
          title={student}
          className="-ml-1 h-6 w-6 shrink-0 rounded-full border border-white object-cover first:ml-0 dark:border-[#303030]"
        />
      ))}
      <span className="ml-0.5 flex h-6 min-w-6 items-center justify-center rounded-full border border-[#5b78d1] bg-white px-1 text-[9px] text-[#4563B5] dark:bg-[#30343f] dark:text-[#A9B6F0]">
        +{Math.max(0, students.length - 4)}
      </span>
    </div>
  );
}

export function SessionStudentList({ students }: { students: string[] }) {
  return (
    <section className="rounded-lg border border-[#e5e7eb] p-2.5 dark:border-[#555555]">
      <h3 className="mb-2 text-xs font-semibold">Student List</h3>
      <div className="max-h-44 overflow-auto rounded-md">
        <table className="w-full min-w-[560px] text-left text-[10px]">
          <thead className="sticky top-0 bg-[#dce4ff] text-[#17233c] dark:bg-[#343a52] dark:text-white">
            <tr>
              {[
                "Student ID",
                "Student Name",
                "Gender",
                "Email",
                "Mobile Number",
              ].map((heading) => (
                <th
                  key={heading}
                  className="whitespace-nowrap px-2 py-2 font-medium"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5e7eb] dark:divide-[#555555]">
            {students.map((student, index) => (
              <tr
                key={`${student}-${index}`}
                className="text-[#344054] dark:text-gray-200"
              >
                <td className="whitespace-nowrap px-2 py-2">
                  {String(index + 1).padStart(3, "0")}
                </td>
                <td className="whitespace-nowrap px-2 py-2">{student}</td>
                <td className="whitespace-nowrap px-2 py-2">—</td>
                <td className="whitespace-nowrap px-2 py-2">
                  {academyEmail(student)}
                </td>
                <td className="whitespace-nowrap px-2 py-2">+91 00000 00000</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function SessionStudentInformation({
  session,
}: {
  session: SessionRow;
}) {
  return (
    <section className="rounded-lg border border-[#e5e7eb] p-2.5 dark:border-[#555555]">
      <h3 className="mb-2 text-xs font-semibold">Student Information</h3>
      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-[#edf0ff] p-3 dark:bg-[#343a52]">
        <Image
          src="/assets/images/Avatar.png"
          alt=""
          width={64}
          height={64}
          className="h-16 w-16 rounded-full object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-semibold text-[#17233c] dark:text-white">
              {session.studentName}
            </h4>
            <span className="rounded-full bg-[#d8f1df] px-2 py-1 text-[9px] font-medium text-[#338c49]">
              Present
            </span>
            <span className="rounded-full bg-[#e1e7f2] px-2 py-1 text-[9px] font-medium text-[#485a78]">
              Student
            </span>
            <span className="text-[9px] text-[#667085] dark:text-gray-300">
              Joined 12 Feb 2026
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-[#526078] dark:text-gray-300">
            <span>{session.classId}</span>
            <span>{session.courseName}</span>
            <span>{academyEmail(session.studentName)}</span>
            <span>+91 98765 43210</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SessionTeacherInformation({
  session,
  title = "Teacher Information",
}: {
  session: SessionRow;
  title?: string;
}) {
  return (
    <section className="rounded-lg border border-[#e5e7eb] p-2.5 dark:border-[#555555]">
      <h3 className="mb-3 text-xs font-semibold">{title}</h3>
      <SessionInformationGrid
        items={[
          ["Teacher Name", session.teacherName],
          ["Mail", academyEmail(session.teacherName)],
          ["Phone", "+91 00000 00000"],
        ]}
      />
    </section>
  );
}

export function SessionInformationGrid({
  items,
  className = "grid grid-cols-1 gap-3 text-[10px] sm:grid-cols-3",
}: {
  items: [string, string][];
  className?: string;
}) {
  return (
    <dl className={className}>
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-[#526078] dark:text-gray-400">{label}</dt>
          <dd className="mt-1 text-[#17233c] dark:text-white">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function FeedbackPanel({ heading }: { heading: string }) {
  return (
    <section className="rounded-lg border border-[#e5e7eb] p-2.5 dark:border-[#555555]">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-xs font-semibold">{heading}</h3>
        <div
          className="flex items-center gap-0.5"
          aria-label={`${heading}: 2 out of 5 stars`}
        >
          {Array.from({ length: 5 }, (_, index) => (
            <Star
              key={index}
              fill={index < 2 ? "currentColor" : "none"}
              size={12}
              className={index < 2 ? "text-[#f5a623]" : "text-[#d1d5db]"}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>
      <p className="text-[10px] text-[#526078] dark:text-gray-300">
        Student was attentive, participated in the session, and understood the
        introductory topics.
      </p>
    </section>
  );
}

