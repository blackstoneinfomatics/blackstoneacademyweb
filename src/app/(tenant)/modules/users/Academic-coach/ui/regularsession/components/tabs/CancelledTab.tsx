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

interface CancelledTabProps extends SessionTabComponentProps {
  sessionKind: SessionKind;
}

// One-to-One component under the Cancelled tab.
function CancelledOneToOne({
  rows,
}: SessionTabComponentProps) {
  return (
    <SessionTabTable
      tab="cancelled"
      sessionKind="one-to-one"
      rows={rows}
      detailsTitle="Cancelled Class Details"
      renderDetails={(session) => (
        <CancelledClassDetails session={session} sessionKind="one-to-one" />
      )}
    />
  );
}

// Group component under the Cancelled tab.
function CancelledGroup({
  rows,
}: SessionTabComponentProps) {
  return (
    <SessionTabTable
      tab="cancelled"
      sessionKind="group"
      rows={rows}
      detailsTitle="Cancelled Group Class Details"
      renderDetails={(session) => (
        <CancelledClassDetails session={session} sessionKind="group" />
      )}
    />
  );
}

export default function CancelledTab({
  sessionKind,
  ...props
}: CancelledTabProps) {
  return sessionKind === "group" ? (
    <CancelledGroup {...props} />
  ) : (
    <CancelledOneToOne {...props} />
  );
}

function CancelledClassDetails({
  session,
  sessionKind,
}: {
  session: SessionRow;
  sessionKind: SessionKind;
}) {
  const cancelStatus = session.cancelStatus || "Regular";
  const isOneToOne = sessionKind === "one-to-one";
  const students = isOneToOne
    ? [session.studentName]
    : session.students || [];
  const statusInformation: [string, string][] =
    cancelStatus === "Rescheduled"
      ? [
          [
            "Rescheduled Date & Time",
            `${formatDate(session.rescheduledDate || "")}, ${session.startTime} – ${session.endTime}`,
          ],
          ["Reschedule Reason", session.rescheduledReason || "—"],
        ]
      : [["Cancellation Reason", session.cancellationReason || "—"]];
  const classInformation: [string, string][] = [
    [
      "Course Duration",
      `${session.packageDuration || "2 Month"} - ${session.completedDuration} / ${session.courseDuration}`,
    ],
    ["Class Timing", `${session.startTime} – ${session.endTime}`],
    ["Class Mode", session.classMode],
    ["Class Type", isOneToOne ? "One To One" : "Group"],
    ["Class Topic", session.classTopic],
    ["Class Status", "In Progress"],
    ["Cancel Status", cancelStatus],
    ...statusInformation,
  ];

  return (
    <div className="space-y-2.5">
      {isOneToOne && <SessionStudentInformation session={session} />}
      <SessionTeacherInformation session={session} />
      <section className="rounded-lg border border-[#e5e7eb] p-2.5 dark:border-[#555555]">
        <h3 className="mb-3 text-xs font-semibold">Class Information</h3>
        <SessionInformationGrid items={classInformation} />
      </section>
      {!isOneToOne && <SessionStudentList students={students} />}
    </div>
  );
}
