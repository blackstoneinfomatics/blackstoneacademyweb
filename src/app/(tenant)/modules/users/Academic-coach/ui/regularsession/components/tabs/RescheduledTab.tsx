"use client";

import SessionTabTable from "../SessionTabTable";
import {
  formatDate,
  SessionInformationGrid,
  SessionStudentInformation,
  SessionStudentList,
  SessionTeacherInformation,
} from "../SessionShared";
import type {
  SessionKind,
  SessionRow,
  SessionTabComponentProps,
} from "../types";

interface RescheduledTabProps extends SessionTabComponentProps {
  sessionKind: SessionKind;
}

// One-to-One component under the Rescheduled tab.
function RescheduledOneToOne({
  rows,
}: SessionTabComponentProps) {
  return (
    <SessionTabTable
      tab="rescheduled"
      sessionKind="one-to-one"
      rows={rows}
      detailsTitle="Rescheduled Class Details"
      renderDetails={(session) => (
        <RescheduledClassDetails session={session} sessionKind="one-to-one" />
      )}
    />
  );
}

// Group component under the Rescheduled tab.
function RescheduledGroup({
  rows,
}: SessionTabComponentProps) {
  return (
    <SessionTabTable
      tab="rescheduled"
      sessionKind="group"
      rows={rows}
      detailsTitle="Rescheduled Group Class Details"
      renderDetails={(session) => (
        <RescheduledClassDetails session={session} sessionKind="group" />
      )}
    />
  );
}

export default function RescheduledTab({
  sessionKind,
  ...props
}: RescheduledTabProps) {
  return sessionKind === "group" ? (
    <RescheduledGroup {...props} />
  ) : (
    <RescheduledOneToOne {...props} />
  );
}

function RescheduledClassDetails({
  session,
  sessionKind,
}: {
  session: SessionRow;
  sessionKind: SessionKind;
}) {
  const students =
    sessionKind === "group" ? session.students || [] : [session.studentName];
  const classInformation: [string, string][] = [
    [
      "Course Duration",
      `${session.packageDuration || "2 Month"} - ${session.completedDuration} / ${session.courseDuration}`,
    ],
    ["Class Timing", `${session.startTime} – ${session.endTime}`],
    ["Class Mode", session.classMode],
    ["Class Type", sessionKind === "group" ? "Group" : "One To One"],
    ["Previous Assign Teacher", session.teacherName],
    ["Previous Date & Time", formatDate(session.previousDate || "")],
    ["Rescheduled", session.rescheduledReason || "—"],
    ["Class Topic", session.classTopic],
    ["Class Status", "In Progress"],
  ];

  return (
    <div className="space-y-2.5">
      {sessionKind === "one-to-one" && (
        <SessionStudentInformation session={session} />
      )}
      <SessionTeacherInformation session={session} />
      <section className="rounded-lg border border-[#e5e7eb] p-2.5 dark:border-[#555555]">
        <h3 className="mb-3 text-xs font-semibold">Class Information</h3>
        <SessionInformationGrid items={classInformation} />
      </section>
      {sessionKind === "group" && <SessionStudentList students={students} />}
    </div>
  );
}
